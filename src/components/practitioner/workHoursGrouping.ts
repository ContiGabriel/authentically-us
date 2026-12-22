import type { WorkEntry } from '../../services/practitionerPortal';

export const workTotals = (rows: WorkEntry[]) =>
  rows.reduce(
    (sum, row) => {
      if (row.status !== 'confirmed') return sum;
      return {
        admin: sum.admin + row.adminMinutes,
        contact: sum.contact + row.contactMinutes,
        discovery: sum.discovery + Number(row.activity === 'Discovery call'),
        sessions: sum.sessions + 1,
      };
    },
    { admin: 0, contact: 0, discovery: 0, sessions: 0 },
  );

export const workMonth = (date = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', {
    month: '2-digit',
    timeZone: 'Europe/London',
    year: 'numeric',
  }).format(date);
export const weekStart = (date: string) => {
  const day = new Date(date + 'T00:00:00Z');
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
};
export const groupWorkEntries = (rows: WorkEntry[], key: (row: WorkEntry) => string) => {
  const groups = new Map<string, WorkEntry[]>();
  for (const row of rows) {
    const value = key(row);
    const entries = groups.get(value) ?? [];
    entries.push(row);
    groups.set(value, entries);
  }
  return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a));
};
