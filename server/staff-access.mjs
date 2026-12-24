import { accountToken } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { auditActor } from './audit-events.mjs';
import { isDirectLocalRequest } from './auth-guards.mjs';
import { contactPractitioners, updateContact } from './contact-assignments.mjs';
import { contactReplies, sendContactReply, validReply } from './contact-replies.mjs';
import { readClinikoSettings } from './discovery-booking-config.mjs';
import {
  bookingReviewCount,
  bookingReviewRows,
  markBookingReviewed,
} from './discovery-booking-store.mjs';
import {
  handledContactMessages,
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
    const parameters = new URL(req.url, origin).searchParams;
    if (req.method === 'GET' && parameters.get('view') === 'contact-replies') {
      const id = parameters.get('id');
      if (!id || !/^[a-f0-9-]{36}$/.test(id)) return reply(400, { error: 'Invalid message ID.' });
      return reply(200, { replies: await contactReplies(id) });
    }
    if (req.method === 'GET' && parameters.get('view') === 'handled-messages') {
      const page = parameters.get('page') || '1';
      if (!/^[1-9]\d{0,5}$/.test(page))
        return reply(400, { error: 'Invalid message history page.' });
      return reply(200, await handledContactMessages(Number(page)));
    }
    const config = await readClinikoSettings();
    const configured = config.setupComplete;
    if (req.method === 'GET') {
      const view = parameters.get('view');
      if (view === 'cliniko')
        return reply(200, {
          cliniko: configured && config.bookingUrl ? new URL(config.bookingUrl).origin : '',
        });
      if (view === 'attention') {
        const [messages, bookings] = await Promise.all([
          pendingContactCount(),
          configured ? bookingReviewCount() : 0,
        ]);
        return reply(200, { pendingCount: messages + bookings });
      }
      if (view !== null) return reply(404, { error: 'Staff view not found.' });
      const [messages, pendingCount, bookingIssues, bookingCount, practitioners] =
        await Promise.all([
          pendingContactMessages(),
          pendingContactCount(),
          configured ? bookingReviewRows() : [],
          configured ? bookingReviewCount() : 0,
          contactPractitioners(),
        ]);
      return reply(200, {
        accountId: practitioner?.id ?? 'original-admin',
        bookingIssues,
        cliniko: configured && config.bookingUrl ? new URL(config.bookingUrl).origin : '',
        messages,
        pendingCount: pendingCount + bookingCount,
        practitioners,
      });
    }
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (req.headers.origin !== origin)
      return reply(403, { error: 'Use the staff page on this site.' });
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 32768) return reply(413, { error: 'Request is too large.' });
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
      if (!configured) return reply(503, { error: 'Cliniko setup is required.' });
      if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
        return reply(400, { error: 'Invalid booking reference.' });
      const result = await markBookingReviewed(input.id, auditActor(practitioner?.id), authorise);
      if (!result) return reply(409, { error: 'A booking is being processed. Try again shortly.' });
      if (result === 'forbidden') return reply(403, { error: 'Staff sign-in required.' });
      return reply(200, { ok: true });
    }
    if (
      [
        'claim-message',
        'assign-message',
        'unassign-message',
        'handle-message',
        'reply-message',
      ].includes(input?.action)
    ) {
      if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
        return reply(400, { error: 'Invalid message ID.' });
      if (
        typeof input.revision !== 'string' ||
        input.revision.length > 36 ||
        (input.action === 'assign-message' &&
          (typeof input.practitioner !== 'string' ||
            !input.practitioner ||
            input.practitioner.length > 20))
      )
        return reply(400, { error: 'Check the assignment and refresh the inbox.' });
      const replying = input.action === 'reply-message';
      if (replying && !validReply(input))
        return reply(400, { error: 'Enter a subject and a message within the character limits.' });
      const result = replying
        ? await sendContactReply(input, practitioner?.id, authorise, practitioner?.name)
        : await updateContact(input, practitioner?.id, authorise);
      if (result === 'invalid-address')
        return reply(400, {
          error:
            'The enquiry does not have a valid email address. Check the contact details before replying.',
        });
      if (result === 'relay-temporary')
        return reply(503, {
          code: 'reply-failed',
          error: local
            ? 'Google temporarily closed the connection (421). If the relay only allows the VPS, send from the live website.'
            : 'Google temporarily closed the connection (421). Try again later. If this continues, check the relay settings.',
        });
      if (result === 'recipient-rejected')
        return reply(503, {
          code: 'reply-failed',
          error:
            'The relay rejected the recipient. Check the email address and Google Workspace sending rules.',
        });
      if (result === 'relay-rejected')
        return reply(503, {
          code: 'reply-failed',
          error:
            'Google rejected the email. Check the permitted sender and the server IP in Google Workspace.',
        });
      if (result === 'history-failed')
        return reply(503, {
          error:
            'The relay accepted the email, but the reply could not be saved in the inbox. Do not send it again.',
        });
      if (result === 'failed')
        return reply(503, {
          code: 'reply-failed',
          error: 'The email could not be sent. Check the Google Workspace relay and try again.',
        });
      if (result === 'uncertain')
        return reply(503, {
          error:
            'Delivery could not be confirmed. Check with the practice before sending another reply.',
        });
      if (result === 'forbidden') return reply(403, { error: 'Staff sign-in required.' });
      if (result === 'owner')
        return reply(409, { error: 'Assign the enquiry to yourself before marking it handled.' });
      if (result === 'unavailable')
        return reply(409, {
          error: 'This practitioner is no longer available. Choose another practitioner.',
        });
      if (result === 'changed')
        return reply(409, {
          error: 'This enquiry has changed. Check the updated inbox before trying again.',
        });
      return reply(200, { ok: true });
    }
    return reply(400, { error: 'Invalid staff action.' });
  } catch {
    return reply(502, { error: 'Could not complete the staff request.' });
  }
};
