import { createAdminSession, revokeAdminSession } from '../server/admin-session.mjs';
import { clearAuthLimit, limitAuthentication } from '../server/auth-guards.mjs';
import { contactRetentionSettings } from '../server/contact-retention-settings.mjs';
import {
  purgeExpiredContactMessages,
  readContactRetention,
  saveContactRetention,
  startContactRetentionCleanup,
  validRetentionDays,
} from '../server/contact-retention.mjs';
import { database, transaction } from '../server/database.mjs';
import { practitionerSession, verifyPractitionerAdmin } from '../server/practitioner-store.mjs';
import { Readable } from 'node:stream';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn(), transaction: vi.fn() }));
vi.mock('../server/practitioner-store.mjs', async original => ({
  ...(await original()),
  practitionerSession: vi.fn(),
  verifyPractitionerAdmin: vi.fn(),
}));
vi.mock('../server/auth-guards.mjs', async original => ({
  ...(await original()),
  clearAuthLimit: vi.fn().mockResolvedValue(undefined),
  limitAuthentication: vi.fn().mockResolvedValue({ retryAfter: 0 }),
  verifyFactor: vi.fn().mockResolvedValue(true),
}));
const origin = 'https://practice.example.test';
const actor = 'practitioner:22';
const token = 'a'.repeat(64);
let settings;
let messages;
let audit;
const execute = vi.fn(async (sql, params = []) => {
  if (sql.startsWith('SELECT retention_days')) return [settings ? [settings] : []];
  if (sql.startsWith('INSERT IGNORE INTO contact_retention_configuration')) {
    if (settings) return [{ affectedRows: 0 }];
    settings = { days: params[0], revision: params[1] };
    return [{ affectedRows: 1 }];
  }
  if (sql.startsWith('UPDATE contact_retention_configuration')) {
    if (settings?.revision !== params[2]) return [{ affectedRows: 0 }];
    settings = { days: params[0], revision: params[1] };
    return [{ affectedRows: 1 }];
  }
  if (sql.startsWith('DELETE FROM contact_messages')) {
    expect(sql).toBe('DELETE FROM contact_messages WHERE handled IS NOT NULL AND handled <= ?');
    const remaining = messages.filter(
      message => message.handled === null || message.handled > params[0],
    );
    const affectedRows = messages.length - remaining.length;
    messages = remaining;
    return [{ affectedRows }];
  }
  if (sql.startsWith('INSERT INTO portal_audit_events')) {
    audit.push(params);
    return [{ affectedRows: 1 }];
  }
  throw new Error('Unexpected test SQL');
});
const route = (input, overrides = {}) => {
  const req = Object.assign(
    Readable.from([
      JSON.stringify(input ? { factor: '123456', password: 'fixture-password', ...input } : {}),
    ]),
    {
      headers: { 'content-type': 'application/json', cookie: 'au_practitioner=' + token, origin },
      method: input ? 'POST' : 'GET',
      socket: { remoteAddress: '192.0.2.1' },
      url: '/api/admin/contact-retention',
      ...overrides,
    },
  );
  const res = {
    setHeader: vi.fn(),
    writeHead: status => ({ end: raw => ({ body: JSON.parse(raw), status }) }),
  };
  return contactRetentionSettings(req, res, () => 'next');
};
beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', origin);
  vi.stubEnv('STAFF_PORTAL_EMAIL', 'admin@example.test');
  vi.stubEnv('STAFF_PORTAL_PASSWORD', 'fixture-password');
  settings = undefined;
  messages = [
    { handled: '2026-10-01T00:00:00.000Z', id: 'old' },
    { handled: '2026-11-22T12:00:00.000Z', id: 'boundary' },
    { handled: '2026-11-22T12:01:00.000Z', id: 'recent' },
    { handled: null, id: 'pending' },
  ];
  audit = [];
  execute.mockClear();
  vi.mocked(database).mockReturnValue({ execute });
  vi.mocked(transaction).mockImplementation(action => action({ execute }));
  vi.mocked(practitionerSession)
    .mockReset()
    .mockResolvedValue({ id: '22', isAdmin: 1, role: 'practitioner' });
  vi.mocked(verifyPractitionerAdmin).mockReset().mockResolvedValue(true);
  vi.mocked(limitAuthentication)
    .mockReset()
    .mockResolvedValue({ identityBucket: 'fixture', retryAfter: 0 });
  vi.mocked(clearAuthLimit).mockReset().mockResolvedValue(undefined);
});
afterEach(() => vi.useRealTimers());

test('retains all messages indefinitely until a policy is explicitly saved', async () => {
  expect(await readContactRetention()).toEqual({ days: null, revision: 'default' });
  expect(await purgeExpiredContactMessages()).toBe(0);
  expect(messages).toHaveLength(4);
  expect(execute.mock.calls.some(([sql]) => sql.startsWith('DELETE'))).toBe(false);
});

test('saving a policy purges only handled enquiries at or before the exact age cutoff and audits the action', async () => {
  const result = await saveContactRetention({ days: 30, revision: 'default' }, () => true, actor);
  expect(result).toMatchObject({ days: 30, deleted: 2, revision: expect.any(String) });
  expect(messages.map(message => message.id)).toEqual(['recent', 'pending']);
  expect(execute).toHaveBeenCalledWith(
    expect.stringContaining('WHERE handled IS NOT NULL AND handled <= ?'),
    ['2026-11-22T12:00:00.000Z'],
  );
  expect(audit).toEqual([
    [actor, 'contact-retention-updated', 'contact-retention', null],
    [actor, 'purge-handled-contact-messages', 'contact-retention', null],
  ]);
  vi.setSystemTime(new Date('2026-12-22T13:00:00Z'));
  expect(await purgeExpiredContactMessages()).toBe(1);
  expect(messages.map(message => message.id)).toEqual(['pending']);
  expect(audit.at(-1)).toEqual([
    'system',
    'purge-handled-contact-messages',
    'contact-retention',
    null,
  ]);
  expect(execute).toHaveBeenCalledWith(expect.stringContaining('FOR UPDATE'));
});

test('stale or unauthorised settings cannot trigger deletion, and disabling prevents automatic cleanup', async () => {
  expect(await saveContactRetention({ days: 30, revision: 'default' }, () => false, actor)).toBe(
    'forbidden',
  );
  expect(messages).toHaveLength(4);
  const saved = await saveContactRetention({ days: 365, revision: 'default' }, () => true, actor);
  expect(await saveContactRetention({ days: 1, revision: 'default' }, () => true, actor)).toBe(
    'changed',
  );
  expect(await saveContactRetention({ days: 1, revision: 'stale' }, () => true, actor)).toBe(
    'changed',
  );
  expect(messages).toHaveLength(4);
  expect(
    await saveContactRetention({ days: null, revision: saved.revision }, () => true, actor),
  ).toMatchObject({ days: null, deleted: 0 });
  vi.setSystemTime(new Date('2028-12-22T12:00:00Z'));
  expect(await purgeExpiredContactMessages()).toBe(0);
  expect(messages).toHaveLength(4);
});

test('automatically cleans expired handled enquiries on startup and once per hour', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
  settings = { days: 30, revision: 'fixture' };
  const stop = startContactRetentionCleanup();
  try {
    await vi.advanceTimersByTimeAsync(0);
    expect(messages.map(message => message.id)).toEqual(['recent', 'pending']);
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(messages.map(message => message.id)).toEqual(['pending']);
    stop();
    messages.push({ handled: '2026-10-01T00:00:00.000Z', id: 'new-fixture' });
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(messages.map(message => message.id)).toEqual(['pending', 'new-fixture']);
  } finally {
    stop();
  }
});

test.each([0, -1, 1.5, '30', undefined, 36501, NaN])('rejects invalid retention days %s', days =>
  expect(validRetentionDays(days)).toBe(false),
);

test('admin retention API checks role, request origin, values and fresh authorisation', async () => {
  expect(await route()).toMatchObject({ body: { days: null, revision: 'default' }, status: 200 });
  vi.mocked(practitionerSession).mockResolvedValueOnce({ isAdmin: 0, role: 'practitioner' });
  expect(await route()).toMatchObject({ status: 403 });
  vi.mocked(practitionerSession).mockResolvedValueOnce({ isAdmin: 1, role: 'student' });
  expect(await route()).toMatchObject({ status: 403 });
  expect(
    await route(
      { days: 30, revision: 'default' },
      { headers: { 'content-type': 'application/json', origin: 'https://other.example.test' } },
    ),
  ).toMatchObject({ status: 403 });
  expect(await route({ days: 0, revision: 'default' })).toMatchObject({ status: 400 });
  expect(await route({ days: 30 })).toMatchObject({ status: 400 });
  expect(await route({ days: 30, password: undefined, revision: 'default' })).toMatchObject({
    status: 400,
  });
  vi.mocked(limitAuthentication).mockResolvedValueOnce({ retryAfter: 60 });
  expect(await route({ days: 1, revision: 'default' })).toMatchObject({ status: 429 });
  vi.mocked(verifyPractitionerAdmin).mockResolvedValueOnce(false);
  expect(await route({ days: 1, revision: 'default' })).toMatchObject({ status: 403 });
  expect(messages).toHaveLength(4);
  expect(await route(null, { method: 'DELETE' })).toMatchObject({ status: 405 });
  vi.mocked(practitionerSession)
    .mockResolvedValueOnce({ id: '22', isAdmin: 1, role: 'practitioner' })
    .mockResolvedValueOnce({ id: '22', isAdmin: 0, role: 'practitioner' });
  expect(await route({ days: 1, revision: 'default' })).toMatchObject({ status: 403 });
  expect(messages).toHaveLength(4);
  expect(await route({ days: 30, revision: 'default' })).toMatchObject({
    body: { days: 30, deleted: 2 },
    status: 200,
  });
  expect(clearAuthLimit).toHaveBeenCalledWith('fixture');
  expect(await route({ days: 1, revision: 'default' })).toMatchObject({ status: 409 });
});

test('root administrators can configure retention without a practitioner account', async () => {
  const session = createAdminSession();
  try {
    vi.mocked(limitAuthentication).mockResolvedValueOnce({ retryAfter: 0 });
    const headers = { 'content-type': 'application/json', cookie: 'au_account=' + session, origin };
    expect(await route({ days: 30, revision: 'default' }, { headers })).toMatchObject({
      body: { days: 30, deleted: 2 },
      status: 200,
    });
    expect(practitionerSession).not.toHaveBeenCalled();
    expect(audit[0][0]).toBe('original-admin');
  } finally {
    revokeAdminSession(session);
  }
});
