import { accountLifetime, accountToken, setAccountCookie } from './account-cookie.mjs';
import { isAdminSession } from './admin-session.mjs';
import { availableTimes, linkId, londonDay } from './appointment-availability.mjs';
import { clinikoGet, clinikoRequest, publicBookingUrl } from './cliniko.mjs';
import {
  authenticate,
  closeChangeRequest,
  createSession,
  patientChangeRequests,
  requestChange,
  sessionPatient,
  sessionPractitioner,
} from './patient-accounts.mjs';
import { createHmac, timingSafeEqual } from 'node:crypto';
const duration = 900;
const patientPattern = /^[1-9]\d{0,19}$/;
let authWindow = 0;
let authCount = 0;

const secret = () => {
  const value = process.env.PATIENT_PORTAL_SECRET || '';
  return /^[a-f0-9]{64}$/i.test(value) ? Buffer.from(value, 'hex') : null;
};

export const patientAccountsConfigured = () => Boolean(secret());

export const issueAccessCode = patientId => {
  const key = secret();
  if (!key || !patientPattern.test(patientId))
    throw new Error('A portal secret and verified Cliniko patient ID are required.');
  const claims = `${patientId}.${Math.floor(Date.now() / 1000) + duration}`;
  return `${claims}.${createHmac('sha256', key).update(claims).digest('hex')}`;
};

const verify = code => {
  const key = secret();
  const match = /^(\d{1,20})\.(\d{10})\.([a-f0-9]{64})$/.exec(code || '');
  if (!key || !match || !patientPattern.test(match[1]) || Number(match[2]) <= Date.now() / 1000)
    return null;
  const expected = createHmac('sha256', key).update(`${match[1]}.${match[2]}`).digest();
  return timingSafeEqual(expected, Buffer.from(match[3], 'hex')) ? match[1] : null;
};

const upcoming = async patientId => {
  const appointments = [];
  const query = new URLSearchParams({ per_page: '100', sort: 'starts_at' });
  query.append('q[]', `patient_id:=${patientId}`);
  query.append('q[]', `starts_at:>=${new Date().toISOString()}`);
  for (let page = 1; ; page++) {
    query.set('page', String(page));
    const response = await clinikoGet('individual_appointments', query);
    if (!response.ok) throw new Error('Cliniko lookup failed');
    const { individual_appointments: rows, links } = await response.json();
    for (const row of rows) {
      if (row.patient?.links?.self?.split('/').at(-1) !== patientId)
        throw new Error('Appointment ownership could not be verified');
      if (!row.cancelled_at && !row.archived_at && !row.deleted_at)
        appointments.push({ end: row.ends_at, id: String(row.id), start: row.starts_at });
    }
    if (!links?.next) return appointments;
  }
};

const reschedulesInProgress = new Set();

const reschedule = async (input, token, reply) => {
  const patient = await sessionPatient(token);
  if (!patient) return reply(401, { error: 'Sign in to reschedule an appointment.' });
  const { action, appointmentId, day, originalStart, start } = input;
  if (
    !['availability', 'confirm'].includes(action) ||
    typeof appointmentId !== 'string' ||
    !patientPattern.test(appointmentId) ||
    typeof day !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day ||
    day < londonDay.format()
  ) {
    return reply(400, { error: 'Choose a valid date from today onwards.' });
  }
  if (action === 'confirm' && (typeof start !== 'string' || typeof originalStart !== 'string')) {
    return reply(400, { error: 'Choose an available time.' });
  }

  const path = `individual_appointments/${appointmentId}`;
  const current = await clinikoGet(path, '');
  if (!current.ok) {
    await current.body?.cancel();
    return reply(current.status === 404 ? 404 : 502, {
      error: 'The appointment could not be loaded.',
    });
  }
  const appointment = await current.json();
  if (String(appointment.id) !== appointmentId || linkId(appointment.patient) !== patient) {
    return reply(404, { error: 'This appointment is unavailable.' });
  }
  const practitioner = linkId(appointment.practitioner);
  const typeId = linkId(appointment.appointment_type);
  const duration = Date.parse(appointment.ends_at) - Date.parse(appointment.starts_at);
  if (
    !practitioner ||
    !typeId ||
    appointment.cancelled_at ||
    appointment.archived_at ||
    appointment.deleted_at ||
    !(Date.parse(appointment.starts_at) > Date.now()) ||
    !(duration > 0)
  ) {
    return reply(409, { error: 'This appointment cannot be moved online.' });
  }
  if (action === 'confirm' && Date.parse(appointment.starts_at) === Date.parse(start)) {
    return reply(200, {
      appointment: { end: appointment.ends_at, id: appointmentId, start: appointment.starts_at },
    });
  }
  if (action === 'confirm' && Date.parse(appointment.starts_at) !== Date.parse(originalStart)) {
    return reply(409, {
      error: 'Your appointment time has changed. Refresh the page to check your booking.',
    });
  }

  const typeResult = await clinikoGet(`appointment_types/${typeId}`, '');
  if (!typeResult.ok) {
    await typeResult.body?.cancel();
    return reply(502, {
      error: 'Could not verify the appointment type. Contact the practice for help.',
    });
  }
  const type = await typeResult.json();
  if (type.duration_in_minutes * 60_000 !== duration) {
    return reply(409, { error: 'Please ask the practice to move this appointment.' });
  }

  if (action === 'availability') {
    return reply(200, { slots: await availableTimes(appointment, practitioner, day) });
  }
  if (reschedulesInProgress.has(practitioner)) {
    return reply(409, {
      error: 'Another appointment is being updated. Please check available times again.',
    });
  }
  reschedulesInProgress.add(practitioner);
  try {
    const fresh = await clinikoGet(path, '');
    if (!fresh.ok) {
      await fresh.body?.cancel();
      return reply(502, { error: 'Could not recheck the appointment. Please try again.' });
    }
    const latest = await fresh.json();
    if (
      latest.updated_at !== appointment.updated_at ||
      latest.starts_at !== appointment.starts_at ||
      latest.cancelled_at ||
      latest.archived_at ||
      latest.deleted_at ||
      linkId(latest.patient) !== patient
    ) {
      return reply(409, {
        error: 'Your appointment has changed. Refresh the page to check your booking.',
      });
    }
    const slots = await availableTimes(appointment, practitioner, day);
    if (!slots.includes(start))
      return reply(409, { error: 'That time is no longer available. Check for another time.' });
    const end = new Date(Date.parse(start) + duration).toISOString();
    const updated = await clinikoRequest(path, {
      body: { ends_at: end, starts_at: start },
      method: 'PATCH',
    });
    if (!updated.ok) {
      await updated.body?.cancel();
      return reply(502, {
        error:
          'Cliniko didn’t confirm the change. Refresh the page to check your appointment before retrying.',
      });
    }
    const saved = await updated.json();
    if (
      String(saved.id) !== appointmentId ||
      Date.parse(saved.starts_at) !== Date.parse(start) ||
      Date.parse(saved.ends_at) !== Date.parse(end)
    ) {
      return reply(502, {
        error: 'Refresh the page to check whether your appointment time changed.',
      });
    }
    await closeChangeRequest(appointmentId, appointment.starts_at);
    return reply(200, {
      appointment: { end: saved.ends_at, id: appointmentId, start: saved.starts_at },
    });
  } finally {
    reschedulesInProgress.delete(practitioner);
  }
};

export const patientAccess = async (req, res, next) => {
  const path = req.url?.split('?')[0];
  if (
    ![
      '/api/patient/appointments',
      '/api/patient/change-request',
      '/api/patient/reschedule',
      '/api/patient/session',
    ].includes(path)
  )
    return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  if (!secret())
    return reply(503, {
      error: 'Online appointment access is unavailable. Please contact the practice.',
    });

  const token = accountToken(req);

  if (req.method === 'POST') {
    const origin = process.env.PATIENT_PORTAL_ORIGIN;
    if (!origin || req.headers.origin !== origin)
      return reply(403, { error: 'Sign in from the practice website.' });
    let input;
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 2048) return reply(413, { error: 'Request is too large.' });
      }
      input = JSON.parse(body);
      if (!input || typeof input !== 'object') return reply(400, { error: 'Invalid request.' });
    } catch {
      return reply(400, { error: 'Invalid request.' });
    }
    const secure = origin.startsWith('https://') ? '; Secure' : '';
    if (!secure && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))
      return reply(503, { error: 'Appointment access requires HTTPS.' });
    try {
      if (path.endsWith('/reschedule')) return await reschedule(input, token, reply);
      if (path.endsWith('/change-request')) {
        const patient = await sessionPatient(token);
        if (!patient) return reply(401, { error: 'Sign in to request a change.' });
        const appointment = (await upcoming(patient)).find(row => row.id === input.appointmentId);
        if (!appointment) return reply(404, { error: 'This appointment is unavailable.' });
        await requestChange(patient, appointment);
        return reply(200, { ok: true });
      }
      if (!path.endsWith('/session')) return reply(405, { error: 'Method not allowed.' });
      if (input.action !== 'register') return reply(400, { error: 'Invalid session action.' });
      if (isAdminSession(token) || await sessionPatient(token) || await sessionPractitioner(token))
        return reply(409, { error: 'Sign out before creating a patient account.' });
      const now = Date.now();
      if (now - authWindow >= 60_000) {
        authWindow = now;
        authCount = 0;
      }
      if (++authCount > 20)
        return reply(429, { error: 'Too many registration attempts. Try again in a minute.' });
      const patient = await authenticate(
        input,
        typeof input.code === 'string' ? verify(input.code) : null,
        true,
      );
      if (!patient)
        return reply(401, {
          error:
            'Could not register. Check your invite and account details or contact the practice.',
        });
      const nextToken = await createSession(patient, accountLifetime);
      if (!nextToken) return reply(401, { error: 'Could not register. Check your invite and account details or contact the practice.' });
      setAccountCookie(res, nextToken, origin);
      return reply(200, { ok: true });
    } catch {
      return reply(502, {
        error: 'The request could not be completed. Try again or contact the practice.',
      });
    }
  }

  if (!path.endsWith('/appointments') || req.method !== 'GET')
    return reply(405, { error: 'Method not allowed.' });
  try {
    const patientId = await sessionPatient(token);
    if (!patientId) return reply(401, { error: 'Sign in to see your appointments.' });
    const booking = publicBookingUrl();
    const types = process.env.CLINIKO_FOLLOWUP_TYPE_IDS?.trim();
    let followupUrl = null;
    if (booking && /^[1-9]\d{0,19}(,[1-9]\d{0,19})*$/.test(types || '')) {
      const url = new URL(booking);
      url.searchParams.set('appointment_type_id', types);
      url.searchParams.delete('embedded');
      followupUrl = url.href;
    }
    const appointments = await upcoming(patientId);
    const requests = new Map(
      (await patientChangeRequests(patientId)).map(row => [row.appointment, row.starts]),
    );
    return reply(200, {
      appointments: appointments.map(row => ({
        ...row,
        changeRequested: requests.get(row.id) === row.start,
      })),
      followupUrl,
    });
  } catch {
    return reply(502, { error: 'Appointments could not be loaded. Please contact the practice.' });
  }
};
