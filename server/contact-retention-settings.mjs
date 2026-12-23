import { accountToken } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { auditActor } from './audit-events.mjs';
import { isDirectLocalRequest } from './auth-guards.mjs';
import {
  readContactRetention,
  saveContactRetention,
  validRetentionDays,
} from './contact-retention.mjs';
import { practitionerSession } from './practitioner-store.mjs';
import { readInput } from './practitioner/read-input.mjs';

export const contactRetentionSettings = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/admin/contact-retention') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  try {
    const adminToken = accountToken(req);
    const root = isAdminSession(adminToken);
    const token = accountToken(req, true);
    const local = isDirectLocalRequest(req);
    const account = root ? null : await practitionerSession(token, local);
    if (!root && !(account?.role === 'practitioner' && account.isAdmin))
      return reply(403, { error: 'Admin sign-in required.' });
    if (req.method === 'GET') return reply(200, await readContactRetention());
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (
      !process.env.PATIENT_PORTAL_ORIGIN ||
      req.headers.origin !== process.env.PATIENT_PORTAL_ORIGIN ||
      req.headers['content-type']?.split(';')[0] !== 'application/json'
    )
      return reply(403, { error: 'Open the portal on this site.' });
    const input = await readInput(req);
    if (!input || !validRetentionDays(input.days) || typeof input.revision !== 'string')
      return reply(400, {
        error:
          'Enter a valid message retention period in whole days or choose to keep messages indefinitely.',
      });
    const authorise = async connection => {
      if (root) return isAdminSession(adminToken);
      const current = await practitionerSession(token, local, connection);
      return current?.role === 'practitioner' && Boolean(current.isAdmin);
    };
    const saved = await saveContactRetention(input, authorise, auditActor(account?.id));
    if (saved === 'forbidden') return reply(403, { error: 'Admin sign-in required.' });
    if (saved === 'changed')
      return reply(409, {
        error: 'Retention settings have changed. Reload settings before saving again.',
      });
    return reply(200, saved);
  } catch {
    return reply(503, { error: 'Could not complete the contact retention request.' });
  }
};
