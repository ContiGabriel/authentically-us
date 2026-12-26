import { patientDetails, patientRejection } from '../server/booking-patient-details.mjs';
import { validateBusinessDetails } from '../server/business-details.mjs';
import {
  bookableType,
  discoveryEnabled,
  emptyClinikoSettings,
} from '../server/discovery-booking-config.mjs';
import { validDate } from '../server/practitioner-store.mjs';
import {
  appointmentStatus,
  assignedPractitioner,
  validAppointment,
} from '../server/practitioner/discovery-call-cliniko.mjs';
import { discoveryWorkEntry } from '../server/practitioner/discovery-call-hours.mjs';
import { eligible, isInRange } from '../server/practitioner/placement-appointments.mjs';
import { formatMinutes, recentRange } from '../src/components/placement/hours.ts';
import {
  defaultBusinessDetails,
  emailHref,
  practiceDirectionsHref,
  telephoneHref,
} from '../src/services/businessDetails.ts';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => vi.useRealTimers());

const validPatient = {
  email: 'client@example.test',
  firstName: 'Alex',
  lastName: 'Example',
  phone: '+44 7700 900123',
  privacy: true,
};

describe('Public booking details', () => {
  test('trims details, enables confirmation email and leaves marketing disabled', () => {
    const result = patientDetails({
      ...validPatient,
      email: ' client@example.test ',
      firstName: ' Alex ',
    });
    expect(result.errors).toEqual([]);
    expect(result.details).toMatchObject({
      accepted_email_marketing: false,
      accepted_privacy_policy: true,
      email: validPatient.email,
      first_name: 'Alex',
      patient_phone_numbers: [{ number: validPatient.phone, phone_type: 'Other' }],
      receives_confirmation_emails: true,
      unsubscribe_sms_marketing: true,
    });
  });

  test.each([
    ['firstName', '', 'first name'],
    ['firstName', 'x'.repeat(51), 'first name'],
    ['lastName', 'x'.repeat(256), 'last name'],
    ['email', 'invalid@', 'email address'],
    ['phone', '123', 'telephone number'],
    ['phone', 'not a telephone', 'telephone number'],
    ['privacy', false, 'privacy policy'],
  ])('rejects invalid %s: %s', (field, value, message) => {
    expect(patientDetails({ ...validPatient, [field]: value }).errors.join(' ')).toContain(message);
  });

  test('maps nested Cliniko validation errors to understandable field instructions', () => {
    const [status, body] = patientRejection({
      status: 422,
      validationErrors: { email: ['invalid'], 'patient_phone_numbers[0].number': ['invalid'] },
    });
    expect(status).toBe(422);
    expect(body.error).toContain('telephone number');
    expect(body.error).toContain('email address');
  });

  test.each([401, 403, 404])('reports a service outage for Cliniko HTTP %s', status => {
    expect(patientRejection({ status })).toMatchObject([
      503,
      { code: 'booking_patient_unavailable' },
    ]);
  });

  test('reports throttling separately from validation and handles unknown errors', () => {
    expect(patientRejection({ status: 429 })[0]).toBe(429);
    expect(
      patientRejection({ status: 422, validationErrors: { unrelated: ['x'] } })[1].error,
    ).toContain('contact the practice');
  });
});

describe('Cliniko configuration', () => {
  const config = {
    ...emptyClinikoSettings(),
    apiKey: 'example-uk3',
    business: '11',
    enabled: true,
    practitioner: '12',
    service: '13',
    setupComplete: true,
  };
  const validType = {
    duration_in_minutes: 25,
    id: '13',
    max_attendees: 1,
    show_in_online_bookings: true,
  };

  test('requires saved and enabled configuration with valid selections', () => {
    expect(discoveryEnabled(config)).toBe(true);
    for (const patch of [
      { setupComplete: false },
      { enabled: false },
      { business: '' },
      { practitioner: 'wrong' },
      { service: '' },
    ])
      expect(discoveryEnabled({ ...config, ...patch })).toBe(false);
  });

  test.each([
    { id: '99' },
    { duration_in_minutes: 15 },
    { max_attendees: 2 },
    { show_in_online_bookings: false },
    { archived_at: '2026-01-01' },
    { online_payments_enabled: true },
    { online_payments_mode: 'deposit_required' },
  ])('rejects an appointment type that cannot safely reserve a discovery call: %j', change => {
    expect(bookableType(validType, config)).toBe(true);
    expect(bookableType({ ...validType, ...change }, config)).toBe(false);
  });
});

describe('Business details and links', () => {
  test('accepts valid business details, trims fields and permits optional blank hours and review link', () => {
    const details = validateBusinessDetails({
      ...defaultBusinessDetails,
      name: ' Practice ',
      openingHours: '',
      reviewUrl: '',
    });
    expect(details).toMatchObject({ name: 'Practice', openingHours: '', reviewUrl: '' });
  });

  test.each([
    { name: '<script>' },
    { email: 'invalid' },
    { accessibilityEmail: 'invalid' },
    { phone: '123' },
    { accessibilityPhone: 'not a phone' },
    { companyNumber: '?123' },
    { name: 'a'.repeat(101) },
    { addressLine1: 'one\ntwo' },
    { reviewUrl: 'http://g.page/example' },
    { facebookUrl: 'https://facebook.com.example.org/page' },
    { instagramUrl: 'https://facebook.com/page' },
    { reviewUrl: 'https://g.page.evil.example/review' },
    { reviewUrl: 'https://user@g.page/review' },
    { reviewUrl: 'https://g.page:444/review' },
  ])('rejects invalid business fields: %j', patch => {
    expect(validateBusinessDetails({ ...defaultBusinessDetails, ...patch })).toBeNull();
  });

  test('produces accessible telephone, mail and map links', () => {
    expect(telephoneHref('01905 123456')).toBe('tel:+441905123456');
    expect(telephoneHref('0044 1905 123456')).toBe('tel:+441905123456');
    expect(telephoneHref('+44 (1905) 123456')).toBe('tel:+441905123456');
    expect(emailHref('person+enquiries@example.test')).toBe(
      'mailto:person%2Benquiries@example.test',
    );
    expect(
      new URL(practiceDirectionsHref(defaultBusinessDetails)).searchParams.get('destination'),
    ).toContain('Court Farm');
  });
});

const link = id => ({ links: { self: 'https://fixture.uk3.cliniko.com/resource/' + id } });
const appointment = {
  appointment_type: link('300'),
  ends_at: '2026-12-18T10:50:00Z',
  id: '100',
  patient_arrived: true,
  practitioner: link('200'),
  starts_at: '2026-12-18T10:00:00Z',
};

describe('Placement eligibility and work-hours calculation', () => {
  test('valid dates, UK reporting boundaries and hour formatting', () => {
    vi.setSystemTime(new Date('2026-07-01T23:30:00Z'));
    expect(validDate('2024-02-29')).toBe(true);
    expect(validDate('2025-02-29')).toBe(false);
    expect(validDate('2026-13-01')).toBe(false);
    expect(isInRange('2026-07-01T23:30:00Z', '2026-07-02', '2026-07-02')).toBe(true);
    expect(isInRange('2026-07-01T23:30:00Z', '2026-07-01', '2026-07-01')).toBe(false);
    expect(recentRange().to).toBe('2026-07-02');
    expect(formatMinutes(0)).toBe('0 min');
    expect(formatMinutes(50)).toBe('50 min');
    expect(formatMinutes(60)).toBe('1 h');
    expect(formatMinutes(90)).toBe('1 h 30 min');
  });

  test('returns exact client-contact duration for an eligible session', () => {
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    expect(eligible(appointment, '200', '2026-11-01')).toMatchObject({
      activity: 'Client contact',
      id: '100',
      minutes: 50,
    });
  });

  test.each([
    { practitioner: link('201') },
    { id: 'invalid' },
    { cancelled_at: '2026-12-01' },
    { archived_at: '2026-12-01' },
    { did_not_arrive: true },
    { ends_at: '2026-12-23T10:00:00Z' },
    { ends_at: '2026-12-18T10:00:00Z' },
  ])('excludes an ineligible appointment: %j', change => {
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    expect(eligible({ ...appointment, ...change }, '200', '2026-11-01')).toBeNull();
  });

  test('excludes appointments before the placement began', () => {
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    expect(eligible(appointment, '200', '2026-12-19')).toBeNull();
  });

  test('distinguishes cancelled, missed, upcoming, attended and awaiting attendance discovery calls', () => {
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    expect(appointmentStatus(appointment)).toBe('attended');
    expect(appointmentStatus({ ...appointment, patient_arrived: false })).toBe(
      'awaiting-attendance',
    );
    expect(appointmentStatus({ ...appointment, did_not_arrive: true })).toBe('did-not-attend');
    expect(appointmentStatus({ ...appointment, cancelled_at: '2026-12-01' })).toBe('cancelled');
    expect(appointmentStatus({ ...appointment, ends_at: '2026-12-23T12:00:00Z' })).toBe('upcoming');
    expect(validAppointment({ ...appointment, ends_at: 'invalid' })).toBe(false);
  });

  test('credits only the practitioner who attended a recognised discovery call, using recorded durations', () => {
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    const source = { adminMinutes: 10, callMinutes: 15, practitioner: '999' };
    const sources = new Map([['300', source]]);
    expect(assignedPractitioner({ ...appointment, practitioner: link('999') }, source)).toBeNull();
    expect(
      discoveryWorkEntry(appointment, '200', sources, { admin_minutes: 5, contact_minutes: 20 }),
    ).toMatchObject({ adminMinutes: 5, minutes: 20 });
    expect(discoveryWorkEntry(appointment, '200', sources, null)).toMatchObject({
      adminMinutes: 10,
      minutes: 15,
    });
    expect(discoveryWorkEntry(appointment, '201', sources, null)).toBeNull();
    expect(
      discoveryWorkEntry({ ...appointment, patient_arrived: false }, '200', sources, null),
    ).toBeNull();
  });
});
