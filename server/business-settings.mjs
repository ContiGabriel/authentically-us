import { accountToken } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { validAdminCredentials, verifyAdminChange } from './admin-verification.mjs';
import { auditActor, recordAuditEvent } from './audit-events.mjs';
import { clearAuthLimit, isDirectLocalRequest, limitAuthentication } from './auth-guards.mjs';
import {
  readBusinessDetails,
  readBusinessSettings,
  validateBusinessDetails,
} from './business-details.mjs';
import { transaction } from './database.mjs';
import { practitionerSession } from './practitioner-store.mjs';
import { readInput } from './practitioner/read-input.mjs';
import { randomUUID } from 'node:crypto';

export const businessSettings = async (req, res, next) => {
  const path = req.url?.split('?')[0];
  if (path !== '/api/business-details' && path !== '/api/admin/business') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  try {
    if (path === '/api/business-details') {
      if (req.method !== 'GET') return reply(405, { error: 'Method not allowed.' });
      return reply(200, await readBusinessDetails());
    }
    const root = isAdminSession(accountToken(req));
    const token = accountToken(req, true);
    const local = isDirectLocalRequest(req);
    const account = root ? null : await practitionerSession(token, local);
    if (!root && !(account?.role === 'practitioner' && account.isAdmin))
      return reply(403, { error: 'Admin sign-in required.' });
    if (req.method === 'GET') return reply(200, await readBusinessSettings());
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (
      !process.env.PATIENT_PORTAL_ORIGIN ||
      req.headers.origin !== process.env.PATIENT_PORTAL_ORIGIN ||
      req.headers['content-type']?.split(';')[0] !== 'application/json'
    )
      return reply(403, { error: 'Open the portal on this site.' });
    const input = await readInput(req, 16000);
    const details = validateBusinessDetails(input?.details);
    const contactNotifications = input?.contactNotifications;
    if (contactNotifications !== undefined && typeof contactNotifications !== 'boolean')
      return reply(400, { error: 'Choose whether to receive enquiry notifications.' });
    if (!details || typeof input.revision !== 'string')
      return reply(400, {
        error:
          'Check the business details, telephone numbers, email addresses and Google review link.',
      });
    if (!validAdminCredentials(input))
      return reply(400, { error: 'Enter your password and a fresh authenticator code.' });
    const limit = await limitAuthentication(req, 'business-settings-save', account?.id ?? 'admin');
    if (limit.retryAfter) {
      res.setHeader('Retry-After', limit.retryAfter);
      return reply(429, { error: 'Too many attempts. Please wait and try again.' });
    }
    const revision = randomUUID();
    const saved = await transaction(async connection => {
      if (
        !(await verifyAdminChange({
          accountId: account?.id,
          adminToken: accountToken(req),
          connection,
          input,
          local,
          root,
          token,
        }))
      )
        return 'forbidden';
      const enabled =
        contactNotifications ?? (await readBusinessSettings(connection)).contactNotifications;
      const json = JSON.stringify({ ...details, contactNotifications: enabled });
      const [result] =
        input.revision === 'default'
          ? await connection.execute(
              'INSERT IGNORE INTO business_configuration (id, details, revision) VALUES (1, ?, ?)',
              [json, revision],
            )
          : await connection.execute(
              'UPDATE business_configuration SET details=?, revision=? WHERE id=1 AND revision=?',
              [json, revision, input.revision],
            );
      if (result.affectedRows !== 1) return 'changed';
      await recordAuditEvent(connection, {
        action: 'business-details-updated',
        actor: auditActor(account?.id),
        target: 'business',
      });
      return enabled;
    });
    if (saved === 'forbidden')
      return reply(403, { error: 'Check your password and use a fresh authenticator code.' });
    if (saved === 'changed')
      return reply(409, {
        error: 'Business details have changed. Reload settings before saving again.',
      });
    if (limit.identityBucket) await clearAuthLimit(limit.identityBucket).catch(() => {});
    return reply(200, { contactNotifications: saved, details, revision });
  } catch {
    return reply(503, { error: 'Could not complete the business details request.' });
  }
};
