import { accountToken, setAccountCookie } from '../server/account-cookie.mjs';
import {
  adminConfigured,
  adminCredentialsMatch,
  createAdminSession,
  isAdminSession,
  revokeAdminSession,
} from '../server/admin-session.mjs';
import { isDirectLocalRequest, limitAuthentication, verifyFactor } from '../server/auth-guards.mjs';
import { closeDatabase, database } from '../server/database.mjs';
import { mutatePractitioner } from '../server/practitioner/management.mjs';
import { isPublicFormOrigin } from '../server/public-form-origin.mjs';
import { createHmac } from 'node:crypto';
import { afterEach, describe, expect, test, vi } from 'vitest';

const token = 'a'.repeat(64);
const primaryPassword = 'fixture-admin-password';

afterEach(async () => {
  vi.useRealTimers();
  await closeDatabase();
});

describe('Session and request protection', () => {
  test('validates primary administrator credentials and expires or revokes sessions', () => {
    vi.stubEnv('STAFF_PORTAL_EMAIL', 'admin@example.test');
    vi.stubEnv('STAFF_PORTAL_PASSWORD', primaryPassword);
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    expect(adminConfigured()).toBe(true);
    expect(adminCredentialsMatch(' ADMIN@example.test ', primaryPassword)).toBe(true);
    expect(adminCredentialsMatch('admin@example.test', 'incorrect')).toBe(false);
    expect(adminCredentialsMatch('someone@example.test', primaryPassword)).toBe(false);
    const session = createAdminSession();
    expect(isAdminSession(session)).toBe(true);
    expect(isAdminSession(token)).toBe(false);
    revokeAdminSession(session);
    expect(isAdminSession(session)).toBe(false);
    const expiring = createAdminSession();
    vi.setSystemTime(new Date('2026-12-22T13:01:00Z'));
    expect(isAdminSession(expiring)).toBe(false);
    vi.stubEnv('STAFF_PORTAL_PASSWORD', 'short');
    expect(adminConfigured()).toBe(false);
  });

  test('uses secure, restricted cookies and validates both session tokens', () => {
    const appendHeader = vi.fn();
    const res = { appendHeader };
    setAccountCookie(res, token, 'https://practice.example.test');
    expect(appendHeader.mock.calls[0][1]).toContain('au_account=' + token);
    for (const flag of ['Path=/api', 'HttpOnly', 'SameSite=Strict', 'Max-Age=3600', 'Secure'])
      expect(appendHeader.mock.calls[0][1]).toContain(flag);
    setAccountCookie(res, token, 'http://127.0.0.1:4173', true, true);
    expect(appendHeader.mock.calls[1][1]).not.toMatch(/Max-Age|Secure/);
    setAccountCookie(res, '', 'https://practice.example.test', true);
    expect(appendHeader.mock.calls[2][1]).toContain('Max-Age=0');
    const req = {
      headers: { cookie: 'other=x; au_account=' + token + '; au_practitioner=' + 'b'.repeat(64) },
    };
    expect(accountToken(req)).toBe(token);
    expect(accountToken(req, true)).toBe('b'.repeat(64));
    expect(accountToken({ headers: { cookie: 'au_account=invalid' } })).toBeUndefined();
  });

  test('permits direct configured loopback requests but rejects spoofed or deployed requests', async () => {
    vi.stubEnv('RAILWAY_ENVIRONMENT_ID', undefined);
    vi.stubEnv('PATIENT_PORTAL_ORIGIN', 'http://127.0.0.1:4173');
    const direct = {
      headers: { host: '127.0.0.1:4173', origin: 'http://127.0.0.1:4173' },
      method: 'POST',
      socket: { remoteAddress: '127.0.0.1' },
    };
    expect(isDirectLocalRequest(direct)).toBe(true);
    expect(await limitAuthentication(direct, 'login', 'fixture')).toEqual({ retryAfter: 0 });
    expect(
      isDirectLocalRequest({
        ...direct,
        headers: { ...direct.headers, 'x-forwarded-for': '127.0.0.1' },
      }),
    ).toBe(false);
    expect(isDirectLocalRequest({ ...direct, socket: { remoteAddress: '192.0.2.10' } })).toBe(
      false,
    );
    expect(
      isDirectLocalRequest({
        ...direct,
        headers: { ...direct.headers, origin: 'https://untrusted.example.test' },
      }),
    ).toBe(false);
    vi.stubEnv('RAILWAY_ENVIRONMENT_ID', 'fixture');
    expect(isDirectLocalRequest(direct)).toBe(false);
    vi.stubEnv('RAILWAY_ENVIRONMENT_ID', undefined);
    vi.stubEnv('NODE_ENV', 'production');
    expect(isDirectLocalRequest(direct)).toBe(false);
  });

  test('requires the configured form origin and rejects cross-site or missing origins', () => {
    vi.stubEnv('CONTACT_FORM_ORIGIN', 'https://practice.example.test');
    expect(isPublicFormOrigin({ headers: { origin: 'https://practice.example.test' } })).toBe(true);
    expect(isPublicFormOrigin({ headers: { origin: 'https://untrusted.example.test' } })).toBe(
      false,
    );
    expect(isPublicFormOrigin({ headers: {} })).toBe(false);
    expect(isPublicFormOrigin({ headers: { origin: 'file:///test' } })).toBe(false);
    vi.stubEnv('CONTACT_FORM_ORIGIN', undefined);
    vi.stubEnv('PATIENT_PORTAL_ORIGIN', undefined);
    expect(
      isPublicFormOrigin({ headers: { host: 'localhost:4173', origin: 'http://localhost:4173' } }),
    ).toBe(true);
  });
});

describe('Authenticator and attempt protection', () => {
  const secret = '1234567890abcdef1234567890abcdef12345678';
  const codeFor = step => {
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(step));
    const digest = createHmac('sha1', Buffer.from(secret, 'hex')).update(counter).digest();
    return String((digest.readUInt32BE(digest.at(-1) & 15) & 0x7fffffff) % 1000000).padStart(
      6,
      '0',
    );
  };

  test('rejects invalid and replayed codes and accepts a fresh six-digit code once', async () => {
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    let lastStep = 0;
    const connection = {
      execute: vi.fn(async (sql, values) => {
        if (sql.startsWith('INSERT')) return [{ affectedRows: 1 }];
        const step = values[0];
        if (step <= lastStep) return [{ affectedRows: 0 }];
        lastStep = step;
        return [{ affectedRows: 1 }];
      }),
    };
    const step = Math.floor(Date.now() / 30000);
    expect(await verifyFactor(connection, 'bad', 'fixture', secret)).toBe(false);
    expect(await verifyFactor(connection, codeFor(step), 'fixture', 'invalid')).toBe(false);
    expect(await verifyFactor(connection, codeFor(step - 5), 'fixture', secret)).toBe(false);
    expect(await verifyFactor(connection, codeFor(step), 'fixture', secret)).toBe(true);
    expect(await verifyFactor(connection, codeFor(step), 'fixture', secret)).toBe(false);
    vi.setSystemTime(new Date('2026-12-22T12:00:30Z'));
    expect(await verifyFactor(connection, codeFor(step + 1), 'fixture', secret)).toBe(true);
  });

  test('limits repeated production sign-in attempts for the same identity', async () => {
    vi.stubEnv('MYSQL_DATABASE', 'fixture');
    vi.stubEnv('MYSQL_HOST', '127.0.0.1');
    vi.stubEnv('MYSQL_USER', 'fixture');
    vi.stubEnv('MYSQL_PASSWORD', 'fixture');
    vi.stubEnv('MYSQL_TLS', 'false');
    vi.stubEnv('RAILWAY_ENVIRONMENT_ID', 'fixture');
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    const buckets = new Map();
    const connection = {
      beginTransaction: async () => {},
      commit: async () => {},
      execute: async (sql, values) => {
        if (sql.startsWith('INSERT')) {
          if (!buckets.has(values[0]) || buckets.get(values[0]).expires <= Date.now())
            buckets.set(values[0], { attempts: 0, expires: values[1] });
          return [];
        }
        if (sql.startsWith('SELECT')) return [[buckets.get(values[0])]];
        if (sql.startsWith('UPDATE')) {
          buckets.get(values[0]).attempts++;
          return [];
        }
        throw new Error(sql);
      },
      release: () => {},
      rollback: async () => {},
    };
    const pool = database();
    vi.spyOn(pool, 'execute').mockResolvedValue([]);
    vi.spyOn(pool, 'getConnection').mockResolvedValue(connection);
    const remote = {
      headers: { origin: 'https://practice.example.test' },
      socket: { remoteAddress: '192.0.2.10' },
    };
    for (let attempt = 0; attempt < 5; attempt++)
      expect((await limitAuthentication(remote, 'login', 'fixture@example.test')).retryAfter).toBe(
        0,
      );
    expect((await limitAuthentication(remote, 'login', 'fixture@example.test')).retryAfter).toBe(
      900,
    );
    expect((await limitAuthentication(remote, 'login', 'another@example.test')).retryAfter).toBe(0);
    vi.setSystemTime(new Date('2026-12-22T12:15:01Z'));
    expect((await limitAuthentication(remote, 'login', 'fixture@example.test')).retryAfter).toBe(0);
  });
});

describe('Practitioner management guards', () => {
  const run = input =>
    mutatePractitioner({
      actorId: '123',
      admin: true,
      authorise: vi.fn(),
      config: {},
      input,
      management: true,
      origin: 'https://practice.example.test',
      reply: (status, body) => ({ body, status }),
    });

  test.each([{ action: 'delete' }, { action: 'suspend' }, { action: 'set-admin', enabled: false }])(
    'prevents destructive self-account action %j',
    async action => {
      const result = await run({ id: '123', ...action });
      expect(result.status).toBe(403);
      expect(result.body.error).toMatch(/own account/);
    },
  );

  test('prevents resetting your own authenticator and rejects incomplete invitations', async () => {
    expect((await run({ action: 'issue-authenticator-reset', id: '123' })).status).toBe(403);
    expect(
      (await run({ action: 'invite', email: 'invalid', id: '456', role: 'student' })).status,
    ).toBe(400);
    expect((await run({ action: 'invite', id: 'invalid' })).status).toBe(400);
  });
  test.each([
    'delete',
    'suspend',
    'restore',
    'set-admin',
    'issue-password-reset',
    'issue-authenticator-reset',
    'invite',
  ])('requires fresh credentials for %s', async action => {
    expect(await run({ action, id: '456' })).toMatchObject({
      body: { error: 'Enter your password and a fresh authenticator code.' },
      status: 400,
    });
  });
});
