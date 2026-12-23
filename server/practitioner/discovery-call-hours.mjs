import { recordId } from './cliniko-records.mjs';
import {
  assignedPractitioner,
  appointmentStatus,
  sourceOf,
  validAppointment,
} from './discovery-call-cliniko.mjs';

export const discoveryWorkEntry = (row, accountId, sources, metadata, awaitingReview = false) => {
  const source = sources.get(sourceOf(row));
  const status = appointmentStatus(row);
  if (
    !source ||
    !validAppointment(row) ||
    (status !== 'attended' && !(awaitingReview && status === 'awaiting-attendance')) ||
    assignedPractitioner(row, source) !== accountId
  )
    return null;
  return {
    adminMinutes: Number(metadata?.admin_minutes ?? source.adminMinutes),
    discovery: true,
    id: recordId(row),
    minutes: Number(metadata?.contact_minutes ?? source.callMinutes),
    starts: row.starts_at,
  };
};
