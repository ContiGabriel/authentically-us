import { linkId } from '../appointment-availability.mjs';
import { clinikoGet } from '../cliniko.mjs';
export const fromCliniko = async (path, params) => {
  const response = await clinikoGet(path, params);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Cliniko request failed.');
  }
  return response.json();
};

export const practitionerName = row =>
  String(row.display_name || [row.first_name, row.last_name].filter(Boolean).join(' ')).slice(
    0,
    220,
  );
export const recordId = row =>
  linkId(row) || (typeof row.id === 'string' || Number.isSafeInteger(row.id) ? String(row.id) : '');

export const appointments = async (id, page, start, end) => {
  const params = new URLSearchParams({
    page,
    per_page: '50',
    sort: end ? 'starts_at:desc' : 'starts_at',
  });
  params.append('q[]', 'practitioner_id:=' + id);
  params.append('q[]', 'starts_at:>=' + start);
  if (end) params.append('q[]', 'starts_at:<' + end);
  const data = await fromCliniko('individual_appointments', params);
  return {
    hasNext: Boolean(data.links?.next),
    rows: data.individual_appointments.filter(row => linkId(row.practitioner) === id),
  };
};
