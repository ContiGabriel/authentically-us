import { accountToken, setAccountCookie } from './account-cookie.mjs';
import {
  adminCredentialsMatch,
  createAdminSession,
  isAdminSession,
  revokeAdminSession,
} from './admin-session.mjs';
import { clearAuthLimit, limitAuthentication, verifyFactor } from './auth-guards.mjs';
import { transaction } from './database.mjs';
export const accountSession = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/session') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  const token = accountToken(req);
  const origin = process.env.PATIENT_PORTAL_ORIGIN || '';

  try {
    if (req.method === 'GET') {
      return reply(200, { role: isAdminSession(token) ? 'admin' : null });
    }
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (!/^https:\/\//.test(origin) && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
      return reply(503, { error: 'Online sign-in is unavailable. Please contact the practice.' });
    }
    if (req.headers.origin !== origin)
      return reply(403, { error: 'Sign in from the practice website.' });

    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 2048) return reply(413, { error: 'Request is too large.' });
    }
    let input;
    try {
      input = JSON.parse(raw);
    } catch {
      return reply(400, { error: 'Invalid request.' });
    }

    if (input?.action === 'logout') {
      if (isAdminSession(token)) revokeAdminSession(token);
      setAccountCookie(res, '', origin);
      return reply(200, { role: null });
    }
    if (
      input?.action !== 'login' ||
      typeof input.email !== 'string' ||
      typeof input.password !== 'string'
    ) {
      return reply(400, { error: 'Enter your email and password.' });
    }
    const { identityBucket, retryAfter } = await limitAuthentication(
      req,
      'login',
      input.email.trim().toLowerCase(),
    );
    if (retryAfter) {
      res.setHeader('Retry-After', retryAfter);
      return reply(429, { error: 'Too many sign-in attempts. Please wait and try again.' });
    }
    const valid =
      adminCredentialsMatch(input.email, input.password) &&
      (await transaction(connection => verifyFactor(connection, input.factor)));
    if (!valid)
      return reply(401, { error: 'Sign-in failed. Check your details and authenticator code.' });
    if (isAdminSession(token)) revokeAdminSession(token);
    const nextToken = createAdminSession();
    await clearAuthLimit(identityBucket);
    setAccountCookie(res, nextToken, origin);
    return reply(200, { role: 'admin' });
  } catch {
    return reply(503, { error: 'Account access is unavailable. Please try again.' });
  }
};
