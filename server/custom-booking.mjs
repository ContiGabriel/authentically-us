import { accountToken } from './account-cookie.mjs';
import { bookingTimes, londonDay } from './appointment-availability.mjs';
import { clinikoRequest } from './cliniko.mjs';
import {
  claimBooking,
  clearUnstartedBooking,
  finishBooking,
  sessionPatient,
} from './patient-accounts.mjs';
import { createHash } from 'node:crypto';

const idPattern = /^[1-9]\d{0,19}$/;
const activePractitioners = new Set();
const requestsByAddress = new Map();
let windowEnd = 0;
let attempts = 0;

const ids = value => [
  ...new Set(
    (value || '')
      .split(',')
      .map(id => id.trim())
      .filter(id => idPattern.test(id)),
  ),
];

const cliniko = async (path, options) => {
  const response = await clinikoRequest(path, options);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Cliniko request failed');
  }
  return response.json();
};

const canBookDirectly = type =>
  type.show_in_online_bookings === true &&
  !type.archived_at &&
  type.max_attendees <= 1 &&
  !type.online_payments_enabled &&
  !['deposit_required', 'full_payment_required', 'payment_required'].includes(
    type.online_payments_mode,
  );

const patientDetails = ({ email, firstName, lastName, privacy }) => {
  if (![firstName, lastName, email].every(value => typeof value === 'string') || privacy !== true)
    return null;
  const details = {
    email: email.trim(),
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    receives_confirmation_emails: true,
  };
  return details.first_name &&
    details.first_name.length <= 50 &&
    details.last_name &&
    details.last_name.length <= 255 &&
    details.email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)
    ? details
    : null;
};

const allowSubmission = req => {
  const now = Date.now();
  if (now >= windowEnd) {
    windowEnd = now + 10 * 60_000;
    attempts = 0;
    requestsByAddress.clear();
  }
  const address = req.socket.remoteAddress;
  const count = requestsByAddress.get(address) || 0;
  if (attempts >= 120 || count >= 20) return false;
  attempts++;
  requestsByAddress.set(address, count + 1);
  return true;
};

export const optionsFor = mode => ({
  businesses: ids(process.env.CLINIKO_CUSTOM_BUSINESS_IDS),
  practitioners: ids(process.env.CLINIKO_CUSTOM_PRACTITIONER_IDS),
  types: ids(
    mode === 'followup'
      ? process.env.CLINIKO_FOLLOWUP_TYPE_IDS
      : process.env.CLINIKO_INITIAL_TYPE_ID,
  ),
});

export const customBooking = async (req, res, next) => {
  const path = req.url?.split('?')[0];
  if (!['/api/booking/confirm', '/api/booking/options', '/api/booking/times'].includes(path))
    return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  const confirming = path.endsWith('/confirm');
  if (req.method !== (confirming ? 'POST' : 'GET'))
    return reply(405, { error: 'Method not allowed.' });
  const origin = process.env.PATIENT_PORTAL_ORIGIN;
  if (confirming && (!origin || req.headers.origin !== origin))
    return reply(403, { error: 'Book from the practice website.' });

  try {
    const params = new URL(req.url, 'http://localhost').searchParams;
    let input = Object.fromEntries(params);
    if (confirming) {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 4096) return reply(413, { error: 'Request is too large.' });
      }
      try {
        input = JSON.parse(raw);
      } catch {
        return reply(400, { error: 'Invalid booking details.' });
      }
    }

    const mode = input?.mode;
    if (!['followup', 'initial'].includes(mode))
      return reply(400, { error: 'Choose a booking type.' });
    const patient = await sessionPatient(accountToken(req));
    if (mode === 'followup' && !patient)
      return reply(401, { error: 'Sign in to book a follow-up.' });
    const { businesses, practitioners, types } = optionsFor(mode);
    if (
      process.env.CLINIKO_CUSTOM_BOOKING !== 'true' ||
      !origin ||
      !types.length ||
      !businesses.length ||
      !practitioners.length
    ) {
      return reply(503, { error: 'Please use Cliniko online booking to choose a time.' });
    }
    if (path.endsWith('/options')) {
      const list = (resource, values) =>
        Promise.all(values.map(id => cliniko(resource + '/' + id)));
      const [services, locations, people] = await Promise.all([
        list('appointment_types', types),
        list('businesses', businesses),
        list('practitioners', practitioners),
      ]);
      return reply(200, {
        locations: locations
          .filter(item => !item.archived_at && item.show_in_online_bookings !== false)
          .map(({ business_name, id }) => ({ id: String(id), name: business_name })),
        practitioners: people
          .filter(item => item.active !== false && item.show_in_online_bookings !== false)
          .map(({ display_name, first_name, id, last_name }) => ({
            id: String(id),
            name: display_name || [first_name, last_name].filter(Boolean).join(' '),
          })),
        services: services.filter(canBookDirectly).map(({ duration_in_minutes, id, name }) => ({
          duration: duration_in_minutes,
          id: String(id),
          name,
        })),
        today: londonDay.format(),
      });
    }

    const { day, location, practitioner, requestId, service, start } = input;
    if (
      !types.includes(service) ||
      !businesses.includes(location) ||
      !practitioners.includes(practitioner) ||
      typeof day !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day ||
      day < londonDay.format()
    ) {
      return reply(400, { error: 'Choose a service, practitioner, location and valid date.' });
    }

    const type = await cliniko('appointment_types/' + service);
    if (!canBookDirectly(type))
      return reply(409, { error: 'Use Cliniko online booking for this service.' });
    const getTimes = () => bookingTimes(location, practitioner, service, day);
    if (!confirming) return reply(200, { slots: await getTimes() });

    const details = patient ? null : patientDetails(input);
    if (
      (!patient && !details) ||
      typeof start !== 'string' ||
      !Number.isFinite(Date.parse(start)) ||
      typeof requestId !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(requestId)
    ) {
      return reply(400, { error: 'Choose a time and complete your booking details.' });
    }
    if (!allowSubmission(req))
      return reply(429, { error: 'Too many booking attempts. Try again in a few minutes.' });
    if (activePractitioners.has(practitioner))
      return reply(409, {
        error: 'Another booking is being processed. Please try again in a moment.',
      });
    activePractitioners.add(practitioner);
    try {
      const fingerprint = createHash('sha256')
        .update(
          JSON.stringify([
            requestId,
            mode,
            service,
            location,
            practitioner,
            day,
            start,
            patient,
            details,
          ]),
        )
        .digest('hex');
      const claim = await claimBooking(requestId, fingerprint);
      if (!claim.acquired) {
        if (claim.fingerprint === fingerprint && claim.appointment)
          return reply(200, { start: claim.starts });
        return reply(409, {
          error: 'This booking could not be confirmed. Contact the practice before booking again.',
        });
      }
      let attemptedWrite = false;
      try {
        const slots = await getTimes();
        if (!slots.includes(start))
          return reply(409, { error: 'That time is no longer available. Check for another time.' });
        attemptedWrite = true;
        const patientId =
          patient || String((await cliniko('patients', { body: details, method: 'POST' })).id);
        if (!idPattern.test(patientId)) throw new Error('Missing patient ID');
        const appointment = await cliniko('individual_appointments', {
          body: {
            appointment_type_id: service,
            business_id: location,
            patient_id: patientId,
            practitioner_id: practitioner,
            starts_at: start,
          },
          method: 'POST',
        });
        if (
          !idPattern.test(String(appointment.id)) ||
          Date.parse(appointment.starts_at) !== Date.parse(start)
        )
          throw new Error('Missing booking confirmation');
        await finishBooking(requestId, String(appointment.id), appointment.starts_at);
        return reply(201, { start: appointment.starts_at });
      } finally {
        if (!attemptedWrite) await clearUnstartedBooking(requestId);
      }
    } finally {
      activePractitioners.delete(practitioner);
    }
  } catch {
    return reply(502, {
      error: confirming
        ? 'We couldn’t confirm your booking. Contact the practice to check before booking again.'
        : 'We couldn’t load live availability. Please try again or use Cliniko online booking.',
    });
  }
};
