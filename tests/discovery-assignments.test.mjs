import { closeDatabase, database } from '../server/database.mjs';
import {
  appointmentRevision,
  removeLegacyAssignmentNote,
} from '../server/practitioner/discovery-call-cliniko.mjs';
import { discoveryWorkEntry } from '../server/practitioner/discovery-call-hours.mjs';
import { discoverySources } from '../server/practitioner/discovery-call-store.mjs';
import { discoveryCallRoute } from '../server/practitioner/discovery-calls.mjs';
import assert from 'node:assert/strict';
import { test, vi } from 'vitest';

const config = {
  adminMinutes: 10,
  apiKey: 'synthetic-uk1',
  callMinutes: 15,
  practitioner: '1001',
  revision: 'environment',
  service: '1002',
  setupComplete: true,
};
const first = {
  active: 1,
  disabled: 0,
  id: '2001',
  name: 'Example Practitioner',
  role: 'practitioner',
};
const second = {
  active: 1,
  disabled: 0,
  id: '2002',
  name: 'Another Practitioner',
  role: 'practitioner',
};
const student = { active: 1, disabled: 0, id: '2003', name: 'Example Student', role: 'student' };
const link = (resource, id) => ({
  links: { self: 'https://api.uk1.cliniko.com/v1/' + resource + '/' + id },
});
const original =
  'Website discovery call reference: fixture\n\nClient information:\nPlease call my mobile.\n\nStaff note';
const legacyNotes =
  original + '\n\n[AU discovery assignment 3001] Assigned practitioner: Example Practitioner';
const start = new Date(Date.now() + 86400000).toISOString();
const end = new Date(Date.parse(start) + 25 * 60000).toISOString();

test('Migrating a legacy discovery call removes only its old assignment note', () => {
  assert.equal(removeLegacyAssignmentNote(legacyNotes, '3001'), original);
  assert.equal(removeLegacyAssignmentNote(original, '3001'), original);
  assert.equal(removeLegacyAssignmentNote(legacyNotes, '3002'), legacyNotes);
});

test('Cliniko practitioner changes work in both directions, preserve notes and credit the actual attendee', async () => {
  Object.assign(process.env, {
    MYSQL_DATABASE: 'fixture',
    MYSQL_HOST: '127.0.0.1',
    MYSQL_PASSWORD: 'fixture',
    MYSQL_TLS: 'false',
    MYSQL_USER: 'fixture',
  });
  const appointment = {
    appointment_type: link('appointment_types', config.service),
    business: link('businesses', '5001'),
    ends_at: end,
    id: '3001',
    notes: legacyNotes,
    patient: link('patients', '4001'),
    patient_arrived: true,
    patient_name: 'Example Client',
    practitioner: link('practitioners', config.practitioner),
    starts_at: start,
  };
  let metadata = {
    admin_minutes: 10,
    appointment: '3001',
    appointment_type: config.service,
    assigned_name: first.name,
    contact_minutes: 15,
    practitioner: first.id,
    revision: 'legacy',
    source_practitioner: config.practitioner,
    sync_pending: 0,
  };
  const audits = [];
  const accounts = [first, second, student];
  let pending = false;
  const execute = async (sql, values = []) => {
    if (sql.startsWith('SELECT id FROM discovery_booking_requests'))
      return [pending ? [{ id: 'pending' }] : []];
    if (sql.startsWith('SELECT GET_LOCK')) return [[{ acquired: 1 }]];
    if (sql.startsWith('SELECT RELEASE_LOCK')) return [[{ released: 1 }]];
    if (sql.startsWith('SELECT settings, encrypted_key')) return [[]];
    if (sql.startsWith('SELECT source_practitioner')) return [[metadata]];
    if (sql.startsWith('SELECT a.id, a.email')) return [accounts];
    if (sql.startsWith('SELECT name FROM practitioner_portal_accounts'))
      return [
        accounts.filter(
          account =>
            account.id === values[0] &&
            account.role === 'practitioner' &&
            account.active &&
            !account.disabled,
        ),
      ];
    if (sql.startsWith('SELECT appointment, practitioner'))
      return [values.includes(metadata.appointment) ? [metadata] : []];
    if (sql.startsWith('INSERT INTO discovery_call_assignments')) {
      const [
        appointment,
        practitioner,
        assigned_name,
        source_practitioner,
        appointment_type,
        contact_minutes,
        admin_minutes,
        revision,
      ] = values;
      metadata = {
        admin_minutes,
        appointment,
        appointment_type,
        assigned_name,
        contact_minutes,
        practitioner,
        revision,
        source_practitioner,
        sync_pending: 1,
      };
      assert.equal(appointment, '3001');
      assert.equal(source_practitioner, config.practitioner);
      assert.equal(appointment_type, config.service);
      assert.equal(contact_minutes, 15);
      assert.equal(admin_minutes, 10);
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith('UPDATE discovery_call_assignments SET sync_pending')) {
      assert.deepEqual(values, [metadata.appointment, metadata.revision]);
      metadata.sync_pending = 0;
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith('INSERT INTO portal_audit_events')) {
      audits.push(values);
      return [{ affectedRows: 1 }];
    }
    throw new Error('Unexpected query: ' + sql);
  };
  const connection = {
    beginTransaction: async () => {},
    commit: async () => {},
    execute,
    release: () => {},
    rollback: async () => {},
  };
  const pool = database();
  vi.spyOn(pool, 'execute').mockImplementation(execute);
  vi.spyOn(pool, 'getConnection').mockImplementation(async () => connection);
  let conflict = false;
  let paginatedAttention = false;
  let listCancelled = false;
  let responseLost = false;
  let patches = 0;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (address, options = {}) => {
    const path = new URL(address).pathname;
    if (path === '/v1/individual_appointments/3001') {
      if (options.method === 'PATCH') {
        const body = JSON.parse(options.body);
        assert.ok(['1001', '2001', '2002'].includes(body.practitioner_id));
        assert.ok(Object.keys(body).every(key => ['practitioner_id', 'notes'].includes(key)));
        patches++;
        appointment.practitioner = link('practitioners', body.practitioner_id);
        if (body.notes !== undefined) appointment.notes = body.notes;
        if (responseLost) throw new Error('Synthetic timeout after applying the transfer');
      }
      return Response.json(appointment);
    }
    if (path === '/v1/individual_appointments/3001/conflicts')
      return Response.json({ conflicts: { exist: false } });
    if (path === '/v1/bookings') {
      const query = new URL(address).searchParams.getAll('q[]');
      const practitioner = query.find(item => item.startsWith('practitioner_id:=')).split(':=')[1];
      return Response.json({
        bookings: conflict
          ? [
              {
                ends_at: end,
                id: '9999',
                practitioner: link('practitioners', practitioner),
                starts_at: start,
              },
            ]
          : [],
        links: {},
      });
    }
    if (path === '/v1/individual_appointments') {
      const query = new URL(address).searchParams;
      if (listCancelled) {
        const filters = query.getAll('q[]');
        const includeCancelled = filters.includes('cancelled_at:*');
        assert.ok(includeCancelled || filters.includes('cancelled_at:!?'));
        return Response.json({
          individual_appointments: includeCancelled
            ? [appointment, { ...appointment, cancelled_at: start, id: '3005' }]
            : [appointment],
          links: includeCancelled ? { next: 'next-page' } : {},
        });
      }
      if (
        paginatedAttention &&
        query.getAll('q[]').some(filter => filter.startsWith('practitioner_id:='))
      ) {
        const secondCall = { ...appointment, id: '3002' };
        return Response.json({
          individual_appointments:
            query.get('page') === '1'
              ? [
                  appointment,
                  { ...appointment, cancelled_at: start, id: '3003' },
                  { ...appointment, id: '3004', practitioner: link('practitioners', first.id) },
                ]
              : [appointment, secondCall],
          links: query.get('page') === '1' ? { next: 'next-page' } : {},
        });
      }
      return Response.json({ individual_appointments: [appointment], links: {} });
    }
    if (path === '/v1/patients/4001')
      return Response.json({
        id: '4001',
        notes: 'Private patient notes',
        patient_phone_numbers: [{ number: '01234567890', phone_type: 'Mobile' }],
      });
    throw new Error('Unexpected Cliniko request: ' + path);
  });
  const call = (account, input, search = '', authorise = async () => true) =>
    discoveryCallRoute({
      account,
      authorise,
      config,
      input,
      post: !!input,
      reply: (status, data) => ({ data, status }),
      url: new URL('http://localhost/api/practitioner/discovery-calls' + search),
    });
  const change = (practitioner, revision = appointmentRevision(appointment)) => ({
    action: 'assign',
    id: appointment.id,
    practitioner,
    revision,
  });
  const list = async () => (await call(first, undefined, '?view=upcoming')).data.rows[0];
  const count = async () => (await call(first, undefined, '?view=attention')).data.count;
  const work = async who =>
    discoveryWorkEntry(appointment, who, await discoverySources(config), metadata);
  try {
    assert.equal((await call(student)).status, 403);
    assert.equal((await call(student, change(first.id))).status, 403);
    const initial = await list();
    listCancelled = true;
    const hiddenCancelled = await call(first, undefined, '?view=upcoming&showCancelled=false');
    assert.equal(hiddenCancelled.status, 200);
    assert.deepEqual(
      hiddenCancelled.data.rows.map(row => row.id),
      ['3001'],
    );
    assert.equal(hiddenCancelled.data.hasNext, false);
    const visibleCancelled = await call(first, undefined, '?view=upcoming&showCancelled=true');
    assert.equal(visibleCancelled.status, 200);
    assert.equal(visibleCancelled.data.rows[1].status, 'cancelled');
    assert.equal(visibleCancelled.data.hasNext, true);
    assert.equal(
      (await call(first, undefined, '?view=upcoming&showCancelled=invalid')).status,
      400,
    );
    listCancelled = false;
    assert.equal((await call(student, undefined, '?view=attention')).status, 403);
    assert.equal(await count(), 1);
    paginatedAttention = true;
    assert.equal(await count(), 2);
    paginatedAttention = false;
    pending = true;
    assert.equal((await call(first, change(first.id))).status, 409);
    pending = false;
    assert.equal(initial.practitioner, null);
    assert.equal(initial.legacyAssignment, first.name);
    assert.equal((await call(first, change(student.id))).status, 400);
    assert.equal((await call(first, change(first.id), '', async () => false)).status, 403);
    assert.equal((await call(second, undefined, '?id=3001')).status, 403);
    conflict = true;
    assert.equal((await call(first, change(first.id))).status, 409);
    assert.equal(patches, 0);
    conflict = false;
    responseLost = true;
    const saved = await call(first, change(first.id, initial.revision));
    assert.deepEqual(saved, { data: { ok: true }, status: 200 });
    responseLost = false;
    assert.equal((await list()).practitioner, first.id);
    assert.equal(appointment.notes, original);
    assert.equal(await count(), 0);
    assert.equal(await work(first.id), null);
    assert.equal(await work(second.id), null);
    assert.equal((await call(second, change(second.id, initial.revision))).status, 409);
    const { data: details } = await call(first, undefined, '?id=3001');
    assert.deepEqual(details.phones, [{ number: '01234567890', type: 'Mobile' }]);
    assert.equal(details.notes, original);
    const beforeManual = await list();
    // Staff change the actual Cliniko calendar directly, with no website request.
    appointment.practitioner = link('practitioners', second.id);
    assert.equal((await list()).practitioner, second.id);
    assert.equal(await work(first.id), null);
    assert.equal(await work(second.id), null);
    assert.equal((await call(first, undefined, '?id=3001')).status, 403);
    assert.equal((await call(first, change(first.id, beforeManual.revision))).status, 409);
    appointment.patient_arrived = false;
    assert.equal(await work(second.id), null);
    appointment.patient_arrived = true;
    assert.equal((await call(second, change(null))).status, 200);
    assert.equal((await list()).practitioner, null);
    assert.equal(await count(), 1);
    assert.equal(await work(second.id), null);
    assert.equal(appointment.notes, original);
    // The call has finished. Website history is now read-only and the actual
    // Cliniko practitioner still determines hours.
    appointment.practitioner = link('practitioners', second.id);
    appointment.starts_at = new Date(Date.now() - 86400000).toISOString();
    appointment.ends_at = new Date(Date.parse(appointment.starts_at) + 25 * 60000).toISOString();
    appointment.patient_arrived = true;
    assert.equal(await count(), 0);
    assert.equal((await work(second.id)).minutes, 15);
    assert.equal((await work(second.id)).adminMinutes, 10);
    assert.equal(await work(first.id), null);
    assert.equal((await call(second, change(null))).status, 409);
    assert.equal((await call(first, change(first.id))).status, 409);
    appointment.practitioner = link('practitioners', config.practitioner);
    assert.equal(await count(), 0);
    assert.equal((await call(first, change(first.id))).status, 409);
    assert.equal(patches, 2);
    assert.equal(audits.filter(row => row[1] === 'assign-discovery-call').length, 1);
    assert.equal(audits.filter(row => row[1] === 'unassign-discovery-call').length, 1);
  } finally {
    await closeDatabase();
  }
});
