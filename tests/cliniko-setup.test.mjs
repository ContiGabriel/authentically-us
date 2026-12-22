import { bookingTimes } from '../server/appointment-availability.mjs';
import { inspectCliniko } from '../server/cliniko-setup-check.mjs';
import { withClinikoSettings } from '../server/cliniko.mjs';
import { emptyClinikoSettings } from '../server/discovery-booking-config.mjs';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const config = {
  ...emptyClinikoSettings(),
  apiKey: 'synthetic-fixture-uk3',
  business: '11',
  enabled: true,
  practitioner: '22',
  service: '33',
  setupComplete: true,
};
const business = { business_name: 'Practice', id: '11', show_in_online_bookings: true };
const practitioner = {
  active: true,
  first_name: 'Example',
  id: '22',
  last_name: 'Person',
  show_in_online_bookings: true,
};
const service = {
  appointment_confirmation_template_ids: ['1'],
  duration_in_minutes: 25,
  id: '33',
  max_attendees: 1,
  name: 'Discovery call',
  show_in_online_bookings: true,
};
const availability = 'businesses/11/practitioners/22/appointment_types/33/available_times';
const fixture = overrides => {
  const data = {
    appointment_types: {
      appointment_types: [service, { ...service, archived_at: '2020-01-01', id: '34' }],
    },
    'appointment_types/33/practitioners': { practitioners: [practitioner] },
    [availability]: { available_times: [{ appointment_start: '2026-12-23T09:00:00Z' }] },
    businesses: { businesses: [business, { ...business, archived_at: '2020-01-01', id: '12' }] },
    'businesses/11/practitioners': { practitioners: [practitioner] },
    practitioners: { practitioners: [practitioner, { ...practitioner, active: false, id: '23' }] },
    settings: {
      online_bookings: {
        max_appointments_per_day_segment: 0,
        min_hours_advance_required_to_book: 12,
      },
    },
    ...overrides,
  };
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    const path = new URL(url).pathname.replace('/v1/', '');
    if (!(path in data)) throw new Error('Unexpected fixture request ' + path);
    return typeof data[path] === 'number'
      ? new Response(null, { status: data[path] })
      : Response.json(data[path]);
  });
};
beforeEach(() => vi.setSystemTime(new Date('2026-12-22T12:00:00Z')));
afterEach(() => vi.useRealTimers());

test('tests a complete configuration and returns only current records with descriptive names', async () => {
  fixture();
  const result = await inspectCliniko(config);
  expect(result).toMatchObject({
    connected: true,
    options: {
      businesses: [{ id: '11', name: 'Practice' }],
      practitioners: [{ id: '22', name: 'Example Person' }],
      services: [{ duration: 25, id: '33', name: 'Discovery call' }],
    },
    ready: true,
  });
  expect(result.checks.every(check => check.status === 'pass')).toBe(true);
});

test.each([
  [401, 'rejected'],
  [403, 'permissions'],
  [500, 'Could not'],
])('identifies connection error %s', async (status, detail) => {
  fixture({ businesses: status });
  const result = await inspectCliniko(config);
  expect(result).toMatchObject({ connected: false, ready: false });
  expect(result.checks[0].detail).toContain(detail);
});

test('allows a connected practice to save with discovery calls disabled', async () => {
  const fetch = fixture();
  expect(await inspectCliniko({ ...config, enabled: false, service: '' })).toMatchObject({
    connected: true,
    ready: true,
  });
  expect(fetch).toHaveBeenCalledTimes(3);
});

test.each([
  ['missing selection', {}, { service: '999' }, 'Discovery call assignment'],
  [
    'missing practitioner assignment',
    { 'businesses/11/practitioners': { practitioners: [] } },
    {},
    'Discovery call assignment',
  ],
  [
    'wrong duration',
    { appointment_types: { appointment_types: [{ ...service, duration_in_minutes: 15 }] } },
    {},
    'Appointment duration',
  ],
  [
    'not online',
    { practitioners: { practitioners: [{ ...practitioner, show_in_online_bookings: false }] } },
    {},
    'Online booking visibility',
  ],
  [
    'missing confirmation template',
    {
      appointment_types: {
        appointment_types: [{ ...service, appointment_confirmation_template_ids: [] }],
      },
    },
    {},
    'Confirmation email',
  ],
  ['availability failed', { [availability]: 503 }, {}, 'Availability'],
])('prevents activation for %s', async (_name, responses, settings, label) => {
  fixture(responses);
  const result = await inspectCliniko({ ...config, ...settings });
  expect(result.ready).toBe(false);
  expect(result.checks).toContainEqual(expect.objectContaining({ label, status: 'fail' }));
});

test.each([
  [
    'limited segments',
    { settings: { online_bookings: { max_appointments_per_day_segment: 2 } } },
    'Online booking limits',
  ],
  ['unavailable settings', { settings: 403 }, 'Online booking limits'],
  ['no available times', { [availability]: { available_times: [] } }, 'Availability'],
])('warns about %s without blocking setup', async (_name, responses, label) => {
  fixture(responses);
  const result = await inspectCliniko(config);
  expect(result.ready).toBe(true);
  expect(result.checks).toContainEqual(expect.objectContaining({ label, status: 'warning' }));
});

test('deduplicates, sorts and filters slots across pages using UK dates', async () => {
  vi.setSystemTime(new Date('2026-06-01T12:00:00Z'));
  vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    const page = new URL(url).searchParams.get('page');
    const times =
      page === '1'
        ? ['2026-06-02T10:00:00Z', '2026-06-01T23:00:00Z', '2026-06-01T09:00:00Z']
        : ['2026-06-02T10:00:00Z', '2026-06-02T23:00:00Z', 'invalid'];
    return Response.json({
      available_times: times.map(appointment_start => ({ appointment_start })),
      links: page === '1' ? { next: 'page2' } : {},
    });
  });
  expect(
    await withClinikoSettings(config, () => bookingTimes('11', '22', '33', '2026-06-02')),
  ).toEqual(['2026-06-01T23:00:00.000Z', '2026-06-02T10:00:00.000Z']);
});
