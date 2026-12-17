import { accountToken, setAccountCookie } from './account-cookie.mjs';
import {
  adminCredentialsMatch,
  createAdminSession,
  isAdminSession,
  revokeAdminSession,
} from './admin-session.mjs';
import {
  clearAuthLimit,
  isDirectLocalRequest,
  limitAuthentication,
  verifyFactor,
} from './auth-guards.mjs';
import { transaction } from './database.mjs';
import {
  practitionerSession,
  resolvePractitionerName,
  revokePractitionerSession,
  signInPractitioner,
} from './practitioner-store.mjs';

const initials = value => {
  const names = value?.trim().split(/\s+/).filter(Boolean) ?? [];
  const first = Array.from(names[0] ?? '')[0] ?? '';
  const last = names.length > 1 ? Array.from(names.at(-1))[0] : '';
  return (first + last).toUpperCase();
};

const adminInitials = () =>
  initials(process.env.STAFF_PORTAL_NAME) ||
  initials(process.env.STAFF_PORTAL_EMAIL?.split('@')[0].replace(/[._-]+/g, ' ')) ||
  'A';
export const accountSession = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/session') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  const token = accountToken(req);
  const practitionerToken = accountToken(req, true);
  const origin = process.env.PATIENT_PORTAL_ORIGIN || '';
  const local = isDirectLocalRequest(req);
  const clearSessions = async () => {
    await revokePractitionerSession(practitionerToken);
    if (token) revokeAdminSession(token);
  };

  try {
    if (req.method === 'GET') {
      if (isAdminSession(token)) return reply(200, { initials: adminInitials(), role: 'admin' });
      const account = await practitionerSession(practitionerToken, local);
      return reply(
        200,
        account
          ? {
              initials: initials(await resolvePractitionerName(account)) || 'P',
              isAdmin: Boolean(account.isAdmin),
              role: account.role,
            }
          : { role: null },
      );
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
      await clearSessions();
      setAccountCookie(res, '', origin);
      setAccountCookie(res, '', origin, true);
      return reply(200, { role: null });
    }
    if (
      input?.action !== 'login' ||
      typeof input.email !== 'string' ||
      typeof input.password !== 'string' ||
      input.email.length > 254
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
    const admin = adminCredentialsMatch(input.email, input.password);
    const validAdmin =
      admin && (await transaction(connection => verifyFactor(connection, input.factor)));
    const practitioner =
      admin || input.password.length > 128
        ? null
        : await signInPractitioner({
            email: input.email.trim().toLowerCase(),
            factor: input.factor,
            local,
            password: input.password,
          });
    if (!validAdmin && !practitioner)
      return reply(401, {
        error:
          'We couldn’t sign you in. Check your email and password, then try a fresh authenticator code. If you still can’t sign in, ask a practice admin to check your portal access.',
      });
    await clearAuthLimit(identityBucket);
    await clearSessions();
    setAccountCookie(res, validAdmin ? createAdminSession() : '', origin);
    setAccountCookie(res, practitioner?.token ?? '', origin, true, local);
    return reply(200, {
      initials: practitioner
        ? initials(await resolvePractitionerName(practitioner)) || 'P'
        : adminInitials(),
      isAdmin: Boolean(validAdmin || practitioner?.isAdmin),
      role: practitioner?.role ?? 'admin',
    });
  } catch {
    return reply(503, { error: 'Account access is unavailable. Please try again.' });
  }
};
