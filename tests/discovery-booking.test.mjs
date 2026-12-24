test('Unconfigured Cliniko cannot be used for discovery booking', async () => {
  const handler = createCustomBookingHandler(async () => ({
    ...discoveryBooking,
    setupComplete: false,
  }));
  const server = createServer((req, res) => void handler(req, res, () => res.writeHead(404).end()));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    const response = await fetch(base + '/api/booking/options?mode=initial');
    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /unavailable/i);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

import { createCustomBookingHandler } from '../server/custom-booking.mjs';
import { initialiseDatabase } from '../server/database-schema.mjs';
import { closeDatabase, database } from '../server/database.mjs';
import {
  discoveryEnabled,
  emptyClinikoSettings,
  readClinikoSettings,
  safeBookingUrl,
  saveClinikoSettings,
} from '../server/discovery-booking-config.mjs';
import { bookingReviewRows, markBookingReviewed } from '../server/discovery-booking-store.mjs';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test, vi } from 'vitest';

test('Cliniko practice addresses are normalised to the bookings suffix', () => {
  const canonical = 'https://example.uk3.cliniko.com/bookings';
  assert.equal(safeBookingUrl('example.uk3.cliniko.com'), canonical);
  assert.equal(safeBookingUrl('https://example.uk3.cliniko.com/'), canonical);
  assert.equal(safeBookingUrl(canonical + '?appointment_type_id=123'), canonical);
  assert.equal(safeBookingUrl('http://example.uk3.cliniko.com'), '');
  assert.equal(safeBookingUrl('https://example.uk3.cliniko.com.evil.example'), '');
  assert.equal(safeBookingUrl('https://user@example.uk3.cliniko.com'), '');
  assert.equal(safeBookingUrl('https://example.uk3.cliniko.com/settings'), '');
});

const discoveryBooking = {
  adminMinutes: 10,
  apiKey: 'synthetic-uk1',
  bookingUrl: '',
  business: '1001',
  callMinutes: 15,
  enabled: true,
  practitioner: '1002',
  revision: 'fixture',
  service: '1003',
  setupComplete: true,
};
const customBooking = createCustomBookingHandler(async () => discoveryBooking);
test('Discovery booking limits each client separately behind the trusted proxy', async () => {
  vi.stubEnv('AUTH_TRUSTED_PROXY_IP', '127.0.0.1');
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', 'https://practice.example.test');
  const request = async address => {
    const req = {
      headers: { 'x-real-ip': address },
      method: 'GET',
      socket: { remoteAddress: '127.0.0.1' },
      url: '/api/booking/dates?mode=initial&month=invalid',
    };
    const res = {
      setHeader: () => {},
      writeHead: status => ({ end: () => status }),
    };
    return customBooking(req, res, () => assert.fail('Booking route was not handled'));
  };
  for (let count = 0; count < 90; count++) assert.equal(await request('198.51.100.10'), 400);
  assert.equal(await request('198.51.100.10'), 429);
  assert.equal(await request('198.51.100.11'), 400);
});

test('Removing the API key clears the stored credential and disables booking', async () => {
  let row;
  const connection = {
    execute: async (sql, values) => {
      if (sql.startsWith('INSERT')) {
        const [settings, encrypted_key, revision] = values;
        row = { encrypted_key, revision, settings };
        return [];
      }
      return [[row]];
    },
  };
  const saved = await saveClinikoSettings(connection, discoveryBooking);
  assert.equal((await readClinikoSettings(connection)).apiKey, discoveryBooking.apiKey);
  assert.notEqual(row.encrypted_key, discoveryBooking.apiKey);
  await saveClinikoSettings(connection, { ...saved, enabled: false });
  const disabled = await readClinikoSettings(connection);
  assert.equal(disabled.setupComplete, true);
  assert.equal(disabled.apiKey, discoveryBooking.apiKey);
  assert.equal(disabled.practitioner, discoveryBooking.practitioner);
  assert.equal(discoveryEnabled(disabled), false);
  await saveClinikoSettings(connection, { ...saved, apiKey: '' });
  const removed = await readClinikoSettings(connection);
  assert.equal(row.encrypted_key, '');
  assert.equal(removed.apiKey, '');
  assert.equal(removed.setupComplete, false);
  assert.equal(removed.business, discoveryBooking.business);
  assert.equal(discoveryEnabled(removed), false);
  await saveClinikoSettings(connection, emptyClinikoSettings());
  const cleared = await readClinikoSettings(connection);
  assert.equal(cleared.bookingUrl, '');
  assert.equal(cleared.business, '');
  assert.equal(cleared.practitioner, '');
  assert.equal(cleared.service, '');
  assert.equal(cleared.apiKey, '');
  assert.equal(cleared.setupComplete, false);
  assert.equal(cleared.enabled, false);
});
const { business, practitioner, service } = discoveryBooking;
const day = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
const startAt = hour => day + 'T' + hour + ':00:00.000Z';
const link = (resource, id) => ({
  links: { self: 'https://api.uk1.cliniko.com/v1/' + resource + '/' + id },
});
const linkId = value => value?.links?.self?.split('/').at(-1);
const json = (value, status = 200) => Response.json(value, { status });
const type = {
  duration_in_minutes: 25,
  id: service,
  max_attendees: 1,
  name: 'Book a Discovery Call',
  online_payments_enabled: false,
  show_in_online_bookings: true,
};

test('Discovery booking confirms once, reconciles timeouts and prevents unsafe retries', async () => {
  assert.ok(
    ['127.0.0.1', 'localhost', '::1'].includes(process.env.MYSQL_HOST || '127.0.0.1'),
    'These integration tests require a local MySQL database.',
  );
  const realFetch = globalThis.fetch;
  const trustedProxyAddressBefore = process.env.AUTH_TRUSTED_PROXY_IP;
  const ids = [];
  const patients = [];
  const appointments = [];
  const slots = ['10', '11', '12', '13', '14', '15', '16'].map(startAt);
  let patientTimeout = false;
  let appointmentTimeout = false;
  let conflict = false;
  let appointmentRejected = false;
  let patientRejected = false;
  let cancellationRejected = '';
  const cancellationAttempts = [];
  const server = createServer(
    (req, res) => void customBooking(req, res, () => res.writeHead(404).end()),
  );
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  process.env.PATIENT_PORTAL_ORIGIN = origin;
  process.env.CLINIKO_CUSTOM_BOOKING = 'true';
  process.env.CLINIKO_API_KEY = 'synthetic-uk1';
  process.env.AUTH_TRUSTED_PROXY_IP = '127.0.0.1';
  let clientAddress = 0;
  globalThis.fetch = async (url, options = {}) => {
    const request = new URL(url);
    assert.equal(request.origin, 'https://api.uk1.cliniko.com');
    const path = request.pathname.replace('/v1/', '');
    if (path === 'appointment_types/' + service) return json(type);
    if (path === 'practitioners/' + practitioner)
      return json({ active: true, id: practitioner, show_in_online_bookings: true });
    if (path === 'businesses/' + business)
      return json({ id: business, show_in_online_bookings: true });
    if (
      path ===
      'businesses/' +
        business +
        '/practitioners/' +
        practitioner +
        '/appointment_types/' +
        service +
        '/available_times'
    ) {
      const from = request.searchParams.get('from');
      const to = request.searchParams.get('to');
      assert.ok(Date.parse(to) - Date.parse(from) <= 7 * 86_400_000);
      const range = slots.filter(slot => slot.slice(0, 10) >= from && slot.slice(0, 10) <= to);
      const page = Number(request.searchParams.get('page'));
      const items = page === 1 ? range.slice(0, 1) : range.slice(1);
      return json({
        available_times: items.map(appointment_start => ({ appointment_start })),
        links: { next: page === 1 && range.length > 1 ? 'next-page' : null },
      });
    }
    if (path === 'patients' && options.method === 'POST') {
      if (patientRejected)
        return json(
          { errors: { email: 'is invalid', 'patient_phone_numbers.number': 'is invalid' } },
          422,
        );
      const data = JSON.parse(options.body);
      assert.equal(data.accepted_privacy_policy, true);
      assert.equal(data.patient_phone_numbers[0].number, '07700900123');
      const record = { ...data, id: String(1000 + patients.length) };
      patients.push(record);
      if (patientTimeout) throw new Error('Synthetic timeout after patient creation');
      return json(record, 201);
    }
    if (path === 'patients') {
      const query = request.searchParams.get('q[]');
      const email = query?.startsWith('email:~') ? query.slice('email:~'.length) : '';
      return json({
        patients: patients.filter(
          p =>
            query === 'old_reference_id:=' + p.old_reference_id ||
            (email && p.email.toLowerCase() === email),
        ),
      });
    }
    if (path === 'individual_appointments' && options.method === 'POST') {
      if (appointmentRejected) return json({}, 422);
      const data = JSON.parse(options.body);
      assert.equal(data.appointment_type_id, service);
      assert.equal(data.business_id, business);
      assert.equal(data.practitioner_id, practitioner);
      assert.equal(Date.parse(data.ends_at) - Date.parse(data.starts_at), 25 * 60_000);
      const record = {
        appointment_type: link('appointment_types', data.appointment_type_id),
        business: link('businesses', data.business_id),
        ends_at: data.ends_at,
        id: String(2000 + appointments.length),
        notes: data.notes,
        patient: link('patients', data.patient_id),
        practitioner: link('practitioners', data.practitioner_id),
        starts_at: data.starts_at,
      };
      appointments.push(record);
      if (appointmentTimeout) throw new Error('Synthetic timeout after appointment creation');
      return json(record, 201);
    }
    if (path === 'individual_appointments') {
      const patientFilter = request.searchParams
        .getAll('q[]')
        .find(filter => filter.startsWith('patient_id:='));
      const patientIds = patientFilter ? patientFilter.slice('patient_id:='.length).split(',') : [];
      return json({
        individual_appointments: patientFilter
          ? appointments.filter(
              row => patientIds.includes(linkId(row.patient)) && !row.cancelled_at,
            )
          : appointments,
      });
    }
    if (path.endsWith('/conflicts')) return json({ conflicts: { exist: conflict } });
    if (path.endsWith('/cancel') && options.method === 'PATCH') {
      const record = appointments.find(a => path === 'individual_appointments/' + a.id + '/cancel');
      assert.ok(record);
      assert.equal(JSON.parse(options.body).apply_to_repeats, false);
      cancellationAttempts.push(record.id);
      if (record.id === cancellationRejected) return json({}, 422);
      record.cancelled_at = new Date().toISOString();
      return new Response(null, { status: 204 });
    }
    const record = appointments.find(a => path === 'individual_appointments/' + a.id);
    if (record && options.method === 'PATCH') {
      const update = JSON.parse(options.body);
      assert.equal(update.business_id, business);
      assert.equal(update.practitioner_id, practitioner);
      record.practitioner = link('practitioners', update.practitioner_id);
      record.starts_at = update.starts_at;
      record.ends_at = update.ends_at;
      if (typeof update.notes === 'string') record.notes = update.notes;
      if (appointmentTimeout) throw new Error('Synthetic timeout after rescheduling');
      return json(record);
    }
    if (record) return json(record);
    throw new Error('Unexpected mocked Cliniko route: ' + path);
  };
  const request = hour => {
    const requestId = randomUUID();
    ids.push(requestId);
    return {
      day,
      email: 'fixture+' + requestId + '@example.invalid',
      firstName: 'Synthetic',
      lastName: 'Test',
      location: business,
      mode: 'initial',
      phone: '07700900123',
      practitioner,
      privacy: true,
      requestId,
      service,
      start: startAt(hour),
    };
  };
  const post = body =>
    realFetch(origin + '/api/booking/confirm', {
      body: JSON.stringify(body),
      headers: {
        'Content-Type': 'application/json',
        Origin: origin,
        'X-Real-IP': '192.0.2.' + ++clientAddress,
      },
      method: 'POST',
    });
  const check = async (body, status) => {
    const response = await post(body);
    const value = await response.json();
    assert.equal(response.status, status, JSON.stringify(value));
    return value;
  };
  try {
    await initialiseDatabase();
    const optionsResponse = await realFetch(origin + '/api/booking/options?mode=initial');
    assert.equal(optionsResponse.status, 200);
    assert.equal((await optionsResponse.json()).services[0].duration, 15);
    const datesResponse = await realFetch(
      origin + '/api/booking/dates?mode=initial&month=' + day.slice(0, 7),
    );
    assert.equal(datesResponse.status, 200);
    assert.deepEqual((await datesResponse.json()).dates, [day]);
    const timesUrl =
      origin +
      '/api/booking/times?' +
      new URLSearchParams({
        day,
        location: business,
        mode: 'initial',
        practitioner,
        service,
      });
    const timesResponse = await realFetch(timesUrl);
    assert.equal(timesResponse.status, 200);
    assert.deepEqual((await timesResponse.json()).slots, slots);
    const success = {
      ...request('10'),
      information: 'Please call my mobile.\nA quiet conversation would be helpful.',
    };
    assert.equal((await check(success, 201)).reference, success.requestId);
    assert.equal(
      appointments[0].notes,
      'Website discovery call reference: ' +
        success.requestId +
        '\n\nClient information:\n' +
        success.information,
    );
    assert.equal(patients[0].information, undefined);
    assert.equal((await check(success, 200)).start, success.start);
    await check({ ...success, information: 'Changed information' }, 409);
    await check({ ...success, email: 'different@example.invalid' }, 409);
    assert.equal(patients.length, 1);
    assert.equal(appointments.length, 1);

    await check({ ...request('11'), practitioner: '1' }, 400);
    await check({ ...request('11'), phone: 'abc' }, 400);
    await check({ ...request('11'), information: 'x'.repeat(1001) }, 400);
    slots.splice(slots.indexOf(startAt('11')), 1);
    await check(request('11'), 409);
    assert.equal(patients.length, 1);

    const uncertainPatient = request('12');
    patientTimeout = true;
    await check(uncertainPatient, 502);
    patientTimeout = false;
    await check(uncertainPatient, 201);
    assert.equal(
      appointments[1].notes,
      'Website discovery call reference: ' + uncertainPatient.requestId,
    );
    assert.equal(patients.length, 2);
    assert.equal(appointments.length, 2);

    const uncertainAppointment = {
      ...request('13'),
      information: 'Please allow time for questions.',
    };
    appointmentTimeout = true;
    await check(uncertainAppointment, 502);
    appointmentTimeout = false;
    const pendingTimes = await realFetch(timesUrl);
    assert.equal(pendingTimes.status, 200);
    assert.ok(!(await pendingTimes.json()).slots.includes(startAt('13')));
    const pendingRecord = appointments.pop();
    const pendingDuplicate = { ...request('16'), email: uncertainAppointment.email };
    await check(pendingDuplicate, 409);
    appointments.push(pendingRecord);
    await check(request('13'), 409);
    await check(uncertainAppointment, 200);
    assert.ok(appointments[2].notes.includes(uncertainAppointment.information));
    assert.equal(patients.length, 3);
    assert.equal(appointments.length, 3);

    const conflictBooking = request('14');
    conflict = true;
    await check(conflictBooking, 502);
    await check(conflictBooking, 502);
    assert.equal(appointments.length, 4);
    conflict = false;
    await check(conflictBooking, 200);

    const rejected = request('15');
    appointmentRejected = true;
    await check(rejected, 502);
    appointmentRejected = false;
    await check(rejected, 502);
    assert.equal(patients.length, 5);
    assert.equal(appointments.length, 4);
    await database().execute(
      'UPDATE discovery_booking_requests SET updated_at=CURRENT_TIMESTAMP - INTERVAL 2 MINUTE WHERE id=?',
      [rejected.requestId],
    );
    assert.ok((await bookingReviewRows()).some(row => row.id === rejected.requestId));
    assert.equal(
      await markBookingReviewed(rejected.requestId, 'test-actor', async () => false),
      'forbidden',
    );
    assert.equal(
      await markBookingReviewed(rejected.requestId, 'test-actor', async () => true),
      'saved',
    );
    assert.ok(!(await bookingReviewRows()).some(row => row.id === rejected.requestId));
    await check(rejected, 502);
    assert.equal(appointments.length, 4);

    patientRejected = false;
    const previousBooking = request('16');
    await check(previousBooking, 201);
    const previousAppointment = appointments.at(-1);
    previousAppointment.practitioner = link('practitioners', '9001');
    const movedTimes = await realFetch(timesUrl);
    assert.equal(movedTimes.status, 200);
    assert.ok(!(await movedTimes.json()).slots.includes(previousBooking.start));
    await check(request('16'), 409);
    previousAppointment.notes += '\n\nExisting staff note.';
    const originalNotes = previousAppointment.notes;
    const duplicateBooking = request('15');
    duplicateBooking.email = ' ' + previousBooking.email.toUpperCase() + ' ';
    const patientCount = patients.length;
    const appointmentCount = appointments.length;
    const duplicate = await check(duplicateBooking, 409);
    assert.equal(duplicate.code, 'existing_discovery_booking');
    assert.equal(patients.length, patientCount);
    assert.equal(appointments.length, appointmentCount);
    assert.equal(previousAppointment.cancelled_at, undefined);
    const replacement = {
      ...duplicateBooking,
      information: 'New information for the rearranged call.',
      replaceExisting: true,
    };
    const replaced = await check(replacement, 200);
    assert.equal(replaced.start, duplicateBooking.start);
    assert.equal(previousAppointment.starts_at, duplicateBooking.start);
    assert.equal(linkId(previousAppointment.practitioner), practitioner);
    assert.ok(previousAppointment.notes.startsWith(originalNotes));
    assert.ok(previousAppointment.notes.includes(replacement.information));
    assert.equal(patients.length, patientCount);
    assert.equal(appointments.length, appointmentCount);
    await check(replacement, 200);
    assert.equal(previousAppointment.notes.split(replacement.information).length, 2);

    slots.push(startAt('17'));
    const retryMove = { ...request('17'), email: previousBooking.email, replaceExisting: true };
    appointmentTimeout = true;
    await check(retryMove, 502);
    appointmentTimeout = false;
    assert.equal((await check(retryMove, 200)).start, retryMove.start);
    assert.equal(appointments.length, appointmentCount);
    assert.equal(previousAppointment.starts_at, retryMove.start);

    const earlierCopy = {
      ...previousAppointment,
      ends_at: day + 'T15:25:00.000Z',
      id: '9999',
      starts_at: startAt('15'),
    };
    const laterCopy = {
      ...previousAppointment,
      ends_at: day + 'T18:25:00.000Z',
      id: '9998',
      starts_at: startAt('18'),
    };
    appointments.push(earlierCopy, laterCopy);
    const multipleBookings = {
      ...request('16'),
      email: previousBooking.email,
      replaceExisting: true,
    };
    assert.equal(
      (await check({ ...multipleBookings, replaceExisting: false }, 409)).code,
      'multiple_existing_discovery_bookings',
    );
    assert.equal((await check(multipleBookings, 409)).code, 'multiple_existing_discovery_bookings');
    assert.equal(cancellationAttempts.length, 0);
    const replaceAll = { ...multipleBookings, replaceAllExisting: true };
    appointmentTimeout = true;
    await check(replaceAll, 502);
    assert.equal(cancellationAttempts.length, 0);
    appointmentTimeout = false;
    conflict = true;
    await check(replaceAll, 502);
    assert.equal(cancellationAttempts.length, 0);
    conflict = false;
    cancellationRejected = laterCopy.id;
    const incomplete = await check(replaceAll, 200);
    assert.equal(incomplete.replacementNeedsAttention, true);
    assert.equal(earlierCopy.starts_at, replaceAll.start);
    assert.ok(previousAppointment.cancelled_at);
    assert.equal(laterCopy.cancelled_at, undefined);
    assert.equal(patients.length, patientCount);

    // A newly created appointment was not part of the original replacement plan.
    const newCopy = {
      ...earlierCopy,
      ends_at: day + 'T19:25:00.000Z',
      id: '9997',
      starts_at: startAt('19'),
    };
    appointments.push(newCopy);
    cancellationRejected = '';
    assert.equal((await check(replaceAll, 200)).replacementNeedsAttention, true);
    assert.ok(laterCopy.cancelled_at);
    assert.equal(newCopy.cancelled_at, undefined);
    assert.ok(!cancellationAttempts.includes(newCopy.id));
    await database().execute(
      'UPDATE discovery_booking_requests SET updated_at=CURRENT_TIMESTAMP - INTERVAL 2 MINUTE WHERE id=?',
      [replaceAll.requestId],
    );
    assert.ok(
      (await bookingReviewRows()).some(
        row => row.id === replaceAll.requestId && row.state === 'replacement-pending',
      ),
    );
    newCopy.cancelled_at = new Date().toISOString();
    assert.equal((await check(replaceAll, 200)).replacementNeedsAttention, undefined);
    const completedCancellationCount = cancellationAttempts.length;
    await check(replaceAll, 200);
    assert.equal(cancellationAttempts.length, completedCancellationCount);
    assert.equal(
      appointments.filter(
        row => linkId(row.patient) === linkId(earlierCopy.patient) && !row.cancelled_at,
      ).length,
      1,
    );

    const patientCountBeforeRejection = patients.length;
    patientRejected = true;
    slots.push(startAt('20'));
    const validation = await check(request('20'), 422);
    assert.match(validation.error, /Check your email address/);
    assert.match(validation.error, /Check your telephone number/);
    assert.equal(patients.length, patientCountBeforeRejection);
  } finally {
    for (const id of ids) {
      await database().execute('DELETE FROM portal_audit_events WHERE target_id=? AND actor=?', [
        id,
        'test-actor',
      ]);
      await database().execute('DELETE FROM discovery_booking_requests WHERE id=?', [id]);
      await database().execute('DELETE FROM discovery_booking_replacements WHERE request_id=?', [
        id,
      ]);
    }
    globalThis.fetch = realFetch;
    if (trustedProxyAddressBefore === undefined) delete process.env.AUTH_TRUSTED_PROXY_IP;
    else process.env.AUTH_TRUSTED_PROXY_IP = trustedProxyAddressBefore;
    await closeDatabase();
    await new Promise(resolve => server.close(resolve));
  }
});
