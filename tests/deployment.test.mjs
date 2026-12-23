import { database } from '../server/database.mjs';
import { health } from '../server/health.mjs';
import { requestAddress } from '../server/request-address.mjs';
import { expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn() }));

const checkHealth = async (method = 'GET', url = '/api/health') => {
  const headers = {};
  const res = {
    setHeader: (key, value) => {
      headers[key] = value;
    },
    writeHead: status => ({ end: raw => ({ body: JSON.parse(raw), headers, status }) }),
  };
  return health({ method, url }, res, () => 'next');
};

test('health checks the database and does not cache the result', async () => {
  const execute = vi.fn().mockResolvedValue([[1]]);
  vi.mocked(database).mockReturnValue({ execute });
  expect(await checkHealth()).toMatchObject({
    body: { ok: true },
    headers: { 'Cache-Control': 'no-store' },
    status: 200,
  });
  expect(execute).toHaveBeenCalledWith('SELECT 1');
});

test('health reports outages without exposing database errors', async () => {
  vi.mocked(database).mockReturnValue({
    execute: vi.fn().mockRejectedValue(new Error('private details')),
  });
  expect(await checkHealth()).toMatchObject({ body: { ok: false }, status: 503 });
  expect(await checkHealth('POST')).toMatchObject({ status: 405 });
  expect(await checkHealth('GET', '/other')).toBe('next');
});

test('client addresses are forwarded only by the configured proxy', () => {
  vi.stubEnv('AUTH_TRUSTED_PROXY_IP', '127.0.0.1');
  const request = (peer, forwarded) => ({
    headers: { 'x-real-ip': forwarded },
    socket: { remoteAddress: peer },
  });
  expect(requestAddress(request('127.0.0.1', '192.0.2.5'))).toBe('192.0.2.5');
  expect(requestAddress(request('127.0.0.1', '2001:db8::4'))).toBe('2001:db8::4');
  expect(requestAddress(request('192.0.2.9', '192.0.2.5'))).toBe('192.0.2.9');
  expect(requestAddress(request('127.0.0.1', 'invalid'))).toBe('127.0.0.1');
  expect(requestAddress(request('127.0.0.1', ['192.0.2.5']))).toBe('127.0.0.1');
  expect(requestAddress({ headers: {} })).toBeUndefined();
});
