import { createAdminSession, revokeAdminSession } from '../server/admin-session.mjs';
import { verifyFactor } from '../server/auth-guards.mjs';
import { businessSettings } from '../server/business-settings.mjs';
import { closeDatabase, database } from '../server/database.mjs';
import { defaultBusinessDetails } from '../src/services/businessDetails.ts';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test, vi } from 'vitest';

vi.mock('../server/auth-guards.mjs', async original => ({
  ...(await original()),
  limitAuthentication: vi.fn().mockResolvedValue({ retryAfter: 0 }),
  verifyFactor: vi.fn().mockResolvedValue(true),
}));

test('Business details retain defaults, save for admins and reject stale or unauthorised edits', async () => {
  Object.assign(process.env, {
    MYSQL_DATABASE: 'fixture',
    MYSQL_HOST: '127.0.0.1',
    MYSQL_PASSWORD: 'fixture',
    MYSQL_TLS: 'false',
    MYSQL_USER: 'fixture',
    STAFF_PORTAL_EMAIL: 'admin@example.test',
    STAFF_PORTAL_PASSWORD: 'fixture-admin-password',
  });
  // Simulate the settings row and its audit events in memory. No actual database is changed.
  let row;
  const audit = [];
  const execute = async (sql, values = []) => {
    if (sql.startsWith('SELECT details')) return [row ? [row] : []];
    if (sql.startsWith('INSERT IGNORE INTO business_configuration')) {
      if (row) return [{ affectedRows: 0 }];
      row = { details: values[0], revision: values[1] };
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith('UPDATE business_configuration')) {
      if (row?.revision !== values[2]) return [{ affectedRows: 0 }];
      row = { details: values[0], revision: values[1] };
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith('INSERT INTO portal_audit_events')) {
      audit.push(values);
      return [{ affectedRows: 1 }];
    }
    throw new Error('Unexpected settings query.');
  };
  const connection = {
    beginTransaction: async () => {},
    commit: async () => {},
    execute,
    release: () => {},
    rollback: async () => {},
  };
  const pool = database();
  vi.spyOn(pool, 'execute').mockImplementation(execute);
  vi.spyOn(pool, 'getConnection').mockImplementation(async () => connection);
  const server = createServer(
    (req, res) => void businessSettings(req, res, () => res.writeHead(404).end()),
  );
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  process.env.PATIENT_PORTAL_ORIGIN = origin;
  const token = createAdminSession();
  const cookie = 'au_account=' + token;
  const read = async () => {
    const response = await fetch(origin + '/api/business-details');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return response.json();
  };
  const write = (
    details,
    revision,
    headers = { cookie, origin },
    credentials = { factor: '123456', password: 'fixture-admin-password' },
  ) =>
    fetch(origin + '/api/admin/business', {
      body: JSON.stringify({ ...credentials, contactNotifications: true, details, revision }),
      headers: { 'content-type': 'application/json', ...headers },
      method: 'POST',
    });
  try {
    const original = await read();
    assert.deepEqual(original, { details: defaultBusinessDetails, revision: 'default' });
    assert.equal((await fetch(origin + '/api/admin/business')).status, 403);
    const updated = {
      ...original.details,
      email: 'office@example.test',
      facebookUrl: 'https://www.facebook.com/example',
      instagramUrl: 'https://www.instagram.com/example/',
      openingHours: 'Monday 09:00-17:00\nFriday 09:00-15:00',
      phone: '01234 567890',
      reviewUrl: '',
    };
    assert.equal((await write(updated, original.revision, { origin })).status, 403);
    assert.equal(
      (await write(updated, original.revision, { cookie, origin: 'https://other.example.test' }))
        .status,
      403,
    );
    assert.equal(
      (await write({ ...updated, reviewUrl: 'javascript:alert(1)' }, original.revision)).status,
      400,
    );
    assert.equal((await write({ ...updated, phone: 'invalid' }, original.revision)).status, 400);
    assert.equal(
      (
        await write(
          { ...updated, email: 'client@example.test?bcc=other@example.test' },
          original.revision,
        )
      ).status,
      400,
    );
    assert.equal(audit.length, 0);

    assert.equal((await write(updated, original.revision, undefined, {})).status, 400);
    assert.equal(
      (await write(updated, original.revision, undefined, { factor: '123456', password: 'wrong' }))
        .status,
      403,
    );
    vi.mocked(verifyFactor).mockResolvedValueOnce(false);
    assert.equal((await write(updated, original.revision)).status, 403);
    assert.equal(audit.length, 0);

    const first = await write(updated, original.revision);
    assert.equal(first.status, 200);
    const saved = await first.json();
    assert.deepEqual(saved.details, updated);
    assert.equal(saved.contactNotifications, true);
    assert.equal((await read()).contactNotifications, undefined);
    assert.deepEqual(await read(), { details: saved.details, revision: saved.revision });
    assert.equal((await write(original.details, original.revision)).status, 409);
    const second = await write(original.details, saved.revision);
    assert.equal(second.status, 200);
    assert.deepEqual((await read()).details, original.details);
    assert.equal((await write(updated, saved.revision)).status, 409);
    assert.equal(audit.length, 2);
    assert.equal(audit[0][1], 'business-details-updated');
  } finally {
    revokeAdminSession(token);
    await new Promise(resolve => server.close(resolve));
    await closeDatabase();
  }
});
