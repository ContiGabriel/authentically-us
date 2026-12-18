import { recordAuditEvent } from './audit-events.mjs';
import { database, transaction } from './database.mjs';

const now = () => new Date().toISOString();

const execute = async (sql, params, connection = database()) => {
  const [result] = await connection.execute(sql, params);
  return result;
};

const one = async (sql, params) => (await execute(sql, params))[0];
const insertIfNew = async (sql, params, connection) => {
  try {
    await execute(sql, params, connection);
    return true;
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') throw error;
    return false;
  }
};

export const storeContactMessage = ({ email, id, message, name }) =>
  insertIfNew(
    'INSERT INTO contact_messages (id, name, email, message, received) VALUES (?, ?, ?, ?, ?)',
    [id, name, email, message, now()],
  );

export const pendingContactMessages = () =>
  execute(
    'SELECT id, name, email, message, received FROM contact_messages WHERE handled IS NULL ORDER BY received, id LIMIT 50',
  );

export const pendingContactCount = async () =>
  Number((await one('SELECT COUNT(*) AS total FROM contact_messages WHERE handled IS NULL')).total);

export const markContactHandled = (id, actor, authorise) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return false;
    const result = await execute(
      'UPDATE contact_messages SET handled = ? WHERE id = ? AND handled IS NULL',
      [now(), id],
      connection,
    );
    if (result.affectedRows)
      await recordAuditEvent(connection, { action: 'handle-contact-message', actor, target: id });
    return true;
  });

export const claimBooking = async (id, fingerprint) => {
  const inserted = await insertIfNew(
    'INSERT INTO booking_requests (id, fingerprint) VALUES (?, ?)',
    [id, fingerprint],
  );
  if (inserted) return { acquired: true };
  return (
    (await one('SELECT fingerprint, appointment, starts FROM booking_requests WHERE id = ?', [
      id,
    ])) ?? { acquired: false }
  );
};

export const clearUnstartedBooking = id =>
  execute('DELETE FROM booking_requests WHERE id = ? AND appointment IS NULL', [id]);

export const finishBooking = (id, appointment, starts) =>
  execute('UPDATE booking_requests SET appointment = ?, starts = ? WHERE id = ?', [
    appointment,
    starts,
    id,
  ]);
