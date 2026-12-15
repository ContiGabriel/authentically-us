import { database } from './database.mjs';
import { randomUUID } from 'node:crypto';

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

// SQLite's NOCASE collation compared only ASCII letters.
export const caseInsensitiveEmailKey = email =>
  email.replace(/[A-Z]/g, letter => letter.toLowerCase());

export const storeContactMessage = ({ email, id, message, name }) =>
  insertIfNew(
    'INSERT INTO contact_messages (id, name, email, message, received) VALUES (?, ?, ?, ?, ?)',
    [id, name, email, message, now()],
  );

export const pendingContactMessages = () =>
  execute(
    'SELECT id, name, email, message, received FROM contact_messages WHERE handled IS NULL ORDER BY received, id LIMIT 50',
  );

export const markContactHandled = id =>
  execute('UPDATE contact_messages SET handled = ? WHERE id = ? AND handled IS NULL', [now(), id]);

export const storeNewsletterSignup = ({ email, name }) =>
  insertIfNew(
    'INSERT INTO newsletter_subscribers (email_key, email, name, consented_at, consent_version) VALUES (?, ?, ?, ?, ?)',
    [caseInsensitiveEmailKey(email), email, name, now(), 'newsletter-v1'],
  );

export const newsletterSubscriberCount = async () =>
  Number((await one('SELECT COUNT(*) AS total FROM newsletter_subscribers')).total);

export const newsletterSubscribers = () =>
  execute(
    'SELECT name, email, consented_at, consent_version FROM newsletter_subscribers ORDER BY consented_at, email',
  );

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

export const saveGuestWaitlist = (contact, details) =>
  insertIfNew(
    'INSERT INTO guest_waitlist_requests (id, email, email_key, requested, details) VALUES (?, ?, ?, ?, ?)',
    [
      randomUUID(),
      contact.email,
      caseInsensitiveEmailKey(contact.email),
      now(),
      JSON.stringify({ ...details, ...contact }),
    ],
  );

export const pendingWaitlistRequests = async () => {
  const rows = await execute(
    "SELECT id, 'guest' AS kind, requested, details FROM guest_waitlist_requests ORDER BY requested, id",
  );
  return rows.map(row => ({ ...row, details: row.details ? JSON.parse(row.details) : null }));
};

export const closeWaitlistRequest = async (id, revision) =>
  (
    await execute('DELETE FROM guest_waitlist_requests WHERE id = ? AND requested = ?', [
      id,
      revision,
    ])
  ).affectedRows > 0;
