import { initialiseDatabase } from '../server/database-schema.mjs';
import { closeDatabase, database } from '../server/database.mjs';
import { workHoursRoute } from '../server/practitioner/work-hours-route.mjs';
import {
  captureWorkEntry,
  confirmedWorkEntries,
  pendingWorkCount,
  workEntries,
} from '../server/practitioner/work-hours-store.mjs';
import {
  importWorkHours,
  syncWorkHours,
  workCandidate,
} from '../server/practitioner/work-hours-sync.mjs';
import { randomBytes, randomInt } from 'node:crypto';
import { afterEach, expect, test, vi } from 'vitest';

const ids = () => '9' + Date.now() + String(randomInt(100000, 999999));
const link = id => ({ links: { self: 'https://fixture.example.test/' + id } });
const config = {
  adminMinutes: 10,
  apiKey: 'fixture-work-hours-uk3',
  callMinutes: 15,
  practitioner: '100',
  service: '101',
  setupComplete: true,
};
const regular = (id, practitioner, overrides = {}) => ({
  appointment_type: link('103'),
  ends_at: '2026-06-01T10:50:00Z',
  id,
  patient_arrived: true,
  practitioner: link(practitioner),
  starts_at: '2026-06-01T10:00:00Z',
  ...overrides,
});
const sources = new Map([['101', { adminMinutes: 10, callMinutes: 15, practitioner: '100' }]]);
const route = ({
  authorise = () => true,
  configured = false,
  id,
  input,
  res,
  role = 'practitioner',
  url = '/api/practitioner/work-hours',
}) =>
  workHoursRoute({
    account: { id, name: 'Example Practitioner', role },
    authorise,
    config: configured ? config : { setupComplete: false },
    input,
    post: Boolean(input),
    reply: (status, body) => ({ body, status }),
    res,
    url: new URL(url, 'http://localhost'),
  });
afterEach(() => vi.useRealTimers());

test('captures ended individual appointments and assigned discovery calls with their distinct suggested times', () => {
  vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));
  expect(workCandidate(regular('1', '22'), '22', sources)).toMatchObject({
    activity: 'Client contact',
    adminMinutes: 10,
    contactMinutes: 50,
    sourceAttended: true,
  });
  expect(
    workCandidate(regular('1', '22', { patient_arrived: false }), '22', sources),
  ).toMatchObject({ sourceAttended: false });
  const discovery = regular('2', '22', {
    appointment_type: link('101'),
    ends_at: '2026-06-01T10:25:00Z',
    patient_arrived: false,
  });
  expect(workCandidate(discovery, '22', sources)).toMatchObject({
    activity: 'Discovery call',
    adminMinutes: 10,
    contactMinutes: 15,
    sourceAttended: false,
  });
  expect(
    workCandidate(discovery, '22', sources, { admin_minutes: 5, contact_minutes: 20 }),
  ).toMatchObject({ adminMinutes: 5, contactMinutes: 20 });
  expect(workCandidate({ ...discovery, practitioner: link('100') }, '100', sources)).toBeNull();
});

test.each([
  { deleted_at: '2026-06-02' },
  { cancelled_at: '2026-06-02' },
  { archived_at: '2026-06-02' },
  { did_not_arrive: true },
  { ends_at: '2026-06-03T12:00:00Z' },
  { practitioner: link('23') },
])('excludes an ineligible or unfinished appointment %j', patch => {
  vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));
  expect(workCandidate(regular('1', '22', patch), '22', sources)).toBeNull();
});

test('rejects invalid reviews, future ranges and student access before touching records', async () => {
  const revision = 'a'.repeat(36);
  const input = { action: 'confirm', adminMinutes: 10, contactMinutes: 50, id: '123', revision };
  expect(await route({ id: '22', role: 'student' })).toMatchObject({ status: 403 });
  for (const patch of [
    { contactMinutes: -1 },
    { contactMinutes: 1.5 },
    { contactMinutes: 1440 },
    { adminMinutes: 0, contactMinutes: 0 },
    { contactMinutes: '50' },
    { id: 'invalid' },
  ])
    expect(await route({ id: '22', input: { ...input, ...patch } })).toMatchObject({ status: 400 });
  expect(
    await route({ id: '22', url: '/api/practitioner/work-hours?from=2026-01-01&to=2099-01-01' }),
  ).toMatchObject({ status: 400 });
});

test('persists work review and correction independently of deleted or changed Cliniko appointments', async () => {
  expect(['localhost', '127.0.0.1', '::1']).toContain(process.env.MYSQL_HOST || '127.0.0.1');
  await initialiseDatabase();
  const id = ids();
  const other = ids();
  const appointment = ids();
  const discovery = ids();
  vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));
  let appointments = [
    regular(appointment, id),
    regular(discovery, id, { appointment_type: link('101'), ends_at: '2026-06-01T10:25:00Z' }),
  ];
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    expect(new URL(url).pathname).toBe('/v1/individual_appointments');
    return Response.json({ individual_appointments: appointments });
  });
  try {
    expect((await syncWorkHours(id, config)).status).toBe('synced');
    expect(await pendingWorkCount(id)).toBe(2);
    expect(await route({ id, url: '/api/practitioner/work-hours?view=attention' })).toMatchObject({
      body: { count: 2 },
      status: 200,
    });
    const [row] = (await workEntries(id)).filter(entry => entry.id === appointment);
    expect(row).toMatchObject({
      adminMinutes: 10,
      contactMinutes: 50,
      originalAdminMinutes: 10,
      originalContactMinutes: 50,
      status: 'pending',
    });
    const input = {
      action: 'confirm',
      adminMinutes: 12,
      contactMinutes: 45,
      id: appointment,
      revision: row.revision,
    };
    expect(await route({ id: other, input })).toMatchObject({ status: 404 });
    expect(await route({ authorise: () => false, id, input })).toMatchObject({ status: 403 });
    expect(await route({ id, input })).toMatchObject({ status: 200 });
    expect(await route({ id, input })).toMatchObject({ status: 409 });
    const confirmed = (await workEntries(id)).find(entry => entry.id === appointment);
    expect(confirmed).toMatchObject({
      adminMinutes: 12,
      changes: [
        {
          from: { status: 'pending' },
          to: { adminMinutes: 12, contactMinutes: 45, status: 'confirmed' },
        },
      ],
      contactMinutes: 45,
      originalContactMinutes: 50,
      status: 'confirmed',
    });
    expect(await pendingWorkCount(id)).toBe(1);
    // A changed appointment must not overwrite an audited record; a deleted call must stay in the queue.
    appointments = [regular(appointment, id, { ends_at: '2026-06-01T10:30:00Z' })];
    await importWorkHours(id, config, '2026-06-01T00:00:00.000Z', '2026-06-02T00:00:00.000Z');
    expect((await workEntries(id)).find(entry => entry.id === appointment)).toEqual(confirmed);
    const savedCall = (await workEntries(id)).find(entry => entry.id === discovery);
    expect(savedCall).toMatchObject({ adminMinutes: 10, contactMinutes: 15, status: 'pending' });
    expect(
      await route({
        id,
        input: { action: 'not-worked', id: discovery, revision: savedCall.revision },
      }),
    ).toMatchObject({ status: 200 });
    expect(await pendingWorkCount(id)).toBe(0);
    // Correct a previously confirmed entry without depending on a Cliniko connection.
    const correction = { ...input, contactMinutes: 40, revision: confirmed.revision };
    expect(await route({ id, input: correction })).toMatchObject({ status: 200 });
    const final = await route({ id });
    expect(final.body.sync.status).toBe('disconnected');
    expect(final.body.rows.find(entry => entry.id === appointment)).toMatchObject({
      changes: [
        expect.any(Object),
        expect.objectContaining({
          from: { adminMinutes: 12, contactMinutes: 45, status: 'confirmed' },
          to: { adminMinutes: 12, contactMinutes: 40, status: 'confirmed' },
        }),
      ],
      contactMinutes: 40,
      status: 'confirmed',
    });
    await captureWorkEntry(other, {
      activity: 'Client contact',
      adminMinutes: 0,
      contactMinutes: 30,
      id: appointment,
      sourceAttended: true,
      starts: '2026-06-01T10:00:00Z',
    });
    expect(await workEntries(other)).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(2);
    // A failed scan retains its checkpoint and the stored records, then catches up on retry.
    vi.setSystemTime(new Date('2026-06-02T12:11:00Z'));
    fetch.mockResolvedValueOnce(new Response(null, { status: 503 }));
    expect(await syncWorkHours(id, config)).toMatchObject({
      lastSyncedAt: '2026-06-02T12:00:00.000Z',
      status: 'delayed',
    });
    expect((await workEntries(id)).length).toBe(2);
    vi.setSystemTime(new Date('2026-06-02T12:22:00Z'));
    expect(await syncWorkHours(id, config)).toMatchObject({
      lastSyncedAt: '2026-06-02T12:22:00.000Z',
      status: 'synced',
    });
    expect(
      await route({
        configured: true,
        id,
        input: { action: 'refresh', from: '2026-06-01', to: '2026-06-02' },
      }),
    ).toMatchObject({ body: { sync: { status: 'synced' } }, status: 200 });
    expect(await pendingWorkCount(id)).toBe(0);
  } finally {
    await database().execute('DELETE FROM practitioner_work_hours WHERE appointment IN (?,?)', [
      appointment,
      discovery,
    ]);
    await database().execute('DELETE FROM practitioner_work_hours_sync WHERE practitioner=?', [id]);
    await closeDatabase();
  }
});

test('adds, retries and corrects manual entries, and exports only confirmed records from the selected period', async () => {
  expect(['localhost', '127.0.0.1', '::1']).toContain(process.env.MYSQL_HOST || '127.0.0.1');
  await initialiseDatabase();
  const id = ids();
  const other = ids();
  const manualId = 'm' + randomBytes(10).toString('hex').slice(0, 19);
  const pending = ids();
  const included = ids();
  const outside = ids();
  const foreign = ids();
  vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
  const manual = {
    action: 'add-manual',
    activity: 'Training / CPD',
    adminMinutes: 75,
    contactMinutes: 0,
    date: '2026-06-08',
    id: manualId,
  };
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('Network access is not expected'));
  const headers = {};
  const response = {
    setHeader: (name, value) => {
      headers[name] = value;
    },
    writeHead: status => ({ end: body => ({ body, status }) }),
  };
  try {
    for (const change of [
      { id: '123' },
      { activity: 'invalid' },
      { date: '2026-06-16' },
      { date: '2026-02-30' },
      { adminMinutes: 0 },
      { adminMinutes: -1 },
    ]) {
      expect(await route({ id, input: { ...manual, ...change } })).toMatchObject({ status: 400 });
    }
    expect(await route({ id, input: manual, role: 'student' })).toMatchObject({ status: 403 });
    expect(await route({ authorise: () => false, id, input: manual })).toMatchObject({
      status: 403,
    });
    expect(await route({ id, input: manual })).toMatchObject({ status: 200 });
    expect(await route({ id, input: manual })).toMatchObject({ status: 200 });
    expect(await route({ id: other, input: manual })).toMatchObject({ status: 409 });
    expect(await route({ id, input: { ...manual, adminMinutes: 60 } })).toMatchObject({
      status: 409,
    });
    const [row] = await workEntries(id);
    expect(row).toMatchObject({
      activity: 'Training / CPD',
      adminMinutes: 75,
      changes: [
        {
          from: null,
          to: {
            activity: 'Training / CPD',
            adminMinutes: 75,
            contactMinutes: 0,
            date: '2026-06-08',
            status: 'confirmed',
          },
        },
      ],
      date: '2026-06-08',
      id: manualId,
      originalAdminMinutes: 75,
      status: 'confirmed',
    });
    expect(await pendingWorkCount(id)).toBe(0);
    const correction = {
      action: 'confirm',
      activity: 'Team meeting',
      adminMinutes: 45,
      contactMinutes: 0,
      date: '2026-06-09',
      id: manualId,
      revision: row.revision,
    };
    expect(await route({ id: other, input: correction })).toMatchObject({ status: 404 });
    expect(await route({ id, input: { ...correction, date: '2026-06-20' } })).toMatchObject({
      status: 400,
    });
    expect(await route({ id, input: correction })).toMatchObject({ status: 200 });
    const [updated] = await workEntries(id);
    expect(updated).toMatchObject({
      activity: 'Team meeting',
      adminMinutes: 45,
      changes: [
        expect.any(Object),
        {
          from: { activity: 'Training / CPD', adminMinutes: 75, date: '2026-06-08' },
          to: { activity: 'Team meeting', adminMinutes: 45, date: '2026-06-09' },
        },
      ],
      date: '2026-06-09',
      originalAdminMinutes: 75,
    });
    expect(await route({ id, input: manual })).toMatchObject({ status: 200 });
    const capture = async (appointment, owner, starts, confirmed) => {
      await captureWorkEntry(owner, {
        activity: 'Client contact',
        adminMinutes: 10,
        contactMinutes: 50,
        id: appointment,
        sourceAttended: true,
        starts,
      });
      if (confirmed) {
        const row = (await workEntries(owner)).find(entry => entry.id === appointment);
        expect(
          await route({
            id: owner,
            input: {
              action: 'confirm',
              adminMinutes: 10,
              contactMinutes: 50,
              id: appointment,
              revision: row.revision,
            },
          }),
        ).toMatchObject({ status: 200 });
      }
    };
    await capture(included, id, '2026-06-10T09:00:00.000Z', true);
    await capture(pending, id, '2026-06-11T09:00:00.000Z', false);
    await capture(outside, id, '2026-05-01T09:00:00.000Z', true);
    await capture(foreign, other, '2026-06-10T09:00:00.000Z', true);
    const records = await confirmedWorkEntries(id, '2026-06-01', '2026-06-15');
    expect(records.map(entry => entry.id)).toEqual([manualId, included]);
    expect(
      records.reduce((total, entry) => total + entry.adminMinutes + entry.contactMinutes, 0),
    ).toBe(105);
    expect(
      await route({
        id,
        input: {
          action: 'confirm',
          activity: 'Other work',
          adminMinutes: 10,
          contactMinutes: 50,
          date: '2026-06-09',
          id: included,
          revision: records[1].revision,
        },
      }),
    ).toMatchObject({ status: 400 });
    const pdfUrl = '/api/practitioner/work-hours?format=pdf&from=2026-06-01&to=2026-06-15';
    expect(await route({ id, res: response, role: 'student', url: pdfUrl })).toMatchObject({
      status: 403,
    });
    expect(
      await route({
        id,
        res: response,
        url: '/api/practitioner/work-hours?format=pdf&from=2026-06-20&to=2026-06-15',
      }),
    ).toMatchObject({ status: 400 });
    const pdf = await route({ id, res: response, url: pdfUrl });
    expect(pdf.status).toBe(200);
    expect(headers['Content-Type']).toBe('application/pdf');
    expect(headers['Content-Disposition']).toContain('work-hours-2026-06-01-to-2026-06-15.pdf');
    expect(pdf.body.toString('ascii', 0, 5)).toBe('%PDF-');
    expect(pdf.body.includes(Buffer.from('Work hours report'))).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
    expect(
      await route({
        id,
        input: { action: 'not-worked', id: manualId, revision: updated.revision },
      }),
    ).toMatchObject({ status: 200 });
    expect(
      (await confirmedWorkEntries(id, '2026-06-01', '2026-06-15')).map(entry => entry.id),
    ).toEqual([included]);
  } finally {
    await database().execute(
      'DELETE FROM practitioner_work_hours WHERE appointment IN (?,?,?,?,?)',
      [manualId, pending, included, outside, foreign],
    );
    await closeDatabase();
  }
});
