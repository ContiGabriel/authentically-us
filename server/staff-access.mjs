import { accountToken } from './account-cookie.mjs';
import { adminConfigured, isAdminSession } from './admin-session.mjs';
import { publicBookingUrl } from './cliniko.mjs';
import { markContactHandled, pendingContactMessages } from './patient-accounts.mjs';

export const staffAccess = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/staff') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  const origin = process.env.PATIENT_PORTAL_ORIGIN;
  if (
    !adminConfigured() ||
    (!origin?.startsWith('https://') &&
      !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin || ''))
  ) {
    return reply(503, { error: 'Staff access has not been configured.' });
  }
  const signedIn = isAdminSession(accountToken(req));
  if (!signedIn) return reply(401, { error: 'Staff sign-in required.' });
  try {
    if (req.method === 'GET') {
      if (new URL(req.url, origin).searchParams.has('view'))
        return reply(404, { error: 'Staff view not found.' });
      const booking = publicBookingUrl();
      return reply(200, {
        cliniko: booking ? new URL(booking).origin : '',
        messages: await pendingContactMessages(),
      });
    }
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (req.headers.origin !== origin)
      return reply(403, { error: 'Use the staff page on this site.' });
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 2048) return reply(413, { error: 'Request is too large.' });
    }
    let input;
    try {
      input = JSON.parse(body);
    } catch {
      return reply(400, { error: 'Invalid request.' });
    }
    if (input?.action === 'handle-message') {
      if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
        return reply(400, { error: 'Invalid message ID.' });
      await markContactHandled(input.id);
      return reply(200, { ok: true });
    }
    return reply(400, { error: 'Invalid staff action.' });
  } catch {
    return reply(502, { error: 'Could not complete the staff request.' });
  }
};
