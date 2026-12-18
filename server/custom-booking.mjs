import { bookingTimes, linkId, londonDay } from './appointment-availability.mjs';
import { clinikoRequest, withClinikoSettings } from './cliniko.mjs';
import {
  bookableType,
  discoveryEnabled,
  readClinikoSettings,
} from './discovery-booking-config.mjs';
import {
  beginBooking,
  findBooking,
  hasUncertainAppointment,
  legacyBooking,
  uncertainBookingIntervals,
  updateBooking,
  withBookingLock,
} from './discovery-booking-store.mjs';
import { createHash } from 'node:crypto';
import { isIP } from 'node:net';

const idPattern = /^[1-9]\d{0,19}$/;
const referencePattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const limits = new Map();

const cliniko = async (path, options) => {
  const response = await clinikoRequest(path, options);
  if (!response.ok) {
    await response.body?.cancel();
    throw Object.assign(new Error('Cliniko request failed'), { status: response.status });
  }
  return response.status === 204 ? null : response.json();
};

const patientDetails = ({ email, firstName, lastName, phone, privacy }) => {
  if (
    ![firstName, lastName, email, phone].every(value => typeof value === 'string') ||
    privacy !== true
  )
    return null;
  const number = phone.trim();
  const digits = number.replace(/\D/g, '');
  const details = {
    accepted_email_marketing: false,
    accepted_privacy_policy: true,
    email: email.trim(),
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    patient_phone_numbers: [{ number, phone_type: 'Other' }],
    receives_confirmation_emails: true,
    unsubscribe_sms_marketing: true,
  };
  return details.first_name &&
    details.first_name.length <= 50 &&
    details.last_name &&
    details.last_name.length <= 255 &&
    details.email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email) &&
    /^[+\d\s().-]{7,40}$/.test(number) &&
    digits.length >= 7 &&
    digits.length <= 15
    ? details
    : null;
};

const allowRequest = (req, confirming) => {
  const now = Date.now();
  const key = confirming ? 'confirm' : 'read';
  let limit = limits.get(key);
  if (!limit || now >= limit.expires) {
    limit = { addresses: new Map(), expires: now + 10 * 60_000, total: 0 };
    limits.set(key, limit);
  }
  const peer = req.socket.remoteAddress;
  const forwarded = req.headers['x-real-ip'];
  const address =
    peer === process.env.AUTH_TRUSTED_PROXY_IP && typeof forwarded === 'string' && isIP(forwarded)
      ? forwarded
      : peer;
  const count = limit.addresses.get(address) || 0;
  if (limit.total >= (confirming ? 120 : 600) || count >= (confirming ? 20 : 90)) return false;
  limit.total++;
  limit.addresses.set(address, count + 1);
  return true;
};

const validDay = day =>
  typeof day === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(day) &&
  Number.isFinite(Date.parse(day)) &&
  new Date(day).toISOString().slice(0, 10) === day;

const shiftDay = (day, days) =>
  new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);
const bookingHorizon = today => {
  const end = new Date(today);
  end.setUTCFullYear(end.getUTCFullYear() + 2);
  return end.toISOString().slice(0, 10);
};

const configuredBooking = (config, loadSettings) => {
  const { adminMinutes, business, callMinutes, practitioner, service } = config;
  const reservedMinutes = callMinutes + adminMinutes;
  const availableDiscoveryTimes = async (from, to = from) => {
    const slots = [];
    for (let start = from; start <= to; start = shiftDay(start, 7)) {
      const end = shiftDay(start, 6);
      slots.push(
        ...(await bookingTimes(business, practitioner, service, start, end < to ? end : to)),
      );
    }
    if (!slots.length) return slots;
    const reservedEnd = slot => new Date(Date.parse(slot) + reservedMinutes * 60_000).toISOString();
    const pending = await uncertainBookingIntervals(slots[0], reservedEnd(slots.at(-1)));
    return slots.filter(
      slot =>
        !pending.some(interval => interval.starts < reservedEnd(slot) && interval.ends > slot),
    );
  };

  const unavailable =
    'Discovery call booking is currently unavailable. Please contact the practice.';
  const review = id => ({
    error:
      'We could not confirm your booking. Please contact the practice before trying again. Your reference is ' +
      id +
      '.',
  });
  const retryable = 'That time is no longer available. Please choose another time.';
  const sameStart = (slots, start) => slots.some(slot => Date.parse(slot) === Date.parse(start));
  const definitiveRejection = error => [400, 401, 403, 404, 422, 429].includes(error.status);
  const validAppointment = (row, patient, start, end) =>
    idPattern.test(String(row.id)) &&
    linkId(row.patient) === patient &&
    linkId(row.business) === business &&
    linkId(row.practitioner) === practitioner &&
    linkId(row.appointment_type) === service &&
    Date.parse(row.starts_at) === Date.parse(start) &&
    Date.parse(row.ends_at) === Date.parse(end) &&
    !row.cancelled_at &&
    !row.archived_at &&
    !row.deleted_at;

  const patientReference = id => 'AU discovery ' + id;
  const appointmentReference = id => 'Website discovery call reference: ' + id;
  const isActiveDiscoveryAppointment = (row, patientIds) =>
    Boolean(row) &&
    idPattern.test(String(row.id)) &&
    patientIds.has(linkId(row.patient)) &&
    linkId(row.business) === business &&
    linkId(row.practitioner) === practitioner &&
    linkId(row.appointment_type) === service &&
    Date.parse(row.starts_at) > Date.now() &&
    !row.cancelled_at &&
    !row.archived_at &&
    !row.deleted_at;

  const existingDiscoveryAppointments = async details => {
    const email = details.email.trim().toLowerCase();
    const patientQuery = new URLSearchParams({ per_page: '100' });
    patientQuery.append('q[]', 'email:~' + email);
    const patientData = await cliniko('patients', { query: patientQuery });
    if (!Array.isArray(patientData.patients) || patientData.links?.next)
      throw new Error('Cliniko patient lookup was incomplete.');
    const patientIds = new Set(
      patientData.patients
        .filter(
          patient =>
            patient.email?.trim().toLowerCase() === email && idPattern.test(String(patient.id)),
        )
        .map(patient => String(patient.id)),
    );
    if (!patientIds.size) return { appointments: [], patientIds };

    const appointmentQuery = new URLSearchParams({ per_page: '100' });
    appointmentQuery.append('q[]', 'appointment_type_id:=' + service);
    appointmentQuery.append('q[]', 'business_id:=' + business);
    appointmentQuery.append('q[]', 'practitioner_id:=' + practitioner);
    appointmentQuery.append('q[]', 'patient_id:=' + [...patientIds].join(','));
    appointmentQuery.append('q[]', 'starts_at:>=' + new Date().toISOString());
    appointmentQuery.append('q[]', 'cancelled_at:!?');
    appointmentQuery.append('q[]', 'archived_at:!?');
    appointmentQuery.append('q[]', 'deleted_at:!?');
    const appointmentData = await cliniko('individual_appointments', {
      query: appointmentQuery,
    });
    if (!Array.isArray(appointmentData.individual_appointments) || appointmentData.links?.next)
      throw new Error('Cliniko appointment lookup was incomplete.');
    return {
      appointments: appointmentData.individual_appointments.filter(row =>
        isActiveDiscoveryAppointment(row, patientIds),
      ),
      patientIds,
    };
  };

  const cancelExistingDiscoveryAppointments = async (details, newAppointmentId) => {
    const { appointments, patientIds } = await existingDiscoveryAppointments(details);
    for (const appointment of appointments) {
      if (String(appointment.id) === newAppointmentId) continue;
      const path = 'individual_appointments/' + appointment.id;
      let current;
      try {
        current = await cliniko(path);
      } catch (error) {
        if (error.status === 404) continue;
        throw error;
      }
      if (!isActiveDiscoveryAppointment(current, patientIds)) continue;
      try {
        await cliniko(path + '/cancel', {
          body: {
            cancellation_note: 'Replaced by a new discovery call booked online.',
            cancellation_reason: 50,
          },
          method: 'PATCH',
        });
      } catch {
        // Verify the appointment state below because the cancellation may have succeeded.
      }
    }
    try {
      const remaining = await existingDiscoveryAppointments(details);
      return remaining.appointments.every(
        appointment => String(appointment.id) === newAppointmentId,
      );
    } catch {
      return false;
    }
  };

  const recoverPatient = async (id, details) => {
    const data = await cliniko('patients', {
      query: new URLSearchParams({
        per_page: '2',
        'q[]': 'old_reference_id:=' + patientReference(id),
      }),
    });
    const matches = data.patients.filter(
      row =>
        row.old_reference_id === patientReference(id) &&
        !row.archived_at &&
        row.email === details.email &&
        row.first_name === details.first_name &&
        row.last_name === details.last_name &&
        idPattern.test(String(row.id)),
    );
    return matches.length === 1 && !data.links?.next ? String(matches[0].id) : null;
  };

  const recoverAppointment = async (record, id) => {
    if (record.appointment) return cliniko('individual_appointments/' + record.appointment);
    const query = new URLSearchParams({ per_page: '50' });
    query.append('q[]', 'practitioner_id:=' + practitioner);
    query.append('q[]', 'starts_at:=' + record.starts);
    const data = await cliniko('individual_appointments', { query });
    const matches = data.individual_appointments.filter(
      row =>
        row.notes === appointmentReference(id) &&
        validAppointment(row, record.patient, record.starts, record.ends),
    );
    return matches.length === 1 && !data.links?.next ? matches[0] : null;
  };

  const confirmAppointmentRecord = async (connection, id, row, patient, start, end) => {
    if (!row || !validAppointment(row, patient, start, end)) return false;
    const appointment = String(row.id);
    await updateBooking(connection, id, 'appointment-pending', patient, appointment);
    const result = await cliniko('individual_appointments/' + appointment + '/conflicts');
    if (result.conflicts?.exist !== false) return false;
    await updateBooking(connection, id, 'confirmed', patient, appointment);
    return true;
  };

  const confirmDiscovery = async (input, details, reply) => {
    const { day, requestId } = input;
    const start = new Date(input.start).toISOString();
    const responseFor = async (appointmentId, status) => {
      const replacementNeedsAttention =
        input.replaceExisting === true &&
        !(await cancelExistingDiscoveryAppointments(details, String(appointmentId)));
      return [status, { reference: requestId, replacementNeedsAttention, start }];
    };
    const fingerprint = createHash('sha256')
      .update(JSON.stringify([requestId, business, practitioner, service, start, details]))
      .digest('hex');
    const result = await withBookingLock(async connection => {
      const active = await loadSettings(connection);
      if (active.revision !== config.revision)
        return [409, { error: 'Booking settings changed. Please reload the booking page.' }];
      const previous = await findBooking(connection, requestId);
      if (previous?.fingerprint !== undefined && previous.fingerprint !== fingerprint)
        return [409, { error: 'This booking reference has already been used.' }];
      if (previous?.state === 'confirmed') return responseFor(previous.appointment, 200);
      if (previous?.state === 'appointment-pending') {
        const appointment = await recoverAppointment(previous, requestId);
        const saved = await confirmAppointmentRecord(
          connection,
          requestId,
          appointment,
          previous.patient,
          previous.starts,
          previous.ends,
        );
        return saved ? responseFor(appointment.id, 200) : [502, review(requestId)];
      }
      if (
        previous?.state === 'appointment-rejected' ||
        previous?.state === 'reviewed' ||
        (await legacyBooking(connection, requestId))
      )
        return [502, review(requestId)];
      let patient = previous?.patient;
      if (previous?.state === 'patient-pending') {
        patient = await recoverPatient(requestId, details);
        if (!patient) return [502, review(requestId)];
        await updateBooking(connection, requestId, 'patient-created', patient);
      }
      const type = await cliniko('appointment_types/' + service);
      if (!bookableType(type, config)) return [503, { error: unavailable }];
      const end = new Date(Date.parse(start) + type.duration_in_minutes * 60_000).toISOString();
      if (previous && previous.ends !== end) return [502, review(requestId)];
      if (await hasUncertainAppointment(connection, requestId, start, end))
        return patient ? [502, review(requestId)] : [409, { error: retryable }];
      const slots = await bookingTimes(business, practitioner, service, day);
      if (!sameStart(slots, start))
        return patient ? [502, review(requestId)] : [409, { error: retryable }];
      const existing = await existingDiscoveryAppointments(details);
      if (existing.appointments.length && input.replaceExisting !== true)
        return [
          409,
          {
            code: 'existing_discovery_booking',
            error: 'An upcoming discovery call is already booked for this email address.',
          },
        ];
      if (!previous) await beginBooking(connection, requestId, fingerprint, start, end);
      if (!patient) {
        await updateBooking(connection, requestId, 'patient-pending');
        try {
          const created = await cliniko('patients', {
            body: { ...details, old_reference_id: patientReference(requestId) },
            method: 'POST',
          });
          patient = String(created.id);
          if (!idPattern.test(patient)) throw new Error('Missing patient identifier');
          await updateBooking(connection, requestId, 'patient-created', patient);
        } catch (error) {
          if (definitiveRejection(error)) {
            await updateBooking(connection, requestId, 'patient-rejected');
            return [
              422,
              {
                error:
                  'Your details could not be accepted. Please check them or contact the practice.',
              },
            ];
          }
          return [502, review(requestId)];
        }
      }
      // Another Cliniko user could have booked the slot while the patient was being created.
      if (!sameStart(await bookingTimes(business, practitioner, service, day), start)) {
        await updateBooking(connection, requestId, 'appointment-rejected', patient);
        return [502, review(requestId)];
      }
      await updateBooking(connection, requestId, 'appointment-pending', patient);
      try {
        const appointment = await cliniko('individual_appointments', {
          body: {
            appointment_type_id: service,
            business_id: business,
            ends_at: end,
            notes: appointmentReference(requestId),
            patient_id: patient,
            practitioner_id: practitioner,
            starts_at: start,
          },
          method: 'POST',
        });
        // Persist the returned ID before checking for conflicts. A failed read is uncertain,
        // so a subsequent check must never send another appointment create request.
        if (!idPattern.test(String(appointment.id))) return [502, review(requestId)];
        await updateBooking(
          connection,
          requestId,
          'appointment-pending',
          patient,
          String(appointment.id),
        );
        if (
          !(await confirmAppointmentRecord(connection, requestId, appointment, patient, start, end))
        )
          return [502, review(requestId)];
        return responseFor(String(appointment.id), 201);
      } catch (error) {
        if (definitiveRejection(error) && !(await findBooking(connection, requestId))?.appointment)
          await updateBooking(connection, requestId, 'appointment-rejected', patient);
        return [502, review(requestId)];
      }
    });
    return result
      ? reply(...result)
      : reply(409, { error: 'Another booking is being processed. Please try again shortly.' });
  };

  return async (req, res) => {
    const path = req.url?.split('?')[0];
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
    const confirming = path.endsWith('/confirm');
    if (req.method !== (confirming ? 'POST' : 'GET'))
      return reply(405, { error: 'Method not allowed.' });
    const origin = process.env.PATIENT_PORTAL_ORIGIN;
    if (
      confirming &&
      (req.headers.origin !== origin ||
        !origin ||
        req.headers['content-type']?.split(';')[0] !== 'application/json')
    )
      return reply(403, { error: 'Book from the practice website.' });
    if (!discoveryEnabled(config) || !origin) return reply(503, { error: unavailable });
    if (!allowRequest(req, confirming)) {
      res.setHeader('Retry-After', '600');
      return reply(429, { error: 'Too many booking requests. Please try again in a few minutes.' });
    }
    let requestId;
    try {
      const params = new URL(req.url, 'http://localhost').searchParams;
      let input = Object.fromEntries(params);
      if (confirming) {
        const chunks = [];
        let bytes = 0;
        for await (const chunk of req.iterator({ destroyOnReturn: false })) {
          bytes += chunk.length;
          if (bytes > 4096) return reply(413, { error: 'Request is too large.' });
          chunks.push(chunk);
        }
        try {
          input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        } catch {
          return reply(400, { error: 'Invalid booking details.' });
        }
      }
      if (input?.mode !== 'initial') return reply(400, { error: 'Choose a booking type.' });
      if (path.endsWith('/options')) {
        const [type, person, location] = await Promise.all([
          cliniko('appointment_types/' + service),
          cliniko('practitioners/' + practitioner),
          cliniko('businesses/' + business),
        ]);
        if (
          !bookableType(type, config) ||
          person.active !== true ||
          person.show_in_online_bookings !== true ||
          location.archived_at ||
          location.show_in_online_bookings !== true
        )
          return reply(503, { error: unavailable });
        return reply(200, {
          lastDay: bookingHorizon(londonDay.format()),
          locations: [{ id: business, name: location.business_name }],
          practitioners: [{ id: practitioner, name: person.display_name || 'Discovery' }],
          services: [{ duration: callMinutes, id: service, name: type.name }],
          today: londonDay.format(),
        });
      }
      if (path.endsWith('/dates')) {
        const first = input.month + '-01';
        if (!validDay(first)) return reply(400, { error: 'Choose a valid month.' });
        const today = londonDay.format();
        const lastDay = bookingHorizon(today);
        const next = new Date(first);
        next.setUTCMonth(next.getUTCMonth() + 1);
        const last = shiftDay(next.toISOString().slice(0, 10), -1);
        const from = first < today ? today : first;
        const to = last > lastDay ? lastDay : last;
        if (from > to) return reply(200, { dates: [] });
        const type = await cliniko('appointment_types/' + service);
        if (!bookableType(type, config)) return reply(503, { error: unavailable });
        const slots = await availableDiscoveryTimes(from, to);
        return reply(200, {
          dates: [...new Set(slots.map(slot => londonDay.format(new Date(slot))))],
        });
      }
      const { day, location, practitioner: person, service: type } = input;
      if (location !== business || person !== practitioner || type !== service || !validDay(day))
        return reply(400, { error: 'Choose a valid discovery call date.' });
      if (!confirming) {
        const today = londonDay.format();
        if (day < today || day > bookingHorizon(today))
          return reply(400, { error: 'Choose a date within the booking period.' });
        const type = await cliniko('appointment_types/' + service);
        if (!bookableType(type, config)) return reply(503, { error: unavailable });
        return reply(200, { slots: await availableDiscoveryTimes(day) });
      }
      const details = patientDetails(input);
      if (
        !details ||
        typeof input.start !== 'string' ||
        !Number.isFinite(Date.parse(input.start)) ||
        londonDay.format(new Date(input.start)) !== day ||
        typeof input.requestId !== 'string' ||
        !referencePattern.test(input.requestId)
      )
        return reply(400, { error: 'Choose a time and complete your booking details.' });
      requestId = input.requestId;
      return await confirmDiscovery(input, details, reply);
    } catch {
      return reply(502, confirming && requestId ? review(requestId) : { error: unavailable });
    }
  };
};

export const createCustomBookingHandler =
  (loadSettings = readClinikoSettings) =>
  async (req, res, next) => {
    if (
      ![
        '/api/booking/confirm',
        '/api/booking/dates',
        '/api/booking/options',
        '/api/booking/times',
      ].includes(req.url?.split('?')[0])
    )
      return next();
    try {
      const config = await loadSettings();
      return await withClinikoSettings(config, () =>
        configuredBooking(config, loadSettings)(req, res),
      );
    } catch {
      return res
        .writeHead(503, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' })
        .end(JSON.stringify({ error: 'Discovery call booking is currently unavailable.' }));
    }
  };
export const customBooking = createCustomBookingHandler();
