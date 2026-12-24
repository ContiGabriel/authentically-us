import { bookingTimes, londonDay } from './appointment-availability.mjs';
import { clinikoGet, withClinikoSettings } from './cliniko.mjs';
import { bookableType } from './discovery-booking-config.mjs';
import { recordId } from './practitioner/cliniko-records.mjs';

const read = async (path, query) => {
  const response = await clinikoGet(path, query);
  if (!response.ok) {
    await response.body?.cancel();
    throw Object.assign(new Error('Cliniko request failed'), { status: response.status });
  }
  return response.json();
};
const list = async (path, key) => {
  const rows = [];
  for (let page = 1; page <= 50; page++) {
    const result = await read(path, new URLSearchParams({ page: String(page), per_page: '100' }));
    rows.push(...result[key]);
    if (!result.links?.next) return rows;
  }
  throw new Error('Cliniko list is too large.');
};
const choice = (row, name) => ({ id: recordId(row), name: String(name || 'Unnamed record') });

export const inspectCliniko = config =>
  withClinikoSettings(config, async () => {
    const checks = [];
    const add = (label, status, detail) => checks.push({ detail, label, status });
    const options = { businesses: [], practitioners: [], services: [] };
    let connected = false;
    try {
      const [businesses, practitioners, services] = await Promise.all([
        list('businesses', 'businesses'),
        list('practitioners', 'practitioners'),
        list('appointment_types', 'appointment_types'),
      ]);
      connected = true;
      add(
        'Cliniko connection',
        'pass',
        'The API key can read businesses, practitioners and appointment types.',
      );
      options.businesses = businesses
        .filter(row => !row.archived_at)
        .map(row => choice(row, row.business_name));
      options.practitioners = practitioners
        .filter(row => row.active !== false)
        .map(row =>
          choice(
            row,
            row.display_name || [row.first_name, row.last_name].filter(Boolean).join(' '),
          ),
        );
      options.services = services
        .filter(row => !row.archived_at)
        .map(row => ({ ...choice(row, row.name), duration: row.duration_in_minutes }));
      if (!config.enabled) return { checks, connected, options, ready: true };
      const selectedBusiness = businesses.find(row => recordId(row) === config.business);
      const selectedPractitioner = practitioners.find(row => recordId(row) === config.practitioner);
      const selectedType = services.find(row => recordId(row) === config.service);
      if (!selectedBusiness || !selectedPractitioner || !selectedType) {
        add(
          'Discovery call assignment',
          'fail',
          'Choose a business, practitioner and appointment type from the lists.',
        );
        return { checks, connected, options, ready: false };
      }
      const [businessPractitioners, typePractitioners] = await Promise.all([
        list('businesses/' + config.business + '/practitioners', 'practitioners'),
        list('appointment_types/' + config.service + '/practitioners', 'practitioners'),
      ]);
      const assigned =
        businessPractitioners.some(row => recordId(row) === config.practitioner) &&
        typePractitioners.some(row => recordId(row) === config.practitioner);
      add(
        'Discovery call assignment',
        assigned ? 'pass' : 'fail',
        assigned
          ? 'The practitioner is assigned to the selected business and appointment type.'
          : 'Assign the practitioner to the selected business and appointment type in Cliniko.',
      );
      const enabled =
        selectedBusiness.show_in_online_bookings === true &&
        selectedPractitioner.active === true &&
        selectedPractitioner.show_in_online_bookings === true &&
        selectedType.show_in_online_bookings === true;
      add(
        'Online booking visibility',
        enabled ? 'pass' : 'fail',
        enabled
          ? 'Business, practitioner and appointment type are available for online bookings.'
          : 'Enable online bookings for the business, practitioner and appointment type.',
      );
      const duration = bookableType(selectedType, config);
      add(
        'Appointment duration',
        duration ? 'pass' : 'fail',
        'The selected type must be an individual, non-prepaid appointment reserving ' +
          (config.callMinutes + config.adminMinutes) +
          ' minutes. Cliniko currently reserves ' +
          selectedType.duration_in_minutes +
          ' minutes.',
      );
      const confirmation = Boolean(selectedType.appointment_confirmation_template_ids?.length);
      add(
        'Confirmation email',
        confirmation ? 'pass' : 'fail',
        confirmation
          ? 'A confirmation template is assigned. Include the cancellation link and keep discovery call confirmations and reminders generic if practitioner names should remain private.'
          : 'Assign a booking confirmation email template in Cliniko.',
      );
      try {
        const { online_bookings: booking } = await read('settings');
        const unlimited = booking?.max_appointments_per_day_segment === 0;
        add(
          'Online booking limits',
          unlimited ? 'pass' : 'warning',
          unlimited
            ? 'All available appointment times can be returned.'
            : 'The practice-wide segment limit restricts how many times are displayed.',
        );
        add(
          'Booking notice and cancellation',
          'pass',
          'Advance notice: ' +
            (booking?.min_hours_advance_required_to_book ?? 'unknown') +
            ' hours. Booking horizon: ' +
            (booking?.allow_bookings_days_in_advance ?? 'unknown') +
            ' days. Cancellation notice: ' +
            (booking?.min_hours_notice_for_patient_cancellation ?? 'unknown') +
            ' hours.',
        );
      } catch {
        add(
          'Online booking limits',
          'warning',
          'The API key cannot read practice settings. Check these in Cliniko.',
        );
      }
      if (assigned && enabled && duration) {
        const today = londonDay.format(new Date());
        const end = new Date(Date.parse(today) + 6 * 86400000).toISOString().slice(0, 10);
        try {
          const slots = await bookingTimes(
            config.business,
            config.practitioner,
            config.service,
            today,
            end,
          );
          add(
            'Availability',
            slots.length ? 'pass' : 'warning',
            slots.length
              ? slots.length + ' available times in the next seven days.'
              : 'No available times in the next seven days. Check the schedule and advance notice.',
          );
        } catch {
          add('Availability', 'fail', 'Cliniko could not return live availability.');
        }
      }
      return { checks, connected, options, ready: !checks.some(check => check.status === 'fail') };
    } catch (error) {
      add(
        'Cliniko connection',
        'fail',
        error.status === 401
          ? 'Cliniko rejected the API key.'
          : error.status === 403
            ? 'The API key does not have the required permissions.'
            : 'Could not complete the Cliniko check.',
      );
      return { checks, connected, options, ready: false };
    }
  });
