import { accountToken } from './account-cookie.mjs';
import { adminCredentialsMatch, isAdminSession } from './admin-session.mjs';
import { auditActor, recordAuditEvent } from './audit-events.mjs';
import {
  clearAuthLimit,
  isDirectLocalRequest,
  limitAuthentication,
  verifyFactor,
} from './auth-guards.mjs';
import { inspectCliniko } from './cliniko-setup-check.mjs';
import {
  emptyClinikoSettings,
  publicClinikoSettings,
  readClinikoSettings,
  safeBookingUrl,
  saveClinikoSettings,
  validClinikoId,
  validClinikoKey,
} from './discovery-booking-config.mjs';
import { withBookingLock } from './discovery-booking-store.mjs';
import { practitionerSession, verifyPractitionerAdmin } from './practitioner-store.mjs';
import { readInput } from './practitioner/read-input.mjs';

const draftSettings = (input, current) => {
  const { adminMinutes, bookingUrl, business, callMinutes, enabled, practitioner, service } = input;
  const apiKey = input.apiKey || current.apiKey;
  if (
    typeof apiKey !== 'string' ||
    !validClinikoKey.test(apiKey) ||
    typeof bookingUrl !== 'string' ||
    (bookingUrl && !safeBookingUrl(bookingUrl)) ||
    ![business, practitioner, service].every(
      id => typeof id === 'string' && (!id || validClinikoId.test(id)),
    ) ||
    !Number.isInteger(callMinutes) ||
    callMinutes < 1 ||
    !Number.isInteger(adminMinutes) ||
    adminMinutes < 0 ||
    callMinutes + adminMinutes > 1440 ||
    typeof enabled !== 'boolean'
  )
    return null;
  return {
    adminMinutes,
    apiKey,
    bookingUrl: safeBookingUrl(bookingUrl),
    business,
    callMinutes,
    enabled,
    practitioner,
    service,
  };
};

export const clinikoSetup = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/admin/cliniko') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  try {
    const adminToken = accountToken(req);
    const token = accountToken(req, true);
    const local = isDirectLocalRequest(req);
    const root = isAdminSession(adminToken);
    const account = root ? null : await practitionerSession(token, local);
    if (!root && !account?.isAdmin) return reply(403, { error: 'Admin sign-in required.' });
    const current = await readClinikoSettings();
    const actor = auditActor(account?.id);
    if (req.method === 'GET') {
      const view = new URL(req.url, 'http://localhost').searchParams.get('view');
      if (view === null) return reply(200, { settings: publicClinikoSettings(current) });
      if (view !== 'options') return reply(404, { error: 'Cliniko settings view not found.' });
      if (!current.apiKey) return reply(400, { error: 'An API key is required.' });
      const limit = await limitAuthentication(req, 'cliniko-setup-options', actor);
      if (limit.retryAfter) {
        res.setHeader('Retry-After', String(limit.retryAfter));
        return reply(429, { error: 'Too many attempts. Please wait and try again.' });
      }
      const result = await inspectCliniko({ ...current, enabled: false });
      if (!result.connected)
        return reply(502, {
          error: 'Could not load Cliniko options. Test the connection to try again.',
        });
      await clearAuthLimit(limit.identityBucket);
      return reply(200, { options: result.options });
    }
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (
      !process.env.PATIENT_PORTAL_ORIGIN ||
      req.headers.origin !== process.env.PATIENT_PORTAL_ORIGIN ||
      req.headers['content-type']?.split(';')[0] !== 'application/json'
    )
      return reply(403, { error: 'Open the portal on this site.' });
    const input = await readInput(req);
    if (
      !input ||
      !['test', 'save', 'remove-key', 'clear-settings', 'disable-discovery'].includes(input.action)
    )
      return reply(400, { error: 'Invalid request.' });
    const action = input.action;
    if (action === 'remove-key' && !current.apiKey)
      return reply(409, { error: 'The API key has already been removed.' });
    if (action === 'disable-discovery' && (!current.setupComplete || !current.enabled))
      return reply(409, { error: 'Discovery call booking is already disabled.' });
    const directChanges = {
      'clear-settings': emptyClinikoSettings(),
      'disable-discovery': { ...current, enabled: false },
      'remove-key': { ...current, apiKey: '' },
    };
    const direct = Object.hasOwn(directChanges, action);
    const draft = direct ? directChanges[action] : draftSettings(input, current);
    if (!draft)
      return reply(400, { error: 'Check the API key, selections, URL and appointment durations.' });
    if (input.revision !== current.revision)
      return reply(409, { error: 'Settings have changed. Reload this page.' });
    const limit = await limitAuthentication(
      req,
      input.action === 'test' ? 'cliniko-setup-test' : 'cliniko-setup-save',
      actor,
    );
    if (limit.retryAfter) {
      res.setHeader('Retry-After', String(limit.retryAfter));
      return reply(429, { error: 'Too many attempts. Please wait and try again.' });
    }
    if (
      input.action !== 'test' &&
      (typeof input.password !== 'string' || typeof input.factor !== 'string')
    )
      return reply(400, { error: 'Enter your password and authenticator code.' });
    const result = direct ? null : await inspectCliniko(draft);
    if (input.action === 'test') {
      if (result.connected) await clearAuthLimit(limit.identityBucket);
      return reply(200, result);
    }
    if (!direct && !result.ready)
      return reply(400, {
        error: 'Complete a successful connection and configuration check before saving.',
      });
    const saved = await withBookingLock(async connection => {
      await connection.beginTransaction();
      try {
        const latest = await readClinikoSettings(connection);
        if (latest.revision !== current.revision) {
          await connection.rollback();
          return 'changed';
        }
        const verified = root
          ? isAdminSession(adminToken) &&
            adminCredentialsMatch(process.env.STAFF_PORTAL_EMAIL, input.password) &&
            (await verifyFactor(connection, input.factor))
          : (await practitionerSession(token, local, connection))?.isAdmin &&
            (await verifyPractitionerAdmin(connection, account.id, input.password, input.factor));
        if (!verified) {
          await connection.rollback();
          return 'forbidden';
        }
        const routingChanged = [
          'apiKey',
          'business',
          'practitioner',
          'service',
          'callMinutes',
          'adminMinutes',
        ].some(key => latest[key] !== draft[key]);
        if (!direct && latest.setupComplete && routingChanged) {
          const [[pending]] = await connection.execute(
            "SELECT COUNT(*) AS total FROM discovery_booking_requests WHERE state IN ('patient-pending','patient-created','appointment-pending','appointment-rejected','replacement-pending')",
          );
          if (Number(pending.total)) {
            await connection.rollback();
            return 'pending';
          }
        }
        const settings = await saveClinikoSettings(
          connection,
          direct
            ? draft
            : {
                ...draft,
                selectionNames: {
                  business: result.options.businesses.find(option => option.id === draft.business)
                    ?.name,
                  practitioner: result.options.practitioners.find(
                    option => option.id === draft.practitioner,
                  )?.name,
                  service: result.options.services.find(option => option.id === draft.service)
                    ?.name,
                },
              },
        );
        const auditActions = {
          'clear-settings': 'cliniko-config-cleared',
          'disable-discovery': 'cliniko-discovery-disabled',
          'remove-key': 'cliniko-key-removed',
          save: 'cliniko-config-updated',
        };
        await recordAuditEvent(connection, {
          action: auditActions[action],
          actor,
          target: 'cliniko',
        });
        await connection.commit();
        return settings;
      } catch (error) {
        await connection.rollback();
        throw error;
      }
    });
    if (saved === 'forbidden')
      return reply(403, { error: 'Check your password and use a fresh authenticator code.' });
    if (saved === 'pending')
      return reply(409, {
        error: 'Resolve outstanding booking reviews before changing the booking assignment.',
      });
    if (!saved || saved === 'changed')
      return reply(409, { error: 'Settings are busy or have changed. Try again.' });
    await clearAuthLimit(limit.identityBucket);
    return reply(200, { settings: publicClinikoSettings(saved) });
  } catch {
    return reply(502, { error: 'Could not complete the Cliniko settings request.' });
  }
};
