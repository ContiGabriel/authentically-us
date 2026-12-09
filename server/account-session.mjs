import { accountLifetime, accountToken, setAccountCookie } from './account-cookie.mjs';
import {
  adminCredentialsMatch,
  createAdminSession,
  isAdminSession,
  revokeAdminSession,
} from './admin-session.mjs';
import { patientAccountsConfigured } from './patient-access.mjs';
import {
  authenticate,
  createSession,
  practitionerAccount,
  resetPractitionerPassword,
  revokeSession,
  sessionPatient,
  sessionPractitioner,
} from './patient-accounts.mjs';

const minute = 60_000;
const signInAttempts = new Map();
let nextCleanup = 0;

const attemptWindow = (key, now, duration) => {
  const current = signInAttempts.get(key);
  return current?.expires > now ? current : { count: 0, expires: now + duration };
};

export const accountSession = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/session') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  const token = accountToken(req);
  const origin = process.env.PATIENT_PORTAL_ORIGIN || '';

  try {
    if (req.method === 'GET') {
      const role = isAdminSession(token)
        ? 'admin'
        : await sessionPractitioner(token)
          ? 'practitioner'
          : patientAccountsConfigured() && await sessionPatient(token)
            ? 'patient'
            : null;
      return reply(200, { role });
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
      else await revokeSession(token);
      setAccountCookie(res, '', origin);
      return reply(200, { role: null });
    }
    if (input?.action === 'reset-practitioner') {
      if (typeof input.password !== 'string' || input.password.length < 16 ||
        input.password.length > 128 || input.password !== input.confirmPassword)
        return reply(400, { error: 'Enter matching passwords between 16 and 128 characters.' });
      if (!await resetPractitionerPassword(input.token, input.password))
        return reply(400, { error: 'This reset link is invalid or has expired. Ask the practice for a new link.' });
      return reply(200, { ok: true });
    }
    if (
      input?.action !== 'login' ||
      typeof input.email !== 'string' ||
      typeof input.password !== 'string'
    ) {
      return reply(400, { error: 'Enter your email and password.' });
    }
    const now = Date.now();
    if (now >= nextCleanup) {
      for (const [key, window] of signInAttempts) {
        if (window.expires <= now) signInAttempts.delete(key);
      }
      nextCleanup = now + minute;
    }
    // Use the direct peer address. Forwarded headers are untrusted without a configured proxy.
    const address = req.socket.remoteAddress || 'unknown';
    const accountKey = JSON.stringify([address, input.email.trim().toLowerCase()]);
    const source = attemptWindow(address, now, minute);
    const account = attemptWindow(accountKey, now, 15 * minute);
    const limitUntil = Math.max(
      source.count >= 20 ? source.expires : 0,
      account.count >= 5 ? account.expires : 0,
      signInAttempts.size >= 10_000 ? nextCleanup : 0,
    );
    if (limitUntil > now) {
      res.setHeader('Retry-After', Math.ceil((limitUntil - now) / 1000));
      return reply(429, { error: 'Too many sign-in attempts. Please wait and try again.' });
    }
    source.count++;
    account.count++;
    signInAttempts.set(address, source);
    signInAttempts.set(accountKey, account);

    const admin = adminCredentialsMatch(input.email, input.password);
    const practitioner = admin ? null : await practitionerAccount(input.email, input.password);
    const patient =
      admin || practitioner || !patientAccountsConfigured()
        ? null
        : await authenticate(input, null, false);
    if (!admin && !practitioner && !patient)
      return reply(401, { error: 'Email or password was not recognised.' });

    if (isAdminSession(token)) revokeAdminSession(token);
    else await revokeSession(token);
    const nextToken = admin
      ? createAdminSession()
      : await createSession(
        practitioner ? `practitioner:${practitioner.practitioner}` : patient,
        accountLifetime,
        practitioner,
      );
    if (!nextToken) return reply(401, { error: 'Email or password was not recognised.' });
    if (signInAttempts.get(accountKey) === account) signInAttempts.delete(accountKey);
    setAccountCookie(res, nextToken, origin);
    return reply(200, { role: admin ? 'admin' : practitioner ? 'practitioner' : 'patient' });
  } catch {
    return reply(503, { error: 'Account access is unavailable. Please try again.' });
  }
};
