import { recordAuditEvent } from './audit-events.mjs';
import { database } from './database.mjs';

export const withBookingLock = async action => {
  const connection = await database().getConnection();
  const lock = 'authentically-us:discovery-booking';
  let acquired = false;
  let reusable = true;
  try {
    const [[row]] = await connection.execute('SELECT GET_LOCK(?, 0) AS acquired', [lock]);
    acquired = row.acquired === 1;
    if (!acquired) return null;
    return await action(connection);
  } finally {
    if (acquired) {
      try {
        await connection.execute('SELECT RELEASE_LOCK(?)', [lock]);
      } catch {
        reusable = false;
        connection.destroy();
      }
    }
    if (reusable) connection.release();
  }
};

export const findBooking = async (connection, id) => {
  const [[record]] = await connection.execute(
    'SELECT fingerprint, state, patient, appointment, starts, ends FROM discovery_booking_requests WHERE id=?',
    [id],
  );
  return record;
};

export const legacyBooking = async (connection, id) => {
  const [[record]] = await connection.execute('SELECT id FROM booking_requests WHERE id=?', [id]);
  return Boolean(record);
};

export const beginBooking = (connection, id, fingerprint, starts, ends) =>
  connection.execute(
    "INSERT INTO discovery_booking_requests (id, fingerprint, starts, ends, state) VALUES (?,?,?,?,'new')",
    [id, fingerprint, starts, ends],
  );

export const updateBooking = (connection, id, state, patient = null, appointment = null) =>
  connection.execute(
    'UPDATE discovery_booking_requests SET state=?, patient=COALESCE(?,patient), appointment=COALESCE(?,appointment) WHERE id=?',
    [state, patient, appointment, id],
  );

export const saveReplacementTargets = async (connection, id, targets) => {
  for (const target of targets)
    await connection.execute(
      'INSERT INTO discovery_booking_replacements (request_id, appointment, patient, revision) VALUES (?,?,?,?)',
      [id, target.appointment, target.patient, target.revision],
    );
};

export const replacementTargets = async (connection, id) => {
  const [rows] = await connection.execute(
    'SELECT appointment, patient, revision FROM discovery_booking_replacements WHERE request_id=? AND completed=FALSE',
    [id],
  );
  return rows;
};

export const completeReplacementTarget = (connection, id, appointment) =>
  connection.execute(
    'UPDATE discovery_booking_replacements SET completed=TRUE WHERE request_id=? AND appointment=?',
    [id, appointment],
  );

export const hasUncertainAppointment = async (connection, id, starts, ends) => {
  const [[row]] = await connection.execute(
    "SELECT id FROM discovery_booking_requests WHERE state='appointment-pending' AND id<>? AND starts<? AND ends>? LIMIT 1",
    [id, ends, starts],
  );
  return Boolean(row);
};

export const hasPendingPatientAppointment = async (connection, id, patients) => {
  if (!patients.length) return false;
  const placeholders = patients.map(() => '?').join(',');
  const [[row]] = await connection.execute(
    "SELECT id FROM discovery_booking_requests WHERE state IN ('appointment-pending','replacement-pending') AND id<>? AND ends>? AND patient IN (" +
      placeholders +
      ') LIMIT 1',
    [id, new Date().toISOString(), ...patients],
  );
  return Boolean(row);
};

export const hasUnconfirmedDiscoveryCall = async (connection, appointment, patient, starts) => {
  const [[row]] = await connection.execute(
    "SELECT id FROM discovery_booking_requests WHERE state IN ('appointment-pending','replacement-pending') AND (appointment=? OR (appointment IS NULL AND patient=? AND starts=?)) LIMIT 1",
    [appointment, patient, starts],
  );
  return Boolean(row);
};

export const uncertainBookingIntervals = async (starts, ends) => {
  const [rows] = await database().execute(
    "SELECT starts, ends FROM discovery_booking_requests WHERE state='appointment-pending' AND starts<? AND ends>?",
    [ends, starts],
  );
  return rows;
};

const needsReview =
  "state IN ('patient-pending','patient-created','appointment-pending','appointment-rejected','replacement-pending') AND updated_at <= CURRENT_TIMESTAMP - INTERVAL 90 SECOND";

export const bookingReviewCount = async () => {
  const [[row]] = await database().execute(
    'SELECT COUNT(*) AS total FROM discovery_booking_requests WHERE ' + needsReview,
  );
  return Number(row.total);
};

export const bookingReviewRows = async () => {
  const [rows] = await database().execute(
    'SELECT id, starts, state, patient, appointment FROM discovery_booking_requests WHERE ' +
      needsReview +
      ' ORDER BY updated_at, id LIMIT 50',
  );
  return rows;
};

export const markBookingReviewed = (id, actor, authorise) =>
  withBookingLock(async connection => {
    await connection.beginTransaction();
    try {
      if (!(await authorise(connection))) {
        await connection.rollback();
        return 'forbidden';
      }
      const [result] = await connection.execute(
        "UPDATE discovery_booking_requests SET state='reviewed' WHERE id=? AND " + needsReview,
        [id],
      );
      if (result.affectedRows)
        await recordAuditEvent(connection, {
          action: 'review-discovery-booking',
          actor,
          target: id,
        });
      await connection.commit();
      return 'saved';
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  });
