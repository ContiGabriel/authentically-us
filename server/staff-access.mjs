import { accountToken } from './account-cookie.mjs';
import { adminConfigured, isAdminSession } from './admin-session.mjs';
import { publicBookingUrl } from './cliniko.mjs';
import {
  closeWaitlistRequest,
  markContactHandled,
  newsletterSubscriberCount,
  newsletterSubscribers,
  pendingContactMessages,
  pendingWaitlistRequests,
} from './patient-accounts.mjs';

const csvCell = value => {
  const text = String(value);
  const safe = /^[\s]*[=+\-@＝＋－＠]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
};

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
      const url = new URL(req.url, origin);
      if (url.searchParams.get('view') === 'newsletter') {
        const rows = (await newsletterSubscribers()).map(
          ({ consent_version, consented_at, email, name }) =>
            [name, email, consented_at, consent_version].map(csvCell).join(','),
        );
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="newsletter-subscribers.csv"');
        return res
          .writeHead(200)
          .end(
            '\uFEFF' +
              ['Name,Email,Consent date (UTC),Consent version', ...rows].join('\r\n') +
              '\r\n',
          );
      }
      const booking = publicBookingUrl();
      return reply(200, {
        cliniko: booking ? new URL(booking).origin : '',
        messages: await pendingContactMessages(),
        newsletterSubscribers: await newsletterSubscriberCount(),
        waitlist: await pendingWaitlistRequests(),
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
    if (input?.action === 'close-waitlist') {
      const pattern = /^[a-f0-9-]{36}$/;
      if (
        input.kind !== 'guest' ||
        typeof input.id !== 'string' ||
        !pattern.test(input.id) ||
        typeof input.revision !== 'string' ||
        input.revision.length > 64
      ) {
        return reply(400, { error: 'Invalid request.' });
      }
      if (!(await closeWaitlistRequest(input.id, input.revision))) {
        return reply(409, {
          error: 'This waitlist request changed. Refresh the dashboard and try again.',
        });
      }
      return reply(200, { ok: true });
    }
    return reply(400, { error: 'Invalid staff action.' });
  } catch {
    return reply(502, { error: 'Could not complete the staff request.' });
  }
};
