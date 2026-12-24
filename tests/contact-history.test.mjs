import { database } from '../server/database.mjs';
import { readClinikoSettings } from '../server/discovery-booking-config.mjs';
import { handledContactMessages } from '../server/patient-accounts.mjs';
import { practitionerSession } from '../server/practitioner-store.mjs';
import { staffAccess } from '../server/staff-access.mjs';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn(), transaction: vi.fn() }));
vi.mock('../server/practitioner-store.mjs', async original => ({
  ...(await original()),
  practitionerSession: vi.fn(),
}));
vi.mock('../server/discovery-booking-config.mjs', async original => ({
  ...(await original()),
  readClinikoSettings: vi.fn(),
}));
const origin = 'https://practice.example.test';
const token = 'b'.repeat(64);
const execute = vi.fn();
const sample = {
  email: 'example@example.test',
  handled: '2026-12-02T10:00:00Z',
  handledBy: 'Example Practitioner',
  id: 'synthetic',
  message: 'Example message',
  name: 'Example Client',
  received: '2026-12-01T10:00:00Z',
};
const route = (url = '/api/staff?view=handled-messages&page=1') =>
  staffAccess(
    {
      headers: { cookie: 'au_practitioner=' + token, host: 'practice.example.test' },
      method: 'GET',
      socket: { remoteAddress: '192.0.2.1' },
      url,
    },
    {
      setHeader: vi.fn(),
      writeHead: status => ({ end: raw => ({ body: JSON.parse(raw), status }) }),
    },
    () => 'next',
  );
beforeEach(() => {
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', origin);
  execute.mockReset().mockResolvedValue([[sample]]);
  vi.mocked(database).mockReturnValue({ execute });
  vi.mocked(practitionerSession)
    .mockReset()
    .mockResolvedValue({ id: '22', isAdmin: 0, role: 'practitioner' });
  vi.mocked(readClinikoSettings).mockReset().mockRejectedValue(new Error('Cliniko disconnected'));
});

test('history includes only handled enquiries with audit attribution and page navigation', async () => {
  execute.mockResolvedValueOnce([
    Array.from({ length: 26 }, (_, index) => ({ ...sample, id: String(index) })),
  ]);
  expect(await handledContactMessages(2)).toMatchObject({
    hasNext: true,
    messages: Array.from({ length: 25 }, (_, index) =>
      expect.objectContaining({ id: String(index) }),
    ),
  });
  const [sql, params] = execute.mock.calls[0];
  expect(sql).toContain('WHERE m.handled IS NOT NULL');
  expect(sql).toContain("ev.action IN ('handle-contact-message', 'handle-message')");
  expect(sql).toContain('ORDER BY m.handled DESC, m.id DESC');
  expect(params).toEqual([26, 25]);
});

test('a regular practitioner can read message history even without Cliniko', async () => {
  expect(await route()).toEqual({ body: { hasNext: false, messages: [sample] }, status: 200 });
  expect(readClinikoSettings).not.toHaveBeenCalled();
});

test('rejects unauthorised history requests and invalid page inputs', async () => {
  vi.mocked(practitionerSession)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ role: 'student' });
  expect(await route()).toMatchObject({ status: 401 });
  expect(await route()).toMatchObject({ status: 403 });
  expect(await route('/api/staff?view=handled-messages&page=0')).toMatchObject({ status: 400 });
  expect(await route('/api/staff?view=handled-messages&page=abc')).toMatchObject({ status: 400 });
  expect(execute).not.toHaveBeenCalled();
});
