import { accountToken } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { auditActor } from './audit-events.mjs';
import { isDirectLocalRequest } from './auth-guards.mjs';
import { publicBookingUrl } from './cliniko.mjs';
import {
  bookingReviewCount,
  bookingReviewRows,
  markBookingReviewed,
} from './discovery-booking-store.mjs';
import {
  markContactHandled,
  pendingContactCount,
  pendingContactMessages,
} from './patient-accounts.mjs';
import { practitionerSession } from './practitioner-store.mjs';

export const staffAccess = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/staff') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  const origin = process.env.PATIENT_PORTAL_ORIGIN;
  if (
    !origin?.startsWith('https://') &&
    !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin || '')
  ) {
    return reply(503, { error: 'Staff access has not been configured.' });
  }
  try {
    const adminToken = accountToken(req);
    const token = accountToken(req, true);
    const local = isDirectLocalRequest(req);
    const root = isAdminSession(adminToken);
    const practitioner = root ? null : await practitionerSession(token, local);
    if (!root) {
      if (!practitioner) return reply(401, { error: 'Staff sign-in required.' });
      if (practitioner.role !== 'practitioner')
        return reply(403, { error: 'Staff access is required.' });
    }
    if (req.method === 'GET') {
      const view = new URL(req.url, origin).searchParams.get('view');
      if (view === 'attention') {
        const [messages, bookings] = await Promise.all([
          pendingContactCount(),
          bookingReviewCount(),
        ]);
        return reply(200, { pendingCount: messages + bookings });
      }
      if (view !== null) return reply(404, { error: 'Staff view not found.' });
      const booking = publicBookingUrl();
      const [messages, pendingCount, bookingIssues, bookingCount] = await Promise.all([
        pendingContactMessages(),
        pendingContactCount(),
        bookingReviewRows(),
        bookingReviewCount(),
      ]);
      return reply(200, {
        bookingIssues,
        cliniko: booking ? new URL(booking).origin : '',
        messages,
        pendingCount: pendingCount + bookingCount,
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
    const authorise = async connection =>
      root
        ? isAdminSession(adminToken)
        : (await practitionerSession(token, local, connection))?.role === 'practitioner';
    if (input?.action === 'review-booking') {
      if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
        return reply(400, { error: 'Invalid booking reference.' });
      const result = await markBookingReviewed(input.id, auditActor(practitioner?.id), authorise);
      if (!result) return reply(409, { error: 'A booking is being processed. Try again shortly.' });
      if (result === 'forbidden') return reply(403, { error: 'Staff sign-in required.' });
      return reply(200, { ok: true });
    }
    if (input?.action === 'handle-message') {
      if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
        return reply(400, { error: 'Invalid message ID.' });
      if (!(await markContactHandled(input.id, auditActor(practitioner?.id), authorise)))
        return reply(403, { error: 'Staff sign-in required.' });
      return reply(200, { ok: true });
    }
    return reply(400, { error: 'Invalid staff action.' });
  } catch {
    return reply(502, { error: 'Could not complete the staff request.' });
  }
};
