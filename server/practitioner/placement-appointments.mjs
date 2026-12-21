import { linkId, londonDay } from '../appointment-availability.mjs';
import { approvedHours, clinikoId, placementOverview } from '../practitioner-store.mjs';
import { appointments, recordId } from './cliniko-records.mjs';
import { isDiscoveryAppointment } from './discovery-call-cliniko.mjs';

export const day = 86_400_000;
export const bounds = (from, to) => [
  new Date(Date.parse(from) - day).toISOString(),
  new Date(Date.parse(to) + 2 * day).toISOString(),
];
export const isInRange = (starts, from, to) => {
  const date = londonDay.format(new Date(starts));
  return date >= from && date <= to;
};
export const eligible = (row, id, placementStart) => {
  const start = Date.parse(row.starts_at);
  const end = Date.parse(row.ends_at);
  const minutes = Math.floor((end - start) / 60_000);
  const appointment = recordId(row);
  if (
    linkId(row.practitioner) !== id ||
    !clinikoId.test(appointment) ||
    row.archived_at ||
    row.cancelled_at ||
    row.did_not_arrive ||
    !(end <= Date.now()) ||
    !(minutes > 0 && minutes <= 1440) ||
    londonDay.format(new Date(start)) < placementStart
  )
    return null;
  return {
    activity: 'Client contact',
    id: appointment,
    minutes,
    starts: new Date(start).toISOString(),
  };
};

export const placementTasks = async (from, to, discoverySources) => {
  const students = await placementOverview();
  const [start, end] = bounds(from, to);
  const studentIds = [];
  for (const student of students) {
    if (!student.active || student.disabled || student.placementStart > to) continue;
    const approved = new Set(
      (await approvedHours(student.id, start, end)).map(row => row.appointment),
    );
    for (let page = 1; page <= 200; page++) {
      const { hasNext, rows } = await appointments(student.id, String(page), start, end);
      const pending = rows.some(row => {
        if (isDiscoveryAppointment(row, discoverySources)) return false;
        const entry = eligible(row, student.id, student.placementStart);
        return entry && !approved.has(entry.id) && isInRange(entry.starts, from, to);
      });
      if (pending) {
        studentIds.push(student.id);
        break;
      }
      if (!hasNext) break;
      if (page === 200) throw new Error('Placement task range exceeds paging limit.');
    }
  }
  return { studentCount: studentIds.length, studentIds };
};
