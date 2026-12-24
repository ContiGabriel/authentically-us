import { createAdminSession } from '../server/admin-session.mjs';
import { clearAuthLimit, limitAuthentication, verifyFactor } from '../server/auth-guards.mjs';
import { readClinikoSettings } from '../server/discovery-booking-config.mjs';
import { practitionerAccess } from '../server/practitioner-access.mjs';
import {
  deletePractitionerAccount,
  practitionerSession,
  verifyPractitionerAdmin,
} from '../server/practitioner-store.mjs';
import { Readable } from 'node:stream';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/auth-guards.mjs', async original => ({
  ...(await original()),
  clearAuthLimit: vi.fn(),
  limitAuthentication: vi.fn(),
  verifyFactor: vi.fn(),
}));
vi.mock('../server/discovery-booking-config.mjs', async original => ({
  ...(await original()),
  readClinikoSettings: vi.fn(),
}));
vi.mock('../server/practitioner-store.mjs', async original => ({
  ...(await original()),
  deletePractitionerAccount: vi.fn(),
  practitionerSession: vi.fn(),
  verifyPractitionerAdmin: vi.fn(),
}));

const origin = 'https://practice.example.test';
const token = 'a'.repeat(64);
const credentials = { factor: '123456', password: 'fixture-password' };
const currentAccount = { id: '123', isAdmin: true, role: 'practitioner' };
const connection = {};
const remove = vi.fn();

const send = (input, cookie = 'au_practitioner=' + token, requestOrigin = origin) => {
  const req = Object.assign(
    Readable.from([JSON.stringify({ action: 'delete', id: '456', ...input })]),
    {
      headers: { 'content-type': 'application/json', cookie, origin: requestOrigin },
      method: 'POST',
      socket: { remoteAddress: '192.0.2.1' },
      url: '/api/admin/practitioners',
    },
  );
  const res = {
    setHeader: vi.fn(),
    statusCode: 200,
    writeHead: status => {
      res.statusCode = status;
      return { end: raw => ({ body: JSON.parse(raw), status }) };
    },
  };
  return practitionerAccess(req, res, () => 'next');
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', origin);
  vi.stubEnv('STAFF_PORTAL_EMAIL', 'admin@example.test');
  vi.stubEnv('STAFF_PORTAL_PASSWORD', credentials.password);
  vi.mocked(readClinikoSettings).mockResolvedValue({ setupComplete: true });
  vi.mocked(practitionerSession).mockResolvedValue(currentAccount);
  vi.mocked(limitAuthentication).mockResolvedValue({ identityBucket: 'fixture', retryAfter: 0 });
  vi.mocked(clearAuthLimit).mockResolvedValue(undefined);
  vi.mocked(deletePractitionerAccount).mockImplementation(async (_id, authorise) => {
    if (!(await authorise(connection))) return 'forbidden';
    remove();
    return 'saved';
  });
});

test('management requires same-origin requests, an admin session and fresh identity verification', async () => {
  expect(await send(credentials, undefined, 'https://other.example.test')).toMatchObject({
    status: 403,
  });
  vi.mocked(practitionerSession).mockResolvedValueOnce({ ...currentAccount, isAdmin: false });
  expect(await send(credentials)).toMatchObject({ status: 403 });
  expect(await send({})).toMatchObject({ status: 400 });
  vi.mocked(verifyPractitionerAdmin).mockResolvedValueOnce(false);
  expect(await send(credentials)).toMatchObject({ status: 403 });
  expect(remove).not.toHaveBeenCalled();
  vi.mocked(verifyPractitionerAdmin).mockResolvedValueOnce(true);
  expect(await send(credentials)).toMatchObject({ status: 200 });
  expect(verifyPractitionerAdmin).toHaveBeenCalledWith(
    connection,
    currentAccount.id,
    credentials.password,
    credentials.factor,
  );
  expect(remove).toHaveBeenCalledTimes(1);
});

test('checks administrator password and fresh authenticator code before performing management action', async () => {
  const cookie = 'au_account=' + createAdminSession();
  expect(await send({ ...credentials, password: 'incorrect' }, cookie)).toMatchObject({
    status: 403,
  });
  expect(verifyFactor).not.toHaveBeenCalled();
  vi.mocked(verifyFactor).mockResolvedValueOnce(false);
  expect(await send(credentials, cookie)).toMatchObject({ status: 403 });
  expect(remove).not.toHaveBeenCalled();
  vi.mocked(verifyFactor).mockResolvedValueOnce(true);
  expect(await send(credentials, cookie)).toMatchObject({ status: 200 });
  expect(remove).toHaveBeenCalledTimes(1);
});

test('rate limits verification and rechecks delegated admin permissions inside the write', async () => {
  vi.mocked(limitAuthentication).mockResolvedValueOnce({ retryAfter: 60 });
  expect(await send(credentials)).toMatchObject({ status: 429 });
  vi.mocked(practitionerSession)
    .mockResolvedValueOnce(currentAccount)
    .mockResolvedValueOnce({ ...currentAccount, isAdmin: false });
  expect(await send(credentials)).toMatchObject({ status: 403 });
  expect(verifyPractitionerAdmin).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
});
