import { isManualWorkId } from '../../src/services/manualWorkHours.ts';
import { londonDay } from '../appointment-availability.mjs';
import { database, transaction } from '../database.mjs';
import { randomUUID } from 'node:crypto';

const columns = `appointment AS id, starts, work_date AS date, activity, source_attended AS sourceAttended,
  original_contact AS originalContactMinutes, original_admin AS originalAdminMinutes,
  contact_minutes AS contactMinutes, admin_minutes AS adminMinutes, status, imported_at AS importedAt,
  reviewed_at AS reviewedAt, revision, changes`;

// A Cliniko appointment is captured once. Subsequent synchronisation cannot overwrite
// the practitioner, date, original durations or any of their review decisions.
export const captureWorkEntry = async (id, entry, connection = database()) => {
  await connection.execute(
    `INSERT INTO practitioner_work_hours
      (appointment, practitioner, starts, work_date, activity, source_attended, original_contact,
       original_admin, contact_minutes, admin_minutes, imported_at, revision, changes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]')
      ON DUPLICATE KEY UPDATE appointment=appointment`,
    [
      entry.id,
      id,
      entry.starts,
      londonDay.format(new Date(entry.starts)),
      entry.activity,
      entry.sourceAttended,
      entry.contactMinutes,
      entry.adminMinutes,
      entry.contactMinutes,
      entry.adminMinutes,
      new Date().toISOString(),
      randomUUID(),
    ],
  );
};

const normalise = row => ({
  ...row,
  changes: typeof row.changes === 'string' ? JSON.parse(row.changes) : row.changes,
  sourceAttended: Boolean(row.sourceAttended),
});
export const workEntries = async (id, from = '1970-01-01', to = '9999-12-31') => {
  const [rows] = await database().execute(
    `SELECT ${columns} FROM practitioner_work_hours WHERE practitioner=?
      AND (status='pending' OR work_date BETWEEN ? AND ?) ORDER BY starts DESC, appointment DESC`,
    [id, from, to],
  );
  return rows.map(normalise);
};

export const confirmedWorkEntries = async (id, from, to) => {
  const [rows] = await database().execute(
    `SELECT ${columns} FROM practitioner_work_hours WHERE practitioner=? AND status='confirmed'
      AND work_date BETWEEN ? AND ? ORDER BY starts, appointment`,
    [id, from, to],
  );
  return rows.map(normalise);
};

const manualStart = date => date + 'T12:00:00.000Z';

export const addManualWorkEntry = (id, input, authorise) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const { activity, adminMinutes, contactMinutes, date } = input;
    const at = new Date().toISOString();
    const initial = { activity, adminMinutes, contactMinutes, date, status: 'confirmed' };
    try {
      await connection.execute(
        `INSERT INTO practitioner_work_hours
          (appointment, practitioner, starts, work_date, activity, source_attended, original_contact,
           original_admin, contact_minutes, admin_minutes, status, imported_at, reviewed_at, revision, changes)
          VALUES (?, ?, ?, ?, ?, FALSE, ?, ?, ?, ?, 'confirmed', ?, ?, ?, ?)`,
        [
          input.id,
          id,
          manualStart(date),
          date,
          activity,
          contactMinutes,
          adminMinutes,
          contactMinutes,
          adminMinutes,
          at,
          at,
          randomUUID(),
          JSON.stringify([{ at, from: null, to: initial }]),
        ],
      );
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') throw error;
      const [[record]] = await connection.execute(
        `SELECT ${columns} FROM practitioner_work_hours WHERE appointment=? AND practitioner=? FOR UPDATE`,
        [input.id, id],
      );
      const logged = record && normalise(record).changes[0]?.to;
      if (!logged || !Object.entries(initial).every(([key, value]) => logged[key] === value))
        return 'changed';
    }
    return 'saved';
  });

export const pendingWorkCount = async id => {
  const [[row]] = await database().execute(
    "SELECT COUNT(*) AS total FROM practitioner_work_hours WHERE practitioner=? AND status='pending'",
    [id],
  );
  return Number(row.total);
};

export const lastWorkSync = async id => {
  const [[row]] = await database().execute(
    'SELECT last_synced_at FROM practitioner_work_hours_sync WHERE practitioner=?',
    [id],
  );
  return row?.last_synced_at ?? null;
};

export const saveWorkSync = async (id, timestamp) =>
  database().execute(
    `INSERT INTO practitioner_work_hours_sync (practitioner, last_synced_at) VALUES (?, ?)
   ON DUPLICATE KEY UPDATE last_synced_at=GREATEST(last_synced_at, ?)`,
    [id, timestamp, timestamp],
  );

export const reviewWorkEntry = (id, input, authorise) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const [[record]] = await connection.execute(
      `SELECT ${columns} FROM practitioner_work_hours WHERE appointment=? AND practitioner=? FOR UPDATE`,
      [input.id, id],
    );
    if (!record) return 'missing';
    if (record.revision !== input.revision) return 'changed';
    const row = normalise(record);
    const status = input.action === 'not-worked' ? 'not-worked' : 'confirmed';
    const contactMinutes = status === 'not-worked' ? row.contactMinutes : input.contactMinutes;
    const adminMinutes = status === 'not-worked' ? row.adminMinutes : input.adminMinutes;
    const manual = isManualWorkId(row.id);
    const activity =
      manual && status === 'confirmed' ? (input.activity ?? row.activity) : row.activity;
    const date = manual && status === 'confirmed' ? (input.date ?? row.date) : row.date;
    if (
      row.status === status &&
      row.contactMinutes === contactMinutes &&
      row.adminMinutes === adminMinutes &&
      row.activity === activity &&
      row.date === date
    )
      return 'saved';
    const at = new Date().toISOString();
    const changes = [
      ...row.changes,
      {
        at,
        from: {
          adminMinutes: row.adminMinutes,
          contactMinutes: row.contactMinutes,
          status: row.status,
          ...(manual && { activity: row.activity, date: row.date }),
        },
        to: { adminMinutes, contactMinutes, status, ...(manual && { activity, date }) },
      },
    ];
    await connection.execute(
      `UPDATE practitioner_work_hours SET status=?, contact_minutes=?, admin_minutes=?, activity=?, work_date=?, starts=?, reviewed_at=?,
      revision=?, changes=? WHERE appointment=? AND practitioner=?`,
      [
        status,
        contactMinutes,
        adminMinutes,
        activity,
        date,
        manual ? manualStart(date) : row.starts,
        at,
        randomUUID(),
        JSON.stringify(changes),
        input.id,
        id,
      ],
    );
    return 'saved';
  });
