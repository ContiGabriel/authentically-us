import { accountToken, setAccountCookie } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { linkId, londonDay } from './appointment-availability.mjs';
import { isDirectLocalRequest, limitAuthentication } from './auth-guards.mjs';
import { clinikoGet, practitionerFullName } from './cliniko.mjs';
import {
  approveHours,
  approvedHours,
  clinikoId,
  deletePractitionerAccount,
  enrollPractitioner,
  invitePractitioner,
  placementOverview,
  practitionerAccounts,
  practitionerEnrollment,
  practitionerSession,
  removeHours,
  renewPractitionerSession,
  setPractitionerDisabled,
  studentAccount,
  totalApprovedMinutes,
  validDate,
} from './practitioner-store.mjs';
import { supervision } from './practitioner-supervision.mjs';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

const day = 86_400_000;
const displayDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'Europe/London',
});

const fromCliniko = async (path, params) => {
  const response = await clinikoGet(path, params);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Cliniko request failed.');
  }
  return response.json();
};

const practitionerName = row =>
  String(row.display_name || [row.first_name, row.last_name].filter(Boolean).join(' ')).slice(
    0,
    220,
  );
const recordId = row =>
  linkId(row) || (typeof row.id === 'string' || Number.isSafeInteger(row.id) ? String(row.id) : '');

const appointments = async (id, page, start, end) => {
  const params = new URLSearchParams({
    page,
    per_page: '50',
    sort: end ? 'starts_at:desc' : 'starts_at',
  });
  params.append('q[]', 'practitioner_id:=' + id);
  params.append('q[]', 'starts_at:>=' + start);
  if (end) params.append('q[]', 'starts_at:<' + end);
  const data = await fromCliniko('individual_appointments', params);
  return {
    hasNext: Boolean(data.links?.next),
    rows: data.individual_appointments.filter(row => linkId(row.practitioner) === id),
  };
};

const bounds = (from, to) => [
  new Date(Date.parse(from) - day).toISOString(),
  new Date(Date.parse(to) + 2 * day).toISOString(),
];
const isInRange = (starts, from, to) => {
  const date = londonDay.format(new Date(starts));
  return date >= from && date <= to;
};
const eligible = (row, id, placementStart) => {
  const start = Date.parse(row.starts_at);
  const end = Date.parse(row.ends_at);
  const minutes = Math.floor((end - start) / 60_000);
  const appointment = recordId(row);
  if (
    linkId(row.practitioner) !== id ||
    !clinikoId.test(appointment) ||
    row.archived_at ||
    row.cancelled_at ||
    row.did_not_arrive ||
    !(end <= Date.now()) ||
    !(minutes > 0 && minutes <= 1440) ||
    londonDay.format(new Date(start)) < placementStart
  )
    return null;
  return {
    activity: 'Client contact',
    id: appointment,
    minutes,
    starts: new Date(start).toISOString(),
  };
};

const readInput = async req => {
  let raw = '';
  for await (const part of req) {
    raw += part;
    if (raw.length > 4096) return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const renderReport = (name, from, to, rows, minutes) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ info: { Title: 'Placement hours' }, margin: 48, size: 'A4' });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fillColor('#0b3537').fontSize(23).text('Placement hours');
    doc
      .moveDown(0.6)
      .fillColor('#222222')
      .fontSize(12)
      .text(name)
      .text(from + ' to ' + to);
    doc
      .moveDown()
      .fontSize(14)
      .text(Math.floor(minutes / 60) + ' hours ' + (minutes % 60) + ' minutes approved');
    doc.moveDown().fontSize(11);
    if (!rows.length) doc.text('No approved entries for this period.');
    for (const row of rows) {
      doc.text(
        displayDate.format(new Date(row.starts)) +
          '  |  ' +
          row.activity +
          '  |  ' +
          row.minutes +
          ' min total' +
          (row.adminMinutes
            ? ` (${row.contactMinutes} min client contact + ${row.adminMinutes} min admin)`
            : ''),
      );
      doc.moveDown(0.3);
    }
    doc.end();
  });

export const practitionerAccess = async (req, res, next) => {
  const path = req.url?.split('?')[0];
  if (
    ![
      '/api/practitioner/session',
      '/api/practitioner/appointments',
      '/api/practitioner/hours',
      '/api/placement-review',
      '/api/practitioner/work-hours',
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
    if (path === '/api/practitioner/session') {
      if (!post) return reply(200, { account: (await practitionerSession(token, local)) ?? null });
      const input = await readInput(req);
      if (input?.action === 'renew') {
        if (!(await renewPractitionerSession(token, local)))
          return reply(401, { error: 'Sign in to continue.' });
        setAccountCookie(res, token, origin, true, local);
        return reply(200, { ok: true });
      }
      if (!['enrollment', 'enroll'].includes(input?.action))
        return reply(400, { error: 'Invalid sign-in request.' });
      const { retryAfter } = await limitAuthentication(
        req,
        'practitioner-' + input.action,
        String(input.token ?? ''),
      );
      if (retryAfter) {
        res.setHeader('Retry-After', retryAfter);
        return reply(429, { error: 'Too many attempts. Please wait and try again.' });
      }
      if (input.action === 'enrollment') {
        const data = await practitionerEnrollment(input.token);
        if (!data)
          return reply(400, {
            error:
              'This invitation has expired, been replaced, or already been used. Ask an admin for a new link.',
          });
        const issuer = 'Authentically Us Practitioner';
        const label = encodeURIComponent(issuer + ':' + data.email);
        const params = new URLSearchParams({ issuer, secret: data.setupKey });
        const qrCode = await QRCode.toDataURL('otpauth://totp/' + label + '?' + params, {
          width: 240,
        });
        return reply(200, { ...data, qrCode });
      }
      if (
        typeof input.password !== 'string' ||
        input.password.length < 16 ||
        input.password.length > 128
      )
        return reply(400, { error: 'Enter a password between 16 and 128 characters.' });
      const result = await enrollPractitioner(input);
      if (result === 'invalid-invitation')
        return reply(400, {
          error:
            'This invitation has expired, been replaced, or already been used. Ask an admin for a new link.',
        });
      if (result === 'invalid-code')
        return reply(400, {
          error:
            'Use the current six-digit code from the new practitioner entry in your authenticator app.',
        });
      return reply(200, { ok: true });
    }

    const management = path === '/api/admin/practitioners';
    const sharedReview = path === '/api/placement-review';
    const reviewing = sharedReview || management;
    const admin = reviewing && isAdminSession(accountToken(req));
    if (reviewing) {
      if (!admin) {
        if (management) return reply(401, { error: 'Admin sign-in required.' });
        const reviewer = await practitionerSession(token, local);
        if (!reviewer) return reply(401, { error: 'Sign in to continue.' });
        if (reviewer.role !== 'practitioner')
          return reply(403, {
            error: 'Only regular practitioners and admins can approve placement hours.',
          });
      }
      if (post) {
        const input = await readInput(req);
        if (typeof input?.id !== 'string' || !clinikoId.test(input.id))
          return reply(400, { error: 'Choose a practitioner.' });
        if (management && input.action === 'invite') {
          const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
          const target = Number(input.targetHours);
          if (
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !['practitioner', 'student'].includes(input.role) ||
            (input.role === 'student' &&
              (!validDate(input.placementStart) ||
                !Number.isFinite(target) ||
                target < 0 ||
                target > 10000))
          ) {
            return reply(400, { error: 'Check the email, role and placement details.' });
          }
          const profile = await fromCliniko('practitioners/' + input.id);
          const name = practitionerFullName(profile) || practitionerName(profile);
          if (recordId(profile) !== input.id || profile.active === false || !name)
            return reply(400, { error: 'Choose an active Cliniko practitioner.' });
          const invite = await invitePractitioner({
            email,
            id: input.id,
            name,
            placementStart: input.role === 'student' ? input.placementStart : null,
            role: input.role,
            targetMinutes: input.role === 'student' && target ? Math.round(target * 60) : null,
          });
          if (!invite)
            return reply(409, {
              error: 'This practitioner already has an account or is suspended.',
            });
          const link = new URL('/practitioner', origin);
          link.hash = 'invite=' + invite;
          return reply(201, { invite: link.href });
        }
        if (management && (input.action === 'suspend' || input.action === 'restore')) {
          if (!(await setPractitionerDisabled(input.id, input.action === 'suspend')))
            return reply(404, { error: 'Practitioner account not found.' });
          return reply(200, { ok: true });
        }
        if (management && input.action === 'delete') {
          if (!(await deletePractitionerAccount(input.id)))
            return reply(404, { error: 'Practitioner account not found.' });
          return reply(200, { ok: true });
        }
        if (
          ['approve', 'remove-hours'].includes(input.action) &&
          typeof input.appointment === 'string' &&
          clinikoId.test(input.appointment)
        ) {
          const student = await studentAccount(input.id);
          if (!student) return reply(404, { error: 'Student account not found.' });
          if (input.action === 'remove-hours') {
            if (!admin) return reply(403, { error: 'Only admins can remove an approval.' });
            await removeHours(student.id, input.appointment);
          } else {
            const source = await fromCliniko('individual_appointments/' + input.appointment);
            const row = eligible(source, student.id, student.placementStart);
            if (!row || row.id !== input.appointment)
              return reply(409, { error: 'This appointment is no longer eligible for approval.' });
            await approveHours(student.id, row);
          }
          return reply(200, { ok: true });
        }
        return reply(400, { error: 'Invalid practitioner action.' });
      }
      if (management && url.searchParams.get('view') === 'cliniko') {
        const options = [];
        for (let page = 1; page <= 100; page++) {
          const data = await fromCliniko(
            'practitioners',
            new URLSearchParams({ page: String(page), per_page: '100' }),
          );
          options.push(
            ...data.practitioners
              .filter(row => row.active !== false)
              .map(row => ({ id: recordId(row), name: practitionerName(row) }))
              .filter(row => clinikoId.test(row.id) && row.name),
          );
          if (!data.links?.next) return reply(200, { options });
        }
        throw new Error('Practitioner list exceeds paging limit.');
      }
      if (url.searchParams.get('view') === 'placement-overview')
        return reply(200, { students: await placementOverview() });
      if (management && url.searchParams.get('view') !== 'hours')
        return reply(200, { accounts: await practitionerAccounts() });
    }

    if (post && path !== '/api/practitioner/supervision')
      return reply(405, { error: 'Method not allowed.' });
    const account = reviewing
      ? await studentAccount(url.searchParams.get('id') || '')
      : await practitionerSession(token, local);
    if (!account)
      return reply(reviewing ? 404 : 401, {
        error: reviewing ? 'Student account not found.' : 'Sign in to continue.',
      });
    const workHours = path === '/api/practitioner/work-hours';
    const supervisionPage = path === '/api/practitioner/supervision';
    if ((workHours || supervisionPage) && account.role !== 'practitioner')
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
      const upcoming = rows.filter(
        row =>
          !row.archived_at &&
          !row.cancelled_at &&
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
          ends: row.ends_at,
          id: recordId(row),
          patient: row.patient_name,
          starts: row.starts_at,
        })),
      });
    }
    if (!reviewing && !workHours && account.role !== 'student')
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
    if (workHours) {
      const entries = new Map();
      for (let currentPage = 1; currentPage <= 200; currentPage++) {
        const { hasNext, rows } = await appointments(account.id, String(currentPage), start, end);
        for (const row of rows) {
          if (row.patient_arrived !== true || row.deleted_at) continue;
          const entry = eligible(row, account.id, from);
          if (entry && isInRange(entry.starts, from, to)) entries.set(entry.id, entry);
        }
        if (!hasNext) {
          const byDate = new Map();
          for (const entry of entries.values()) {
            const date = londonDay.format(new Date(entry.starts));
            const total = byDate.get(date) ?? {
              adminMinutes: 0,
              contactMinutes: 0,
              date,
              sessions: 0,
            };
            total.sessions++;
            total.contactMinutes += entry.minutes;
            if (entry.minutes === 50) total.adminMinutes += 10;
            byDate.set(date, total);
          }
          return reply(200, { rows: [...byDate.values()] });
        }
      }
      return reply(400, { error: 'Too many appointments in this range. Choose a shorter period.' });
    }
    const rows = (await approvedHours(account.id, start, end)).filter(row =>
      isInRange(row.starts, from, to),
    );
    const minutes = rows.reduce((total, row) => total + Number(row.minutes), 0);
    if (reviewing) {
      const { hasNext, rows: candidates } = await appointments(account.id, page, start, end);
      return reply(200, {
        candidates: candidates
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
    if (url.searchParams.get('format') === 'pdf') {
      const document = await renderReport(account.name, from, to, rows, minutes);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="placement-hours.pdf"');
      return res.writeHead(200).end(document);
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
