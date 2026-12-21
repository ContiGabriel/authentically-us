import { linkId } from './appointment-availability.mjs';

const normalEmail = value => (typeof value === 'string' ? value.trim().toLowerCase() : '');
const idPattern = /^[1-9]\d{0,19}$/;

async function* listRecords(read, path, collection, filters) {
  for (let page = 1; page <= 50; page++) {
    const query = new URLSearchParams({ page: String(page), per_page: '100' });
    for (const filter of filters) query.append('q[]', filter);
    const result = await read(path, { query });
    if (!Array.isArray(result[collection])) throw new Error('Incomplete Cliniko lookup.');
    yield* result[collection];
    if (!result.links?.next) return;
  }
  throw new Error('Cliniko lookup exceeded its paging limit.');
}

export const existingDiscoveryBooking = async (read, email, service) => {
  const address = normalEmail(email);
  const patientIds = new Set();
  for await (const patient of listRecords(read, 'patients', 'patients', ['email:~' + address])) {
    if (normalEmail(patient.email) === address && idPattern.test(String(patient.id)))
      patientIds.add(String(patient.id));
  }
  const ids = [...patientIds];
  const appointments = new Map();
  const now = new Date();
  for (let offset = 0; offset < ids.length; offset += 50) {
    const batch = ids.slice(offset, offset + 50);
    const filters = [
      'patient_id:=' + batch.join(','),
      'appointment_type_id:=' + service,
      'starts_at:>=' + now.toISOString(),
    ];
    for await (const appointment of listRecords(
      read,
      'individual_appointments',
      'individual_appointments',
      filters,
    )) {
      if (
        patientIds.has(linkId(appointment.patient)) &&
        linkId(appointment.appointment_type) === service &&
        Date.parse(appointment.starts_at) >= now.getTime() &&
        !appointment.cancelled_at &&
        !appointment.archived_at &&
        !appointment.deleted_at &&
        idPattern.test(String(appointment.id))
      )
        appointments.set(String(appointment.id), appointment);
    }
  }
  return { appointments: [...appointments.values()], patientIds: ids };
};
