import { accountToken } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { verifyAdminChange } from './admin-verification.mjs';
import { linkId } from './appointment-availability.mjs';
import { clearAuthLimit, isDirectLocalRequest, limitAuthentication } from './auth-guards.mjs';
import { readClinikoSettings } from './discovery-booking-config.mjs';
import {
  approvedHours,
  clinikoId,
  placementOverview,
  practitionerAccounts,
  practitionerSession,
  studentAccount,
  totalApprovedMinutes,
  validDate,
} from './practitioner-store.mjs';
import { supervision } from './practitioner-supervision.mjs';
import { appointments, fromCliniko, recordId } from './practitioner/cliniko-records.mjs';
import { isDiscoveryAppointment } from './practitioner/discovery-call-cliniko.mjs';
import { discoverySources } from './practitioner/discovery-call-store.mjs';
import { discoveryCallRoute } from './practitioner/discovery-calls.mjs';
import {
  listPractitionerOptions,
  mutatePractitioner,
  practitionerInvitationEmail,
} from './practitioner/management.mjs';
import {
  bounds,
  day,
  eligible,
  isInRange,
  placementTasks,
} from './practitioner/placement-appointments.mjs';
import { renderReport } from './practitioner/placement-report.mjs';
import { readInput } from './practitioner/read-input.mjs';
import { practitionerSessionRoute } from './practitioner/session-route.mjs';
import { workHoursRoute } from './practitioner/work-hours-route.mjs';

export const practitionerAccess = async (req, res, next) => {
  const path = req.url?.split('?')[0];
  if (
    ![
      '/api/practitioner/session',
      '/api/practitioner/appointments',
      '/api/practitioner/hours',
      '/api/placement-review',
      '/api/practitioner/work-hours',
      '/api/practitioner/discovery-calls',
      '/api/practitioner/supervision',
      '/api/admin/practitioners',
    ].includes(path)
  )
    return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, value) => res.writeHead(status).end(JSON.stringify(value));
  const origin = process.env.PATIENT_PORTAL_ORIGIN || '';
  if (!/^https:\/\/|^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(origin))
    return reply(503, { error: 'Practitioner access is unavailable.' });
  const url = new URL(req.url, origin);
  const token = accountToken(req, true);
  const local = isDirectLocalRequest(req);
  const post = req.method === 'POST';
  if (!post && req.method !== 'GET') return reply(405, { error: 'Method not allowed.' });
  if (
    post &&
    (req.headers.origin !== origin ||
      req.headers['content-type']?.split(';')[0] !== 'application/json')
  )
    return reply(403, { error: 'Open the portal on this site.' });

  try {
    if (path === '/api/practitioner/session')
      return await practitionerSessionRoute({ local, origin, post, reply, req, res, token });

    if (path === '/api/practitioner/work-hours') {
      const account = await practitionerSession(token, local);
      if (!account) return reply(401, { error: 'Sign in to continue.' });
      const config = await readClinikoSettings().catch(() => null);
      return await workHoursRoute({
        account,
        authorise: async connection => {
          const current = await practitionerSession(token, local, connection);
          return current?.role === 'practitioner' && current.id === account.id;
        },
        config,
        input: post && account.role === 'practitioner' ? await readInput(req) : undefined,
        post,
        reply,
        res,
        url,
      });
    }
    const management = path === '/api/admin/practitioners';
    const sharedReview = path === '/api/placement-review';
    const reviewing = sharedReview || management;
    const placementDownload = sharedReview && !post && url.searchParams.get('format') === 'pdf';
    const config =
      path === '/api/practitioner/supervision' || placementDownload
        ? null
        : await readClinikoSettings();
    if (config && !config.setupComplete) return reply(503, { error: 'Cliniko setup is required.' });
    if (reviewing) {
      const rootAdmin = isAdminSession(accountToken(req));
      const reviewer = rootAdmin ? null : await practitionerSession(token, local);
      const admin = rootAdmin || (reviewer?.role === 'practitioner' && Boolean(reviewer.isAdmin));
      if (!admin && !reviewer) return reply(401, { error: 'Sign in to continue.' });
      if (placementDownload && !admin)
        return reply(403, {
          error: 'Admin sign-in required to download student placement reports.',
        });
      if (!admin && (management || reviewer?.role !== 'practitioner'))
        return reply(403, {
          error: management
            ? 'Admin sign-in required.'
            : 'Only regular practitioners and admins can approve placement hours.',
        });
      if (post) {
        const input = await readInput(req);
        let identityBucket;
        if (
          management &&
          typeof input?.password === 'string' &&
          typeof input?.factor === 'string'
        ) {
          const limit = await limitAuthentication(
            req,
            'practitioner-management',
            reviewer?.id ?? 'admin',
          );
          if (limit.retryAfter) {
            res.setHeader('Retry-After', limit.retryAfter);
            return reply(429, { error: 'Too many attempts. Please wait and try again.' });
          }
          identityBucket = limit.identityBucket;
        }
        const authorise = async (connection, requiresAdmin = true) => {
          if (management)
            return verifyAdminChange({
              accountId: reviewer?.id,
              adminToken: accountToken(req),
              connection,
              input,
              local,
              root: rootAdmin,
              token,
            });
          if (rootAdmin) return isAdminSession(accountToken(req));
          const current = await practitionerSession(token, local, connection);
          return (
            current?.role === 'practitioner' &&
            current.id === reviewer?.id &&
            (!requiresAdmin || Boolean(current.isAdmin))
          );
        };
        const result = await mutatePractitioner({
          actorId: reviewer?.id,
          admin,
          authorise,
          config,
          input,
          management,
          origin,
          reply,
        });
        if (identityBucket && res.statusCode >= 200 && res.statusCode < 300)
          await clearAuthLimit(identityBucket).catch(() => {});
        return result;
      }
      if (management && url.searchParams.get('view') === 'cliniko')
        return await listPractitionerOptions(reply);
      if (management && url.searchParams.get('view') === 'cliniko-email')
        return await practitionerInvitationEmail(url.searchParams.get('id'), reply);
      if (!placementDownload && url.searchParams.get('view') === 'placement-overview')
        return reply(200, { students: await placementOverview() });
      if (
        sharedReview &&
        !placementDownload &&
        url.searchParams.get('view') === 'placement-tasks'
      ) {
        const from = url.searchParams.get('from');
        const to = url.searchParams.get('to');
        if (
          !validDate(from) ||
          !validDate(to) ||
          from > to ||
          Date.parse(to) - Date.parse(from) > 31 * day
        )
          return reply(400, { error: 'Choose a date range of up to 31 days.' });
        return reply(200, await placementTasks(from, to, await discoverySources(config)));
      }
      if (management && url.searchParams.get('view') !== 'hours')
        return reply(200, {
          accounts: await practitionerAccounts(),
          ownAccountId: reviewer?.id ?? null,
        });
    }

    if (
      post &&
      path !== '/api/practitioner/supervision' &&
      path !== '/api/practitioner/discovery-calls'
    )
      return reply(405, { error: 'Method not allowed.' });
    const account = reviewing
      ? await studentAccount(url.searchParams.get('id') || '')
      : await practitionerSession(token, local);
    if (!account)
      return reply(reviewing ? 404 : 401, {
        error: reviewing ? 'Student account not found.' : 'Sign in to continue.',
      });
    if (path === '/api/practitioner/discovery-calls')
      return await discoveryCallRoute({
        account,
        authorise: async connection =>
          (await practitionerSession(token, local, connection))?.role === 'practitioner',
        config,
        input: post && account.role === 'practitioner' ? await readInput(req) : undefined,
        post,
        reply,
        url,
      });
    const supervisionPage = path === '/api/practitioner/supervision';
    if (supervisionPage && account.role !== 'practitioner')
      return reply(403, { error: 'This page is available to regular practitioners.' });
    if (supervisionPage)
      return await supervision({
        id: account.id,
        input: post ? await readInput(req) : undefined,
        reply,
        res,
        url,
      });
    const page = url.searchParams.get('page') || '1';
    if (!/^[1-9]\d{0,3}$/.test(page)) return reply(400, { error: 'Invalid page.' });
    if (path.endsWith('/appointments')) {
      const { hasNext, rows } = await appointments(account.id, page, new Date().toISOString());
      const sources = await discoverySources(config);
      const upcoming = rows.filter(
        row =>
          !row.archived_at &&
          !row.cancelled_at &&
          (account.role === 'practitioner' || !isDiscoveryAppointment(row, sources)) &&
          Date.parse(row.starts_at) >= Date.now() &&
          clinikoId.test(recordId(row)),
      );
      const businessIds = [...new Set(upcoming.map(row => linkId(row.business)).filter(Boolean))];
      const businesses = new Map();
      await Promise.allSettled(
        businessIds.map(async id => {
          const business = await fromCliniko('businesses/' + id);
          if (recordId(business) === id && typeof business.business_name === 'string') {
            businesses.set(id, business.business_name.trim());
          }
        }),
      );
      return reply(200, {
        hasNext,
        rows: upcoming.map(row => ({
          business: businesses.get(linkId(row.business)) || null,
          discovery: isDiscoveryAppointment(row, sources),
          ends: row.ends_at,
          id: recordId(row),
          patient: row.patient_name,
          starts: row.starts_at,
        })),
      });
    }
    if (!reviewing && account.role !== 'student')
      return reply(403, { error: 'Placement hours are available to students only.' });
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');
    if (
      !validDate(from) ||
      !validDate(to) ||
      from > to ||
      Date.parse(to) - Date.parse(from) > 366 * day
    )
      return reply(400, { error: 'Choose a date range of up to one year.' });
    const [start, end] = bounds(from, to);
    const rows = (await approvedHours(account.id, start, end)).filter(row =>
      isInRange(row.starts, from, to),
    );
    const minutes = rows.reduce((total, row) => total + Number(row.minutes), 0);
    if (placementDownload || (!reviewing && url.searchParams.get('format') === 'pdf')) {
      const document = await renderReport(account.name, from, to, rows, minutes);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="placement-hours.pdf"');
      return res.writeHead(200).end(document);
    }
    if (reviewing) {
      const { hasNext, rows: candidates } = await appointments(account.id, page, start, end);
      const sources = await discoverySources(config);
      return reply(200, {
        candidates: candidates
          .filter(row => !isDiscoveryAppointment(row, sources))
          .map(row => eligible(row, account.id, account.placementStart))
          .filter(
            row =>
              row &&
              isInRange(row.starts, from, to) &&
              !rows.some(approved => approved.appointment === row.id),
          ),
        hasNext,
        minutes,
        rows,
      });
    }
    return reply(200, { minutes, rows, totalMinutes: await totalApprovedMinutes(account.id) });
  } catch (error) {
    if (path === '/api/practitioner/supervision' && error.code === 'ER_DUP_ENTRY')
      return reply(409, {
        error: 'This schedule overlaps an appointment already recorded for this supervisor.',
      });
    if (error.code === 'ER_DUP_ENTRY')
      return reply(409, { error: 'This email is already assigned to an account.' });
    return reply(503, {
      error: 'Could not complete the practitioner request. Try again or contact the practice.',
    });
  }
};
