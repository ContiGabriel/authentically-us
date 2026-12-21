import { linkId } from './appointment-availability.mjs';
import { clinikoRequest } from './cliniko.mjs';
import { activeAppointment, appointmentRevision } from './practitioner/discovery-call-cliniko.mjs';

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

export const replacementTarget = appointment => ({
  appointment: String(appointment.id),
  patient: linkId(appointment.patient),
  revision: appointmentRevision(appointment),
});

const readAppointment = async (read, id) => {
  try {
    return await read('individual_appointments/' + id, {
      query: new URLSearchParams({ 'q[]': 'cancelled_at:*' }),
    });
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
};

export const cancelReplacementTarget = async (read, target, eligibleIds, service) => {
  const current = await readAppointment(read, target.appointment);
  if (!current || !activeAppointment(current)) return true;
  if (
    String(current.id) !== target.appointment ||
    !eligibleIds.has(target.appointment) ||
    linkId(current.patient) !== target.patient ||
    linkId(current.appointment_type) !== service ||
    Date.parse(current.starts_at) < Date.now() ||
    appointmentRevision(current) !== target.revision
  )
    return false;

  try {
    const response = await clinikoRequest(
      'individual_appointments/' + target.appointment + '/cancel',
      {
        body: {
          apply_to_repeats: false,
          cancellation_note: 'Replaced by a discovery call rearranged online.',
          cancellation_reason: 50,
        },
        method: 'PATCH',
      },
    );
    await response.body?.cancel();
  } catch {
    // The request may have succeeded despite a connection failure. Verify before retrying.
  }
  const updated = await readAppointment(read, target.appointment);
  return !updated || !activeAppointment(updated);
};
