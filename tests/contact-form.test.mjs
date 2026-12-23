import { contactForm } from '../server/contact-form.mjs';
import { storeContactMessage } from '../server/patient-accounts.mjs';
import { Readable } from 'node:stream';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/patient-accounts.mjs', () => ({ storeContactMessage: vi.fn() }));

const origin = 'https://practice.example.test';
const valid = {
  email: ' alex@example.test ',
  id: '11111111-1111-4111-8111-111111111111',
  message: ' Hello ',
  name: ' Alex Example ',
};
let address = 0;
const send = async (input, overrides = {}) => {
  const req = Object.assign(
    Readable.from([Buffer.from(typeof input === 'string' ? input : JSON.stringify(input))]),
    {
      headers: { 'content-type': 'application/json', origin },
      method: 'POST',
      socket: { remoteAddress: `192.0.2.${++address}` },
      url: '/api/contact',
      ...overrides,
    },
  );
  const headers = {};
  const res = {
    setHeader: (key, value) => {
      headers[key] = value;
    },
    writeHead: status => ({ end: raw => ({ body: JSON.parse(raw), headers, status }) }),
  };
  return contactForm(req, res, () => 'next');
};
beforeEach(() => {
  vi.stubEnv('CONTACT_FORM_ORIGIN', origin);
  vi.mocked(storeContactMessage).mockReset().mockResolvedValue(undefined);
});

test('only handles the contact route, same-origin POST and JSON', async () => {
  expect(await send(valid, { url: '/other' })).toBe('next');
  expect(await send(valid, { method: 'GET' })).toMatchObject({
    headers: { Allow: 'POST' },
    status: 405,
  });
  expect(
    await send(valid, {
      headers: { 'content-type': 'application/json', origin: 'https://other.example.test' },
    }),
  ).toMatchObject({ status: 403 });
  expect(await send(valid, { headers: { 'content-type': 'text/html', origin } })).toMatchObject({
    status: 415,
  });
  expect(storeContactMessage).not.toHaveBeenCalled();
});

test.each([
  ['malformed JSON', '{', 400],
  ['oversized body', 'a'.repeat(16385), 413],
  ['honeypot', { ...valid, website: 'spam' }, 400],
  ['missing name', { ...valid, name: '' }, 400],
  ['bad email', { ...valid, email: 'invalid' }, 400],
  ['long name', { ...valid, name: 'a'.repeat(101) }, 400],
  ['long message', { ...valid, message: 'a'.repeat(3001) }, 400],
  ['invalid reference', { ...valid, id: 'invalid' }, 400],
  ['empty message', { ...valid, message: ' ' }, 400],
])('rejects %s without storing a message', async (_name, input, status) => {
  expect(await send(input)).toMatchObject({ status });
  expect(storeContactMessage).not.toHaveBeenCalled();
});

test('stores trimmed details and never exposes them in its response', async () => {
  expect(await send(valid)).toMatchObject({
    body: { ok: true },
    headers: { 'Cache-Control': 'no-store' },
    status: 201,
  });
  expect(storeContactMessage).toHaveBeenCalledWith({
    email: 'alex@example.test',
    id: valid.id,
    message: 'Hello',
    name: 'Alex Example',
  });
});

test('reports a storage failure without disclosing internal errors', async () => {
  vi.mocked(storeContactMessage).mockRejectedValueOnce(new Error('private database details'));
  const result = await send(valid);
  expect(result.status).toBe(503);
  expect(result.body.error).not.toContain('private database details');
});

test('limits repeated messages by address and supplies a retry interval', async () => {
  const socket = { remoteAddress: '192.0.2.250' };
  for (let attempt = 0; attempt < 20; attempt++)
    expect((await send(valid, { socket })).status).toBe(201);
  const result = await send(valid, { socket });
  expect(result.status).toBe(429);
  expect(result.headers['Retry-After']).toBeGreaterThan(0);
  expect(storeContactMessage).toHaveBeenCalledTimes(20);
});
