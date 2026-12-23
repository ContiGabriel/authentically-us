import { accountSession } from '../server/account-session.mjs';
import { createAdminSession } from '../server/admin-session.mjs';
import { clearAuthLimit, limitAuthentication, verifyFactor } from '../server/auth-guards.mjs';
import { transaction } from '../server/database.mjs';
import * as store from '../server/practitioner-store.mjs';
import { practitionerSessionRoute } from '../server/practitioner/session-route.mjs';
import { Readable } from 'node:stream';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/practitioner-store.mjs', () => ({
  enrollPractitioner: vi.fn(),
  practitionerEnrollment: vi.fn(),
  practitionerSession: vi.fn(),
  renewPractitionerSession: vi.fn(),
  resetPractitionerFactor: vi.fn(),
  resolvePractitionerName: vi.fn(),
  revokePractitionerSession: vi.fn(),
  signInPractitioner: vi.fn(),
}));
vi.mock('../server/auth-guards.mjs', () => ({
  clearAuthLimit: vi.fn(),
  isDirectLocalRequest: vi.fn(() => false),
  limitAuthentication: vi.fn(),
  verifyFactor: vi.fn(),
}));
vi.mock('../server/database.mjs', () => ({ transaction: vi.fn() }));
const origin = 'https://practice.example.test';
const token = 'a'.repeat(64);
const adminPassword = 'fixture-admin-password';
const login = {
  action: 'login',
  email: 'practitioner@example.test',
  factor: '123456',
  password: 'fixture-password',
};
const createRequest = (input, overrides = {}) =>
  Object.assign(Readable.from([typeof input === 'string' ? input : JSON.stringify(input)]), {
    headers: { origin },
    method: 'POST',
    socket: { remoteAddress: '192.0.2.1' },
    url: '/api/session',
    ...overrides,
  });
const response = () => {
  const headers = {};
  const cookies = [];
  return {
    appendHeader: (_key, value) => cookies.push(value),
    setHeader: (key, value) => {
      headers[key] = value;
    },
    writeHead: status => ({ end: raw => ({ body: JSON.parse(raw), cookies, headers, status }) }),
  };
};
const send = (input, overrides) =>
  accountSession(createRequest(input, overrides), response(), () => 'next');
const recovery = (input, overrides = {}) => {
  const res = response();
  return practitionerSessionRoute({
    local: false,
    origin,
    post: true,
    reply: (status, body) => res.writeHead(status).end(JSON.stringify(body)),
    req: createRequest(input),
    res,
    token,
    ...overrides,
  });
};
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', origin);
  vi.stubEnv('STAFF_PORTAL_EMAIL', 'admin@example.test');
  vi.stubEnv('STAFF_PORTAL_PASSWORD', adminPassword);
  vi.stubEnv('STAFF_PORTAL_NAME', 'Example Administrator');
  vi.mocked(limitAuthentication).mockResolvedValue({ identityBucket: 'test', retryAfter: 0 });
  vi.mocked(transaction).mockImplementation(action => action({}));
  vi.mocked(store.resolvePractitionerName).mockResolvedValue('Example Practitioner');
});

test('returns anonymous or correctly scoped identity and initials', async () => {
  const request = { headers: { cookie: 'au_practitioner=' + token, origin }, method: 'GET' };
  expect(await send('', request)).toMatchObject({ body: { role: null }, status: 200 });
  vi.mocked(store.practitionerSession).mockResolvedValue({ isAdmin: true, role: 'practitioner' });
  expect(await send('', request)).toMatchObject({
    body: { initials: 'EP', isAdmin: true, role: 'practitioner' },
  });
  const session = createAdminSession();
  expect(
    await send('', { ...request, headers: { cookie: 'au_account=' + session, origin } }),
  ).toMatchObject({ body: { initials: 'EA', role: 'admin' } });
});

test('checks origin, size, input and rate limits before any login', async () => {
  expect(await send(login, { url: '/other' })).toBe('next');
  expect(await send(login, { method: 'DELETE' })).toMatchObject({ status: 405 });
  expect(await send(login, { headers: { origin: 'https://other.example.test' } })).toMatchObject({
    status: 403,
  });
  expect(await send('x'.repeat(2049))).toMatchObject({ status: 413 });
  expect(await send('{')).toMatchObject({ status: 400 });
  expect(await send({ action: 'login' })).toMatchObject({ status: 400 });
  vi.mocked(limitAuthentication).mockResolvedValueOnce({ retryAfter: 20 });
  expect(await send(login)).toMatchObject({ headers: { 'Retry-After': 20 }, status: 429 });
  expect(store.signInPractitioner).not.toHaveBeenCalled();
});

test('uses generic guidance for failed credentials and issues a role-specific cookie only on success', async () => {
  expect(await send(login)).toMatchObject({
    body: { error: expect.stringContaining('authenticator code') },
    status: 401,
  });
  vi.mocked(store.signInPractitioner).mockResolvedValue({ role: 'student', token });
  const authenticated = await send(login);
  expect(authenticated).toMatchObject({
    body: { initials: 'EP', isAdmin: false, role: 'student' },
    status: 200,
  });
  expect(authenticated.cookies.join(' ')).toContain('au_practitioner=' + token);
  expect(clearAuthLimit).toHaveBeenCalledWith('test');
});

test('requires a valid second factor even when the administrator password is correct', async () => {
  const input = { ...login, email: 'admin@example.test', password: adminPassword };
  vi.mocked(verifyFactor).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  expect(await send(input)).toMatchObject({ status: 401 });
  const result = await send(input);
  expect(result).toMatchObject({
    body: { initials: 'EA', isAdmin: true, role: 'admin' },
    status: 200,
  });
  expect(store.signInPractitioner).not.toHaveBeenCalled();
});

test('signs out of both roles and handles service errors safely', async () => {
  const result = await send(
    { action: 'logout' },
    { headers: { cookie: 'au_practitioner=' + token, origin } },
  );
  expect(result.body).toEqual({ role: null });
  expect(result.cookies.every(cookie => cookie.includes('Max-Age=0'))).toBe(true);
  expect(store.revokePractitionerSession).toHaveBeenCalledWith(token);
  vi.mocked(store.signInPractitioner).mockRejectedValueOnce(new Error('private SQL error'));
  expect(await send(login)).toMatchObject({
    body: { error: expect.not.stringContaining('SQL') },
    status: 503,
  });
});

test('permits renewal only for a current practitioner session', async () => {
  expect(await recovery({}, { post: false })).toMatchObject({ body: { account: null } });
  expect(await recovery({ action: 'renew' })).toMatchObject({ status: 401 });
  vi.mocked(store.renewPractitionerSession).mockResolvedValueOnce(true);
  const result = await recovery({ action: 'renew' });
  expect(result).toMatchObject({ body: { ok: true }, status: 200 });
  expect(result.cookies[0]).toContain('au_practitioner=' + token);
});

test('distinguishes expired invitation, invalid password length, invalid codes and successful resets', async () => {
  expect(await recovery({ action: 'enrollment' })).toMatchObject({
    body: { error: expect.stringContaining('expired') },
    status: 400,
  });
  expect(await recovery({ action: 'enroll', password: 'too short' })).toMatchObject({
    body: { error: expect.stringContaining('13 and 128') },
    status: 400,
  });
  const input = { action: 'reset-password', password: 'fixture-password', token };
  vi.mocked(store.enrollPractitioner)
    .mockResolvedValueOnce('invalid-invitation')
    .mockResolvedValueOnce('invalid-code')
    .mockResolvedValueOnce('saved');
  expect(await recovery(input)).toMatchObject({
    body: { error: expect.stringContaining('no longer valid') },
    status: 400,
  });
  expect(await recovery(input)).toMatchObject({
    body: { error: expect.stringContaining('six-digit code') },
    status: 400,
  });
  expect(await recovery(input)).toMatchObject({ body: { ok: true }, status: 200 });
});

test('requires current password and a fresh new code for authenticator recovery', async () => {
  expect(await recovery({ action: 'factor-setup' })).toMatchObject({
    body: { error: expect.stringContaining('current password') },
    status: 400,
  });
  const input = { action: 'reset-factor', password: 'fixture-password', token };
  vi.mocked(store.resetPractitionerFactor)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce('invalid-code')
    .mockResolvedValueOnce('saved');
  expect(await recovery(input)).toMatchObject({
    body: { error: expect.stringContaining('reset link') },
    status: 400,
  });
  expect(await recovery(input)).toMatchObject({
    body: { error: expect.stringContaining('fresh code') },
    status: 400,
  });
  expect(await recovery(input)).toMatchObject({ body: { ok: true }, status: 200 });
});

test('creates the enrolment QR code and rate limits the recovery route', async () => {
  vi.mocked(store.practitionerEnrollment).mockResolvedValueOnce({
    email: 'example@example.test',
    setupKey: 'JBSWY3DPEHPK3PXP',
  });
  const result = await recovery({ action: 'enrollment', token });
  expect(result).toMatchObject({
    body: { qrCode: expect.stringMatching(/^data:image\/png;base64,/) },
    status: 200,
  });
  vi.mocked(limitAuthentication).mockResolvedValueOnce({ retryAfter: 15 });
  expect(await recovery({ action: 'enrollment', token })).toMatchObject({
    headers: { 'Retry-After': 15 },
    status: 429,
  });
});
