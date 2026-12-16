import { database, transaction } from './database.mjs';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

const minute = 60_000;
let nextCleanup = 0;

export const clearAuthLimit = bucket =>
  bucket && database().execute('DELETE FROM auth_attempts WHERE bucket = ?', [bucket]);

export const isDirectLocalRequest = req => {
  const origin = process.env.PATIENT_PORTAL_ORIGIN;
  return (
    !process.env.RAILWAY_ENVIRONMENT_ID &&
    /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(origin || '') &&
    (req.headers.origin === origin || (req.method === 'GET' && !req.headers.origin)) &&
    req.headers.host === new URL(origin).host &&
    ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) &&
    !Object.keys(req.headers).some(name =>
      name === 'forwarded' || name === 'x-real-ip' || name.startsWith('x-forwarded-'),
    )
  );
};

export const limitAuthentication = async (req, action, identity) => {
  const peer = req.socket.remoteAddress;
  if (req.headers.origin && isDirectLocalRequest(req)) {
    return { retryAfter: 0 };
  }

  const now = Date.now();
  if (now >= nextCleanup) {
    await database().execute('DELETE FROM auth_attempts WHERE expires <= ? LIMIT 1000', [now]);
    nextCleanup = now + minute;
  }
  const forwarded = req.headers['x-real-ip'];
  const address = peer && peer === process.env.AUTH_TRUSTED_PROXY_IP &&
      typeof forwarded === 'string' && isIP(forwarded)
    ? forwarded
    : peer || 'unknown';
  const rules = [
    [`source:${address}`, 20, minute],
    [`identity:${identity}`, 5, 15 * minute],
  ];
  return transaction(async connection => {
    let retryAfter = 0;
    let identityBucket;
    for (const [scope, limit, duration] of rules) {
      const bucket = createHash('sha256').update(action + ':' + scope).digest('hex');
      if (scope.startsWith('identity:')) identityBucket = bucket;
      await connection.execute(
        'INSERT INTO auth_attempts (bucket, attempts, expires) VALUES (?, 0, ?) ' +
        'ON DUPLICATE KEY UPDATE attempts = IF(expires <= ?, 0, attempts), expires = IF(expires <= ?, ?, expires)',
        [bucket, now + duration, now, now, now + duration],
      );
      const [[row]] = await connection.execute('SELECT attempts, expires FROM auth_attempts WHERE bucket = ?', [bucket]);
      if (row.attempts >= limit) {
        retryAfter = Math.ceil((row.expires - now) / 1000);
        break;
      }
      await connection.execute('UPDATE auth_attempts SET attempts = attempts + 1 WHERE bucket = ?', [bucket]);
    }
    return { identityBucket, retryAfter };
  });
};

export const verifyFactor = async (
  connection, code, owner = 'admin', secret = process.env.STAFF_PORTAL_TOTP_KEY,
) => {
  if (typeof secret !== 'string' || !/^[a-f0-9]{40}$/i.test(secret) ||
      typeof code !== 'string' || !/^\d{6}$/.test(code)) return false;
  const step = Math.floor(Date.now() / 30_000);
  const counter = Buffer.alloc(8);
  for (const candidate of [step, step - 1, step + 1]) {
    counter.writeBigUInt64BE(BigInt(candidate));
    const digest = createHmac('sha1', Buffer.from(secret, 'hex')).update(counter).digest();
    const value = (digest.readUInt32BE(digest.at(-1) & 15) & 0x7fff_ffff) % 1_000_000;
    if (!timingSafeEqual(Buffer.from(String(value).padStart(6, '0')), Buffer.from(code))) continue;
    await connection.execute('INSERT INTO auth_factors (owner, last_step) VALUES (?, 0) ON DUPLICATE KEY UPDATE owner = owner', [owner]);
    const [updated] = await connection.execute(
      'UPDATE auth_factors SET last_step = ? WHERE owner = ? AND last_step < ?',
      [candidate, owner, candidate],
    );
    return updated.affectedRows === 1;
  }
  return false;
};
