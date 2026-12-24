import { recordAuditEvent } from './audit-events.mjs';
import { readBusinessSettings } from './business-details.mjs';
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
  transaction(async connection => {
    const inserted = await insertIfNew(
      'INSERT INTO contact_messages (id, name, email, message, received) VALUES (?, ?, ?, ?, ?)',
      [id, name, email, message, now()],
      connection,
    );
    if (inserted && (await readBusinessSettings(connection)).contactNotifications) {
      await execute(
        'INSERT INTO contact_notifications (id, due) VALUES (?, ?)',
        [id, Date.now()],
        connection,
      );
    }
    return inserted;
  });

export const pendingContactMessages = () =>
  execute(
    'SELECT id, name, email, message, received FROM contact_messages WHERE handled IS NULL ORDER BY received, id LIMIT 50',
  );

export const pendingContactCount = async () =>
  Number((await one('SELECT COUNT(*) AS total FROM contact_messages WHERE handled IS NULL')).total);

export const handledContactMessages = async page => {
  const pageSize = 25;
  const rows = await execute(
    `SELECT m.id, m.name, m.email, m.message, m.received, m.handled,
       CASE WHEN a.actor='original-admin' THEN 'Administrator'
            WHEN a.actor LIKE 'practitioner:%' THEN COALESCE(p.name, 'Former practitioner')
            ELSE NULL END AS handledBy
     FROM contact_messages m
     LEFT JOIN portal_audit_events a ON a.id=(SELECT MAX(ev.id) FROM portal_audit_events ev
       WHERE ev.target_id=m.id AND ev.action='handle-contact-message')
     LEFT JOIN practitioner_portal_accounts p ON a.actor=CONCAT('practitioner:', p.id)
     WHERE m.handled IS NOT NULL ORDER BY m.handled DESC, m.id DESC LIMIT ? OFFSET ?`,
    [pageSize + 1, (page - 1) * pageSize],
  );
  return { hasNext: rows.length > pageSize, messages: rows.slice(0, pageSize) };
};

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
