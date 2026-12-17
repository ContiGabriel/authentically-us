import { linkId, londonDay } from '../appointment-availability.mjs';
import { clinikoId } from '../practitioner-store.mjs';
import { recordId } from './cliniko-records.mjs';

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
