import { linkId } from '../appointment-availability.mjs';
import { withClinikoSettings } from '../cliniko.mjs';
import { readClinikoSettings } from '../discovery-booking-config.mjs';
import { practitionerAccounts } from '../practitioner-store.mjs';
import { appointments, recordId } from './cliniko-records.mjs';
import { isDiscoveryAppointment } from './discovery-call-cliniko.mjs';
import { discoveryWorkEntry } from './discovery-call-hours.mjs';
import { discoverySources, listAssignments } from './discovery-call-store.mjs';
import { eligible } from './placement-appointments.mjs';
import { captureWorkEntry, lastWorkSync, saveWorkSync } from './work-hours-store.mjs';

const interval = 10 * 60_000;
const overlap = 30 * 86400000;
const pending = new Map();
const attempts = new Map();
const refreshes = new Map();

export const workCandidate = (row, accountId, sources, metadata) => {
  if (row.deleted_at || row.did_not_arrive || linkId(row.practitioner) !== accountId) return null;
  const entry = isDiscoveryAppointment(row, sources)
    ? discoveryWorkEntry(row, accountId, sources, metadata, true)
    : eligible(row, accountId, '1970-01-01');
  if (!entry) return null;
  const contactMinutes = entry.minutes;
  const adminMinutes = entry.adminMinutes ?? (contactMinutes === 50 ? 10 : 0);
  if (
    ![contactMinutes, adminMinutes].every(value => Number.isInteger(value) && value >= 0) ||
    contactMinutes + adminMinutes > 1440 ||
    contactMinutes + adminMinutes === 0
  )
    return null;
  return {
    activity: entry.discovery ? 'Discovery call' : 'Client contact',
    adminMinutes,
    contactMinutes,
    id: entry.id,
    sourceAttended: row.patient_arrived === true,
    starts: new Date(entry.starts).toISOString(),
  };
};

export const importWorkHours = (id, config, start, end) =>
  withClinikoSettings(config, async () => {
    const sources = await discoverySources(config);
    const scan = async (from, to) => {
      for (let page = 1; page <= 200; page++) {
        const { hasNext, rows } = await appointments(id, String(page), from, to);
        const metadata = await listAssignments(
          rows.filter(row => isDiscoveryAppointment(row, sources)).map(recordId),
        );
        for (const row of rows) {
          const entry = workCandidate(row, id, sources, metadata.get(recordId(row)));
          if (entry && entry.starts >= from && entry.starts < to) await captureWorkEntry(id, entry);
        }
        if (!hasNext) return;
      }
      // Large histories can exceed a single paginated request range. Split the
      // period without advancing the checkpoint until both halves are complete.
      const length = Date.parse(to) - Date.parse(from);
      if (length <= 86400000) throw new Error('Work hours import exceeded its paging limit.');
      const middle = new Date(Date.parse(from) + Math.floor(length / 2)).toISOString();
      await scan(middle, to);
      await scan(from, middle);
    };
    await scan(start, end);
  });

// First synchronisation captures completed historical appointments, then each pass
// revisits recent records and catches up from the last successful scan after downtime.
// The persisted checkpoint advances only after the complete scan succeeds.
export const syncWorkHours = async (id, config) => {
  if (!config?.setupComplete)
    return { lastSyncedAt: await lastWorkSync(id), status: 'disconnected' };
  if (pending.has(id)) return pending.get(id);
  const action = (async () => {
    const lastSyncedAt = await lastWorkSync(id);
    const now = Date.now();
    if (lastSyncedAt && now - Date.parse(lastSyncedAt) < interval)
      return { lastSyncedAt, status: 'synced' };
    const previous = attempts.get(id);
    if (previous && now - previous.at < interval) return { lastSyncedAt, status: 'delayed' };
    attempts.set(id, { at: now });
    const end = new Date(now).toISOString();
    try {
      const start = lastSyncedAt
        ? new Date(Date.parse(lastSyncedAt) - overlap).toISOString()
        : '1970-01-01T00:00:00.000Z';
      await importWorkHours(id, config, start, end);
      await saveWorkSync(id, end);
      attempts.delete(id);
      return { lastSyncedAt: end, status: 'synced' };
    } catch {
      return { lastSyncedAt, status: 'delayed' };
    }
  })();
  pending.set(id, action);
  try {
    return await action;
  } finally {
    pending.delete(id);
  }
};

export const refreshWorkHours = async (id, config, from, to) => {
  if (!config?.setupComplete)
    return { lastSyncedAt: await lastWorkSync(id), status: 'disconnected' };
  if (pending.has(id)) return pending.get(id);
  const now = Date.now();
  const recent = refreshes.get(id);
  if (recent && now - recent.at < 30_000) return recent.result;
  const action = (async () => {
    try {
      const start = new Date(Date.parse(from) - 86400000).toISOString();
      const end = new Date(Math.min(Date.parse(to) + 2 * 86400000, now)).toISOString();
      if (start < end) await importWorkHours(id, config, start, end);
      return { lastSyncedAt: await lastWorkSync(id), status: 'synced' };
    } catch {
      return { lastSyncedAt: await lastWorkSync(id), status: 'delayed' };
    }
  })();
  pending.set(id, action);
  try {
    const result = await action;
    refreshes.set(id, { at: now, result });
    return result;
  } finally {
    pending.delete(id);
  }
};

export const startWorkHoursSync = () => {
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      const config = await readClinikoSettings();
      if (!config.setupComplete) return;
      for (const account of await practitionerAccounts()) {
        if (account.role === 'practitioner' && account.active && !account.disabled) {
          const result = await syncWorkHours(account.id, config);
          if (result.status === 'delayed')
            console.warn('Work hours synchronisation delayed; the next scan will retry.');
        }
      }
    } catch {
      console.warn('Work hours synchronisation unavailable; the next scan will retry.');
    } finally {
      running = false;
    }
  };
  const timer = setInterval(() => void run(), interval);
  timer.unref();
  void run();
};
