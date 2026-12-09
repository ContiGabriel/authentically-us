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
  revokeSession,
  sessionPatient,
  sessionPractitioner,
} from './patient-accounts.mjs';

let windowStart = 0;
let attempts = 0;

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
        : sessionPractitioner(token)
          ? 'practitioner'
          : patientAccountsConfigured() && sessionPatient(token)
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
      else revokeSession(token);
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
    const now = Date.now();
    if (now - windowStart >= 60_000) {
      windowStart = now;
      attempts = 0;
    }
    if (++attempts > 10)
      return reply(429, { error: 'Too many sign-in attempts. Try again in a minute.' });

    const admin = adminCredentialsMatch(input.email, input.password);
    const practitioner = admin ? null : await practitionerAccount(input.email, input.password);
    const patient =
      admin || practitioner || !patientAccountsConfigured()
        ? null
        : await authenticate(input, null, false);
    if (!admin && !practitioner && !patient)
      return reply(401, { error: 'Email or password was not recognised.' });

    if (isAdminSession(token)) revokeAdminSession(token);
    else revokeSession(token);
    const nextToken = admin
      ? createAdminSession()
      : createSession(practitioner ? `practitioner:${practitioner}` : patient, accountLifetime);
    setAccountCookie(res, nextToken, origin);
    return reply(200, { role: admin ? 'admin' : practitioner ? 'practitioner' : 'patient' });
  } catch {
    return reply(503, { error: 'Account access is unavailable. Please try again.' });
  }
};
