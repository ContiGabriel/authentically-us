import { linkId } from '../appointment-availability.mjs';
import { clinikoRequest } from '../cliniko.mjs';
import { validClinikoId } from '../discovery-booking-config.mjs';
import { fromCliniko, recordId } from './cliniko-records.mjs';
import { createHash } from 'node:crypto';

export const sourceOf = row => linkId(row.appointment_type);
export const activeAppointment = row => !row.archived_at && !row.deleted_at && !row.cancelled_at;
export const validAppointment = row =>
  validClinikoId.test(recordId(row)) &&
  Number.isFinite(Date.parse(row.starts_at)) &&
  Date.parse(row.ends_at) > Date.parse(row.starts_at);
export const isDiscoveryAppointment = (row, sources) => sources.has(sourceOf(row));
export const assignedPractitioner = (row, source) =>
  linkId(row.practitioner) === source.practitioner ? null : (linkId(row.practitioner) ?? null);

// Detect a clinician or appointment change made directly in Cliniko since the list loaded.
export const appointmentRevision = row =>
  createHash('sha256')
    .update(
      JSON.stringify([
        recordId(row),
        linkId(row.practitioner),
        sourceOf(row),
        row.starts_at,
        row.ends_at,
        row.updated_at,
        row.cancelled_at,
        row.archived_at,
        row.deleted_at,
        row.did_not_arrive,
        row.patient_arrived,
        row.notes,
      ]),
    )
    .digest('hex');

const marker = id => '[AU discovery assignment ' + id + '] ';
export const hasLegacyAssignmentNote = (notes, id) =>
  String(notes ?? '')
    .split(/\r?\n/)
    .some(line => line.startsWith(marker(id)));

export const removeLegacyAssignmentNote = (notes, id) => {
  const original = typeof notes === 'string' ? notes : '';
  if (!hasLegacyAssignmentNote(original, id)) return original;
  return original
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter(line => !line.startsWith(marker(id)))
    .join('\n')
    .trimEnd();
};

export const appointmentStatus = row => {
  if (!activeAppointment(row)) return 'cancelled';
  if (row.did_not_arrive) return 'did-not-attend';
  if (Date.parse(row.ends_at) <= Date.now())
    return row.patient_arrived === true ? 'attended' : 'awaiting-attendance';
  return 'upcoming';
};

export const getCall = async (id, sources) => {
  const query = new URLSearchParams({ 'q[]': 'cancelled_at:*' });
  const row = await fromCliniko('individual_appointments/' + id, query);
  return recordId(row) === id && validAppointment(row) && isDiscoveryAppointment(row, sources)
    ? row
    : null;
};

export const practitionerHasConflict = async (row, practitioner) => {
  for (let page = 1; page <= 50; page++) {
    const query = new URLSearchParams({ page: String(page), per_page: '100' });
    query.append('q[]', 'practitioner_id:=' + practitioner);
    query.append('q[]', 'starts_at:<' + new Date(row.ends_at).toISOString());
    query.append('q[]', 'ends_at:>' + new Date(row.starts_at).toISOString());
    const data = await fromCliniko('bookings', query);
    if (!Array.isArray(data.bookings)) throw new Error('Incomplete calendar lookup.');
    if (
      data.bookings.some(
        booking =>
          linkId(booking.practitioner) === practitioner &&
          activeAppointment(booking) &&
          !booking.did_not_arrive &&
          (recordId(booking) !== recordId(row) || sourceOf(booking) !== sourceOf(row)) &&
          Date.parse(booking.starts_at) < Date.parse(row.ends_at) &&
          Date.parse(booking.ends_at) > Date.parse(row.starts_at),
      )
    )
      return true;
    if (!data.links?.next) return false;
  }
  throw new Error('Calendar lookup exceeded its paging limit.');
};

export const transferDiscoveryCall = async (row, practitioner, sources) => {
  const id = recordId(row);
  const notes = hasLegacyAssignmentNote(row.notes, id)
    ? removeLegacyAssignmentNote(row.notes, id)
    : undefined;
  const matches = updated =>
    updated &&
    recordId(updated) === id &&
    linkId(updated.practitioner) === practitioner &&
    activeAppointment(updated) &&
    sourceOf(updated) === sourceOf(row) &&
    linkId(updated.patient) === linkId(row.patient) &&
    linkId(updated.business) === linkId(row.business) &&
    Date.parse(updated.starts_at) === Date.parse(row.starts_at) &&
    Date.parse(updated.ends_at) === Date.parse(row.ends_at) &&
    (notes === undefined || !hasLegacyAssignmentNote(updated.notes, id));
  try {
    const response = await clinikoRequest('individual_appointments/' + id, {
      body: { practitioner_id: practitioner, ...(notes !== undefined && { notes }) },
      method: 'PATCH',
    });
    if (response.ok) {
      const updated = await response.json();
      if (matches(updated)) return true;
    } else await response.body?.cancel();
  } catch {
    // Cliniko may have applied a change before the network response failed.
  }
  try {
    return Boolean(matches(await getCall(id, sources)));
  } catch {
    return false;
  }
};
