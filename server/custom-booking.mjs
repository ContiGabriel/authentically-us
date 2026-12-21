import { bookingInformationLimit } from '../src/services/bookingService/limits.ts';
import { bookingTimes, linkId, londonDay } from './appointment-availability.mjs';
import { patientDetails, patientRejection } from './booking-patient-details.mjs';
import { clinikoRequest, withClinikoSettings } from './cliniko.mjs';
import {
  bookableType,
  discoveryEnabled,
  readClinikoSettings,
} from './discovery-booking-config.mjs';
import {
  cancelReplacementTarget,
  existingDiscoveryBooking,
  replacementTarget,
} from './discovery-booking-duplicates.mjs';
import {
  beginBooking,
  completeReplacementTarget,
  findBooking,
  hasPendingPatientAppointment,
  hasUncertainAppointment,
  legacyBooking,
  replacementTargets,
  saveReplacementTargets,
  uncertainBookingIntervals,
  updateBooking,
  withBookingLock,
} from './discovery-booking-store.mjs';
import {
  appointmentRevision,
  hasLegacyAssignmentNote,
  removeLegacyAssignmentNote,
} from './practitioner/discovery-call-cliniko.mjs';
import { createHash } from 'node:crypto';
import { isIP } from 'node:net';

const idPattern = /^[1-9]\d{0,19}$/;
const referencePattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const limits = new Map();

const cliniko = async (path, options) => {
  const response = await clinikoRequest(path, options);
  if (!response.ok) {
    let validationErrors;
    if (path === 'patients' && options?.method === 'POST' && [400, 422].includes(response.status)) {
      validationErrors = (await response.json().catch(() => null))?.errors;
    } else {
      await response.body?.cancel();
    }
    throw Object.assign(new Error('Cliniko request failed'), {
      status: response.status,
      validationErrors,
    });
  }
  return response.json();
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
  // Moving a discovery call to another clinician frees the holding calendar in Cliniko.
  // Keep that booked interval unavailable on the website across all practitioners.
  const assignedIntervals = async (starts, ends) => {
    const intervals = [];
    for (let page = 1; page <= 50; page++) {
      const query = new URLSearchParams({ page: String(page), per_page: '100' });
      query.append('q[]', 'appointment_type_id:=' + service);
      query.append('q[]', 'practitioner_id:!=' + practitioner);
      query.append('q[]', 'starts_at:<' + ends);
      query.append('q[]', 'ends_at:>' + starts);
      const data = await cliniko('individual_appointments', { query });
      for (const row of data.individual_appointments) {
        if (
          linkId(row.appointment_type) === service &&
          linkId(row.practitioner) !== practitioner &&
          !row.archived_at &&
          !row.cancelled_at &&
          !row.deleted_at &&
          Date.parse(row.starts_at) < Date.parse(ends) &&
          Date.parse(row.ends_at) > Date.parse(starts)
        )
          intervals.push({
            ends: new Date(row.ends_at).toISOString(),
            starts: new Date(row.starts_at).toISOString(),
          });
      }
      if (!data.links?.next) return intervals;
    }
    throw new Error('Discovery call lookup exceeded its paging limit.');
  };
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
    const lastEnd = reservedEnd(slots.at(-1));
    const [pending, assigned] = await Promise.all([
      uncertainBookingIntervals(slots[0], lastEnd),
      assignedIntervals(slots[0], lastEnd),
    ]);
    return slots.filter(
      slot =>
        ![...pending, ...assigned].some(
          interval => interval.starts < reservedEnd(slot) && interval.ends > slot,
        ),
    );
  };

  const unavailable =
    'Discovery call booking is currently unavailable. Please contact the practice.';
  const review = id => ({
    code: 'booking_needs_review',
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
  const appointmentNotes = (id, information) =>
    appointmentReference(id) + (information ? '\n\nClient information:\n' + information : '');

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
        typeof row.notes === 'string' &&
        row.notes.split(/\r?\n/, 1)[0] === appointmentReference(id) &&
        validAppointment(row, record.patient, record.starts, record.ends),
    );
    return matches.length === 1 && !data.links?.next ? matches[0] : null;
  };

  const confirmAppointmentRecord = async (
    connection,
    id,
    row,
    patient,
    start,
    end,
    information,
    mayHaveReplacements = false,
  ) => {
    if (!row || !validAppointment(row, patient, start, end)) return false;
    if (
      information &&
      (typeof row.notes !== 'string' ||
        !row.notes.replace(/\r\n?/g, '\n').includes(appointmentNotes(id, information)))
    )
      return false;
    const appointment = String(row.id);
    await updateBooking(connection, id, 'appointment-pending', patient, appointment);
    const result = await cliniko('individual_appointments/' + appointment + '/conflicts');
    if (result.conflicts?.exist !== false) return false;
    const targets = mayHaveReplacements ? await replacementTargets(connection, id) : [];
    await updateBooking(
      connection,
      id,
      targets.length ? 'replacement-pending' : 'confirmed',
      patient,
      appointment,
    );
    return true;
  };

  const replacementResponse = async (connection, id, record, details) => {
    const receipt = { reference: id, rescheduled: true, start: record.starts };
    if (record.state !== 'replacement-pending') return [200, receipt];
    try {
      const primary = await cliniko('individual_appointments/' + record.appointment);
      if (!primary || !validAppointment(primary, record.patient, record.starts, record.ends))
        return [502, review(id)];
      const existing = await existingDiscoveryBooking(cliniko, details.email, service);
      const eligibleIds = new Set(existing.appointments.map(row => String(row.id)));
      if (!eligibleIds.has(record.appointment)) return [502, review(id)];
      for (const target of await replacementTargets(connection, id)) {
        if (target.appointment === record.appointment) continue;
        if (await cancelReplacementTarget(cliniko, target, eligibleIds, service))
          await completeReplacementTarget(connection, id, target.appointment);
      }
      const remaining = await existingDiscoveryBooking(cliniko, details.email, service);
      if (
        !(await replacementTargets(connection, id)).length &&
        remaining.appointments.length === 1 &&
        String(remaining.appointments[0].id) === record.appointment
      ) {
        await updateBooking(connection, id, 'confirmed');
        return [200, receipt];
      }
    } catch {
      // A confirmed replacement remains booked. The pending cleanup is reviewed separately.
    }
    return [200, { ...receipt, replacementNeedsAttention: true }];
  };

  const rescheduleDiscovery = async (
    connection,
    appointment,
    requestId,
    fingerprint,
    start,
    end,
    information,
    details,
    otherAppointments = [],
  ) => {
    const appointmentId = String(appointment.id);
    const patient = linkId(appointment.patient);
    let notes;
    if (
      otherAppointments.length ||
      information ||
      hasLegacyAssignmentNote(appointment.notes, appointmentId)
    ) {
      const current = await cliniko('individual_appointments/' + appointmentId);
      if (
        String(current?.id) !== appointmentId ||
        linkId(current.patient) !== patient ||
        linkId(current.appointment_type) !== service ||
        current.cancelled_at ||
        current.archived_at ||
        current.deleted_at ||
        appointmentRevision(current) !== appointmentRevision(appointment)
      )
        return [
          409,
          { error: 'Your existing discovery call has changed. Please review your booking.' },
        ];
      if (information || hasLegacyAssignmentNote(current.notes, appointmentId))
        notes = [
          removeLegacyAssignmentNote(current.notes, appointmentId),
          information ? appointmentNotes(requestId, information) : '',
        ]
          .filter(Boolean)
          .join('\n\n');
    }
    await connection.beginTransaction();
    try {
      await beginBooking(connection, requestId, fingerprint, start, end);
      await saveReplacementTargets(connection, requestId, otherAppointments.map(replacementTarget));
      await updateBooking(connection, requestId, 'appointment-pending', patient, appointmentId);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    let updated;
    try {
      updated = await cliniko('individual_appointments/' + appointmentId, {
        body: {
          business_id: business,
          ends_at: end,
          ...(notes !== undefined && { notes }),
          practitioner_id: practitioner,
          starts_at: start,
        },
        method: 'PATCH',
      });
    } catch (error) {
      if (definitiveRejection(error))
        await updateBooking(connection, requestId, 'appointment-rejected', patient, appointmentId);
      return [502, review(requestId)];
    }
    if (
      String(updated?.id) === appointmentId &&
      (await confirmAppointmentRecord(
        connection,
        requestId,
        updated,
        patient,
        start,
        end,
        information,
        otherAppointments.length > 0,
      ))
    )
      return replacementResponse(
        connection,
        requestId,
        await findBooking(connection, requestId),
        details,
      );
    return [502, review(requestId)];
  };

  const confirmDiscovery = async (input, details, information, reply) => {
    const { day, requestId } = input;
    const start = new Date(input.start).toISOString();
    const bookingIdentity = [requestId, business, practitioner, service, start, details];
    if (input.replaceExisting === true) bookingIdentity.push('replace-existing');
    if (input.replaceAllExisting === true) bookingIdentity.push('replace-all-existing');
    if (information) bookingIdentity.push(['information', information]);
    const fingerprint = createHash('sha256').update(JSON.stringify(bookingIdentity)).digest('hex');
    const result = await withBookingLock(async connection => {
      const active = await loadSettings(connection);
      if (active.revision !== config.revision)
        return [409, { error: 'Booking settings changed. Please reload the booking page.' }];
      const previous = await findBooking(connection, requestId);
      if (previous?.fingerprint !== undefined && previous.fingerprint !== fingerprint)
        return [409, { error: 'This booking reference has already been used.' }];
      if (previous?.state === 'confirmed')
        return [
          200,
          {
            reference: requestId,
            rescheduled: input.replaceExisting === true,
            start: previous.starts,
          },
        ];
      if (previous?.state === 'replacement-pending')
        return replacementResponse(connection, requestId, previous, details);
      if (previous?.state === 'appointment-pending') {
        const appointment = await recoverAppointment(previous, requestId);
        const saved = await confirmAppointmentRecord(
          connection,
          requestId,
          appointment,
          previous.patient,
          previous.starts,
          previous.ends,
          information,
          input.replaceAllExisting === true,
        );
        if (saved && input.replaceExisting === true)
          return replacementResponse(
            connection,
            requestId,
            await findBooking(connection, requestId),
            details,
          );
        return saved
          ? [
              200,
              {
                reference: requestId,
                rescheduled: input.replaceExisting === true,
                start: previous.starts,
              },
            ]
          : [502, review(requestId)];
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
      const slots = await availableDiscoveryTimes(day);
      if (!sameStart(slots, start))
        return patient ? [502, review(requestId)] : [409, { error: retryable }];
      const existing = await existingDiscoveryBooking(cliniko, details.email, service);
      if (await hasPendingPatientAppointment(connection, requestId, existing.patientIds)) {
        return [
          409,
          {
            error:
              'A discovery call booking is awaiting confirmation. Please contact the practice before making another booking.',
          },
        ];
      }
      if (
        existing.appointments.length > 1 &&
        (input.replaceExisting !== true || input.replaceAllExisting !== true)
      )
        return [
          409,
          {
            code: 'multiple_existing_discovery_bookings',
            error:
              'There is more than one upcoming discovery call associated with these details. Would you like to replace all existing bookings?',
          },
        ];
      if (existing.appointments.length) {
        if (input.replaceExisting !== true)
          return [
            409,
            {
              code: 'existing_discovery_booking',
              error:
                'An upcoming discovery call is already booked with these details. Would you like to replace it?',
            },
          ];
        if (previous) return [502, review(requestId)];
        const [appointment, ...otherAppointments] = existing.appointments.sort(
          (first, second) =>
            Date.parse(first.starts_at) - Date.parse(second.starts_at) ||
            String(first.id).localeCompare(String(second.id)),
        );
        return rescheduleDiscovery(
          connection,
          appointment,
          requestId,
          fingerprint,
          start,
          end,
          information,
          details,
          otherAppointments,
        );
      }
      if (input.replaceExisting === true)
        return [
          409,
          {
            code: 'existing_discovery_booking_changed',
            error:
              'Your existing discovery call has changed. Please review your details and confirm a new booking.',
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
            return patientRejection(error);
          }
          return [502, review(requestId)];
        }
      }
      // Another Cliniko user could have booked the slot while the patient was being created.
      if (!sameStart(await availableDiscoveryTimes(day), start)) {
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
            notes: appointmentNotes(requestId, information),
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
          !(await confirmAppointmentRecord(
            connection,
            requestId,
            appointment,
            patient,
            start,
            end,
            information,
          ))
        )
          return [502, review(requestId)];
        return [201, { reference: requestId, start }];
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
          if (bytes > 12288) return reply(413, { error: 'Request is too large.' });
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
      const { details, errors } = patientDetails(input);
      if (errors.length) return reply(400, { error: errors.join(' ') });
      const note = input.information ?? '';
      if (typeof note !== 'string' || note.length > bookingInformationLimit)
        return reply(400, {
          error:
            'Additional information must be at most ' + bookingInformationLimit + ' characters.',
        });
      const information = note.trim().replace(/\r\n?/g, '\n');
      if (
        typeof input.start !== 'string' ||
        !Number.isFinite(Date.parse(input.start)) ||
        londonDay.format(new Date(input.start)) !== day ||
        typeof input.requestId !== 'string' ||
        !referencePattern.test(input.requestId)
      )
        return reply(400, { error: 'Choose a time and complete your booking details.' });
      requestId = input.requestId;
      return await confirmDiscovery(input, details, information, reply);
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
