import { createAdminSession, revokeAdminSession } from '../server/admin-session.mjs';
import { readClinikoSettings } from '../server/discovery-booking-config.mjs';
import { practitionerAccess } from '../server/practitioner-access.mjs';
import {
  approvedHours,
  practitionerSession,
  studentAccount,
} from '../server/practitioner-store.mjs';
import { appointments } from '../server/practitioner/cliniko-records.mjs';
import { discoverySources } from '../server/practitioner/discovery-call-store.mjs';
import { renderReport } from '../server/practitioner/placement-report.mjs';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/practitioner-store.mjs', async original => ({
  ...(await original()),
  approvedHours: vi.fn(),
  practitionerSession: vi.fn(),
  studentAccount: vi.fn(),
}));
vi.mock('../server/discovery-booking-config.mjs', async original => ({
  ...(await original()),
  readClinikoSettings: vi.fn(),
}));
vi.mock('../server/practitioner/cliniko-records.mjs', async original => ({
  ...(await original()),
  appointments: vi.fn(),
}));
vi.mock('../server/practitioner/discovery-call-store.mjs', async original => ({
  ...(await original()),
  discoverySources: vi.fn(),
}));
vi.mock('../server/practitioner/placement-report.mjs', () => ({ renderReport: vi.fn() }));

const token = 'a'.repeat(64);
const path = '/api/placement-review?format=pdf&id=22&from=2026-06-01&to=2026-06-30';
const student = {
  id: '22',
  name: 'Example Student',
  placementStart: '2026-01-01',
  role: 'student',
};
const approved = {
  activity: 'Client contact',
  adminMinutes: 10,
  appointment: '90',
  contactMinutes: 50,
  minutes: 60,
  starts: '2026-06-10T09:00:00.000Z',
};
const samplePdf = Buffer.from('%PDF-fixture');
const call = (url = path, cookie = 'au_practitioner=' + token) => {
  const headers = {};
  return practitionerAccess(
    {
      headers: { cookie, host: 'practice.example.test' },
      method: 'GET',
      socket: { remoteAddress: '192.0.2.1' },
      url,
    },
    {
      setHeader: (key, value) => {
        headers[key] = value;
      },
      writeHead: status => ({
        end: raw => ({ body: Buffer.isBuffer(raw) ? raw : JSON.parse(raw), headers, status }),
      }),
    },
    () => 'next',
  );
};
beforeEach(() => {
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', 'https://practice.example.test');
  vi.stubEnv('STAFF_PORTAL_EMAIL', 'admin@example.test');
  vi.stubEnv('STAFF_PORTAL_PASSWORD', 'fixture-password');
  for (const mock of [
    approvedHours,
    practitionerSession,
    studentAccount,
    readClinikoSettings,
    appointments,
    discoverySources,
    renderReport,
  ])
    vi.mocked(mock).mockReset();
  vi.mocked(studentAccount).mockResolvedValue(student);
  vi.mocked(approvedHours).mockResolvedValue([
    approved,
    { ...approved, appointment: '91', minutes: 100, starts: '2026-05-31T09:00:00.000Z' },
  ]);
  vi.mocked(renderReport).mockResolvedValue(samplePdf);
  vi.mocked(readClinikoSettings).mockResolvedValue({ setupComplete: true });
  vi.mocked(appointments).mockResolvedValue({ hasNext: false, rows: [] });
  vi.mocked(discoverySources).mockResolvedValue(new Map());
});

test('practitioner admins download the selected student approved hours without querying Cliniko', async () => {
  vi.mocked(practitionerSession).mockResolvedValue({ id: '11', isAdmin: 1, role: 'practitioner' });
  vi.mocked(readClinikoSettings).mockRejectedValue(new Error('configuration unavailable'));
  const response = await call();
  expect(response).toMatchObject({
    body: samplePdf,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Disposition': 'attachment; filename="placement-hours.pdf"',
      'Content-Type': 'application/pdf',
    },
    status: 200,
  });
  expect(studentAccount).toHaveBeenCalledWith('22');
  expect(approvedHours).toHaveBeenCalledWith('22', expect.any(String), expect.any(String));
  expect(renderReport).toHaveBeenCalledWith(
    'Example Student',
    '2026-06-01',
    '2026-06-30',
    [approved],
    60,
  );
  expect(readClinikoSettings).not.toHaveBeenCalled();
  expect(appointments).not.toHaveBeenCalled();
});

test('root administrators can also download the report', async () => {
  const session = createAdminSession();
  try {
    expect(await call(path, 'au_account=' + session)).toMatchObject({ status: 200 });
    expect(practitionerSession).not.toHaveBeenCalled();
  } finally {
    revokeAdminSession(session);
  }
});

test.each([
  ['regular practitioner', { id: '11', isAdmin: 0, role: 'practitioner' }, 403],
  ['student', { id: '33', isAdmin: 0, role: 'student' }, 403],
  ['signed-out account', null, 401],
])('rejects a %s before exposing student records', async (_label, account, status) => {
  vi.mocked(practitionerSession).mockResolvedValue(account);
  expect(await call()).toMatchObject({ status });
  expect(studentAccount).not.toHaveBeenCalled();
  expect(approvedHours).not.toHaveBeenCalled();
  expect(renderReport).not.toHaveBeenCalled();
});

test('validates the selected student and date range', async () => {
  vi.mocked(practitionerSession).mockResolvedValue({ id: '11', isAdmin: 1, role: 'practitioner' });
  vi.mocked(studentAccount).mockResolvedValueOnce(null);
  expect(await call()).toMatchObject({ status: 404 });
  expect(await call(path.replace('2026-06-01', '2026-07-01'))).toMatchObject({ status: 400 });
  expect(await call(path.replace('2026-06-01', '2024-06-01'))).toMatchObject({ status: 400 });
  expect(approvedHours).not.toHaveBeenCalled();
  expect(renderReport).not.toHaveBeenCalled();
});

test('normal practitioners retain the ability to review placement hours', async () => {
  vi.mocked(practitionerSession).mockResolvedValue({ id: '11', isAdmin: 0, role: 'practitioner' });
  const response = await call(path.replace('format=pdf', 'view=hours'));
  expect(response).toMatchObject({
    body: { candidates: [], minutes: 60, rows: [approved] },
    status: 200,
  });
  expect(appointments).toHaveBeenCalledOnce();
  expect(renderReport).not.toHaveBeenCalled();
});

test('students can still download only their own placement report', async () => {
  vi.mocked(practitionerSession).mockResolvedValue(student);
  expect(
    await call('/api/practitioner/hours?format=pdf&id=33&from=2026-06-01&to=2026-06-30'),
  ).toMatchObject({ status: 200 });
  expect(approvedHours).toHaveBeenCalledWith('22', expect.any(String), expect.any(String));
  expect(studentAccount).not.toHaveBeenCalled();
  expect(renderReport).toHaveBeenCalledWith(
    'Example Student',
    '2026-06-01',
    '2026-06-30',
    [approved],
    60,
  );
});
