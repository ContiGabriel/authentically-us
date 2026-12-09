import { accountToken } from './account-cookie.mjs';
import { availableTimes, londonDay } from './appointment-availability.mjs';
import { clinikoGet, clinikoRequest } from './cliniko.mjs';
import { sessionPractitioner } from './patient-accounts.mjs';

const owner = row => row.practitioner?.links?.self?.split('/').at(-1);

export const practitionerAccess = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/practitioner') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  const origin = process.env.PATIENT_PORTAL_ORIGIN || '';
  const secure = origin.startsWith('https://') ? '; Secure' : '';
  if (!secure && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
    return reply(503, { error: 'Practitioner access has not been configured.' });
  const token = accountToken(req);

  try {
    if (req.method === 'GET') {
      const id = await sessionPractitioner(token);
      if (!id) return reply(401, { error: 'Sign in to see your appointments.' });
      const url = new URL(req.url, origin);
      const patient = url.searchParams.get('patient');
      if (patient && !/^[1-9]\d{0,19}$/.test(patient))
        return reply(400, { error: 'Enter a valid patient ID.' });
      const query = new URLSearchParams({
        per_page: '50',
        sort: patient ? 'starts_at:desc' : 'starts_at',
      });
      query.append('q[]', `practitioner_id:=${id}`);
      if (patient) query.append('q[]', `patient_id:=${patient}`);
      else query.append('q[]', `starts_at:>=${new Date().toISOString()}`);
      const page = url.searchParams.get('page') || '1';
      if (!/^[1-9]\d{0,4}$/.test(page)) return reply(400, { error: 'Invalid page.' });
      query.set('page', page);
      const result = await clinikoGet('individual_appointments', query);
      if (!result.ok) throw new Error();
      const { individual_appointments: rows, links } = await result.json();
      if (
        rows.some(
          row =>
            owner(row) !== id ||
            (patient && row.patient?.links?.self?.split('/').at(-1) !== patient),
        )
      )
        throw new Error();
      return reply(200, {
        appointments: rows.map(row => ({
          cancelled: !!row.cancelled_at,
          end: row.ends_at,
          id: String(row.id),
          patient: row.patient_name,
          patientId: row.patient?.links?.self?.split('/').at(-1),
          start: row.starts_at,
        })),
        hasNext: !!links?.next,
      });
    }
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (req.headers.origin !== origin)
      return reply(403, { error: 'Open the practitioner page on this site.' });
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 2048) return reply(413, { error: 'Request too large.' });
    }
    let input;
    try {
      input = JSON.parse(raw);
    } catch {
      return reply(400, { error: 'Invalid request.' });
    }
    const id = await sessionPractitioner(token);
    if (!id) return reply(401, { error: 'Practitioner sign-in required.' });
    if (
      !['availability', 'cancel', 'reschedule'].includes(input?.action) ||
      typeof input.id !== 'string' ||
      !/^[1-9]\d{0,19}$/.test(input.id)
    )
      return reply(400, { error: 'Invalid appointment action.' });
    const path = `individual_appointments/${input.id}`;
    const current = await clinikoGet(path, '');
    if (!current.ok) {
      await current.body?.cancel();
      return reply(404, { error: 'Appointment not found.' });
    }
    const appointment = await current.json();
    if (owner(appointment) !== id || String(appointment.id) !== input.id)
      return reply(404, { error: 'Appointment not found.' });
    if (
      appointment.cancelled_at ||
      appointment.archived_at ||
      appointment.deleted_at ||
      Date.parse(appointment.starts_at) <= Date.now()
    ) {
      return reply(409, { error: 'This appointment can no longer be changed here.' });
    }
    if (input.action !== 'cancel') {
      const day = input.day;
      if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day < londonDay.format())
        return reply(400, { error: 'Choose a future date.' });
      const slots = await availableTimes(appointment, id, day);
      if (input.action === 'availability') return reply(200, { slots });
      if (!slots.includes(input.start))
        return reply(409, { error: 'That time is no longer available.' });
      const duration = Date.parse(appointment.ends_at) - Date.parse(appointment.starts_at);
      if (!Number.isFinite(duration) || duration <= 0)
        return reply(409, { error: 'The existing appointment duration could not be verified.' });
      const updated = await clinikoRequest(path, {
        body: {
          ends_at: new Date(Date.parse(input.start) + duration).toISOString(),
          starts_at: input.start,
        },
        method: 'PATCH',
      });
      await updated.body?.cancel();
      if (!updated.ok)
        return reply(502, {
          error: 'Cliniko did not confirm the change. Check the appointment before retrying.',
        });
      return reply(200, { ok: true });
    }
    const cancelled = await clinikoRequest(path + '/cancel', {
      body: { apply_to_repeats: false, cancellation_reason: 50 },
      method: 'PATCH',
    });
    await cancelled.body?.cancel();
    if (!cancelled.ok)
      return reply(502, {
        error:
          'Cliniko did not confirm the cancellation. Check the appointment before trying again.',
      });
    return reply(200, { ok: true });
  } catch {
    return reply(502, { error: 'The practitioner request could not be completed.' });
  }
};
