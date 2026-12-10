import { verifyFactor } from './auth-guards.mjs';
import { database, transaction } from './database.mjs';
import { createHash, createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const newSalt = () => 'v2:' + randomBytes(16).toString('base64url');
const derivePassword = (password, salt) => salt.startsWith('v2:')
  ? derive(password, Buffer.from(salt.slice(3), 'base64url'), 64, { maxmem: 64 * 1024 * 1024, N: 32768, p: 3, r: 8 })
  : derive(password, salt, 64);
const dummySalt = newSalt();
const hash = value => createHash('sha256').update(value).digest('hex');
const patientId = /^[1-9]\d{0,19}$/;
const sessionToken = /^[a-f0-9]{64}$/;
const waitlistRevision = "COALESCE(JSON_UNQUOTE(JSON_EXTRACT(details, '$.revision')), requested)";
const now = () => new Date().toISOString();

const execute = async (sql, params, connection = database()) => {
  const [result] = await connection.execute(sql, params);
  return result;
};

const one = async (sql, params, connection) =>
  (await execute(sql, params, connection))[0];

const insertIfNew = async (sql, params, connection) => {
  try {
    await execute(sql, params, connection);
    return true;
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') throw error;
    return false;
  }
};

// SQLite's NOCASE collation compared only ASCII letters. Keep existing uniqueness semantics.
export const caseInsensitiveEmailKey = email => email.replace(/[A-Z]/g, letter => letter.toLowerCase());

export const issuePatientInvite = async (patient, email) => {
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!patientId.test(patient) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const token = randomBytes(32).toString('hex');
  await execute(
    'INSERT INTO patient_invites (patient, email, token, expires) VALUES (?, ?, ?, ?) ' +
    'ON DUPLICATE KEY UPDATE email = ?, token = ?, expires = ?',
    [patient, email, hash(token), Date.now() + 900_000, email, hash(token), Date.now() + 900_000],
  );
  return { email, invite: token };
};

export const revokePatientInvite = patient =>
  execute('DELETE FROM patient_invites WHERE patient = ?', [patient]);

export const authenticate = async ({ email, password }, invite, registering) => {
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  email = email.trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < (registering ? 15 : 12) ||
    password.length > 128
  ) return null;

  if (registering) {
    if (typeof invite !== 'string' || !sessionToken.test(invite)) return null;
    return transaction(async connection => {
      const claims = await one(
        'SELECT patient, email, expires FROM patient_invites WHERE token = ? FOR UPDATE',
        [hash(invite)], connection,
      );
      if (!claims || claims.email !== email || claims.expires <= Date.now()) return null;
      const salt = newSalt();
      const derived = await derivePassword(password, salt);
      const inserted = await insertIfNew(
        'INSERT INTO accounts (email, patient, salt, password) VALUES (?, ?, ?, ?)',
        [email, claims.patient, salt, derived.toString('hex')], connection,
      );
      if (!inserted) return null;
      await execute('DELETE FROM patient_invites WHERE patient = ?', [claims.patient], connection);
      return claims.patient;
    });
  }
  const account = await one(
    'SELECT patient, salt, password FROM accounts WHERE email = ?',
    [email],
  );
  const derived = await derivePassword(password, account?.salt || dummySalt);
  if (!account || !timingSafeEqual(derived, Buffer.from(account.password, 'hex'))) return null;
  if (await one('SELECT 1 FROM disabled_accounts WHERE patient = ?', [account.patient])) return null;
  if (!account.salt.startsWith('v2:')) {
    const salt = newSalt();
    const upgraded = await derivePassword(password, salt);
    await execute('UPDATE accounts SET salt = ?, password = ? WHERE email = ? AND salt = ? AND password = ?',
      [salt, upgraded.toString('hex'), email, account.salt, account.password]);
  }
  return account.patient;
};

export const createSession = async (owner, seconds, practitionerCredentials, factor) => {
  const created = Date.now();
  const token = randomBytes(32).toString('hex');
  await execute('DELETE FROM sessions WHERE expires <= ?', [created]);
  const insert = connection => execute(
    'INSERT INTO sessions (token, patient, expires) VALUES (?, ?, ?)',
    [hash(token), owner, created + seconds * 1000],
    connection,
  );
  if (patientId.test(owner)) {
    return transaction(async connection => {
      const account = await one('SELECT patient FROM accounts WHERE patient = ? FOR UPDATE', [owner], connection);
      if (!account || await one('SELECT 1 FROM disabled_accounts WHERE patient = ?', [owner], connection)) return null;
      await insert(connection);
      return token;
    });
  }
  if (practitionerCredentials) {
    return transaction(async connection => {
      const account = await one(
        'SELECT salt, password FROM practitioner_accounts WHERE practitioner = ? FOR UPDATE',
        [practitionerCredentials.practitioner],
        connection,
      );
      if (account?.salt !== practitionerCredentials.salt ||
        account?.password !== practitionerCredentials.password) return null;
      if (!await verifyFactor(connection, owner, factor)) return null;
      if (!account.salt.startsWith('v2:')) {
        const salt = newSalt();
        const upgraded = await derivePassword(practitionerCredentials.plaintext, salt);
        await execute('UPDATE practitioner_accounts SET salt = ?, password = ? WHERE practitioner = ?',
          [salt, upgraded.toString('hex'), practitionerCredentials.practitioner], connection);
      }
      await insert(connection);
      return token;
    });
  }
  return null;
};

const sessionOwner = async token => {
  if (!sessionToken.test(token || '')) return null;
  const session = await one(
    'SELECT patient FROM sessions WHERE token = ? AND expires > ? AND patient NOT IN (SELECT patient FROM disabled_accounts)',
    [hash(token), Date.now()],
  );
  return session?.patient ?? null;
};

export const sessionPatient = async token => {
  const owner = await sessionOwner(token);
  return patientId.test(owner || '') ? owner : null;
};

export const sessionPractitioner = async token =>
  /^practitioner2:([1-9]\d{0,19})$/.exec(await sessionOwner(token) || '')?.[1] ?? null;

export const registeredPractitioners = () =>
  execute('SELECT practitioner AS id, email FROM practitioner_accounts ORDER BY email');

const resetSignature = (payload, account) =>
  createHmac('sha256', Buffer.from(process.env.PATIENT_PORTAL_SECRET, 'hex'))
    .update('practitioner-reset:' + payload + '.' + account.salt + '.' + account.password)
    .digest('hex');

export const issuePractitionerReset = async id => {
  if (!/^[a-f0-9]{64}$/i.test(process.env.PATIENT_PORTAL_SECRET || '')) return null;
  const account = await one('SELECT salt, password FROM practitioner_accounts WHERE practitioner = ?', [id]);
  if (!account) return null;
  const payload = [id, Date.now() + 15 * 60_000, randomBytes(16).toString('hex')].join('.');
  return payload + '.' + resetSignature(payload, account);
};

export const resetPractitionerPassword = async (token, password) => {
  if (typeof token !== 'string' || typeof password !== 'string' ||
    password.length < 16 || password.length > 128 ||
    !/^[a-f0-9]{64}$/i.test(process.env.PATIENT_PORTAL_SECRET || '')) return false;
  const match = /^(([1-9]\d{0,19})\.(\d{13})\.[a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token);
  if (!match || Number(match[3]) <= Date.now()) return false;
  const [, payload, id, expires, signature] = match;
  return transaction(async connection => {
    const account = await one(
      'SELECT salt, password FROM practitioner_accounts WHERE practitioner = ? FOR UPDATE',
      [id],
      connection,
    );
    if (!account || Number(expires) <= Date.now() ||
      !timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(resetSignature(payload, account), 'hex'))) return false;
    const salt = newSalt();
    const derived = await derivePassword(password, salt);
    await execute('UPDATE practitioner_accounts SET salt = ?, password = ? WHERE practitioner = ?',
      [salt, derived.toString('hex'), id], connection);
    await execute('DELETE FROM sessions WHERE patient IN (?, ?)', [`practitioner:${id}`, `practitioner2:${id}`], connection);
    return true;
  });
};

export const practitionerAccount = async (email, password, practitioner) => {
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  email = email.trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 16 ||
    password.length > 128
  ) return null;
  if (practitioner) {
    const salt = newSalt();
    const derived = await derivePassword(password, salt);
    const inserted = await insertIfNew(
      'INSERT INTO practitioner_accounts (email, practitioner, salt, password) VALUES (?, ?, ?, ?)',
      [email, practitioner, salt, derived.toString('hex')],
    );
    return inserted ? practitioner : null;
  }
  const account = await one('SELECT practitioner, salt, password FROM practitioner_accounts WHERE email = ?', [email]);
  const derived = await derivePassword(password, account?.salt || dummySalt);
  return account && timingSafeEqual(derived, Buffer.from(account.password, 'hex')) ? account : null;
};

export const revokeSession = async token => {
  if (sessionToken.test(token || '')) await execute('DELETE FROM sessions WHERE token = ?', [hash(token)]);
};

export const requestChange = (patient, { id, start }) =>
  execute(
    'INSERT INTO change_requests (appointment, patient, starts, requested) VALUES (?, ?, ?, ?) ' +
    'ON DUPLICATE KEY UPDATE requested = IF(patient <> ? OR starts <> ?, ?, requested), patient = ?, starts = ?',
    [id, patient, start, now(), patient, start, now(), patient, start],
  );

export const changeRequests = () =>
  execute('SELECT appointment, patient, starts, requested FROM change_requests ORDER BY requested');

export const closeChangeRequest = async (appointment, starts = null) => {
  const result = starts === null
    ? await execute('DELETE FROM change_requests WHERE appointment = ?', [appointment])
    : await execute('DELETE FROM change_requests WHERE appointment = ? AND starts = ?', [appointment, starts]);
  return result.affectedRows;
};

export const patientAccounts = () =>
  execute('SELECT email, patient, patient IN (SELECT patient FROM disabled_accounts) AS disabled FROM accounts ORDER BY email');

export const patientAccountEmail = async patient =>
  (await one('SELECT email FROM accounts WHERE patient = ?', [patient]))?.email;

export const setPatientDisabled = (patient, disabled) => transaction(async connection => {
  if (!await one('SELECT patient FROM accounts WHERE patient = ? FOR UPDATE', [patient], connection)) return false;
  if (disabled) {
    await insertIfNew('INSERT INTO disabled_accounts (patient) VALUES (?)', [patient], connection);
    await execute('DELETE FROM sessions WHERE patient = ?', [patient], connection);
  } else {
    await execute('DELETE FROM disabled_accounts WHERE patient = ?', [patient], connection);
  }
  return true;
});

export const storeContactMessage = ({ email, id, message, name }) =>
  insertIfNew(
    'INSERT INTO contact_messages (id, name, email, message, received) VALUES (?, ?, ?, ?, ?)',
    [id, name, email, message, now()],
  );

export const pendingContactMessages = () =>
  execute('SELECT id, name, email, message, received FROM contact_messages WHERE handled IS NULL ORDER BY received, id LIMIT 50');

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
  execute('SELECT name, email, consented_at, consent_version FROM newsletter_subscribers ORDER BY consented_at, email');

export const patientChangeRequests = patient =>
  execute('SELECT appointment, starts FROM change_requests WHERE patient = ?', [patient]);

export const claimBooking = async (id, fingerprint) => {
  const inserted = await insertIfNew('INSERT INTO booking_requests (id, fingerprint) VALUES (?, ?)', [id, fingerprint]);
  if (inserted) return { acquired: true };
  return await one('SELECT fingerprint, appointment, starts FROM booking_requests WHERE id = ?', [id]) ?? { acquired: false };
};

export const clearUnstartedBooking = id =>
  execute('DELETE FROM booking_requests WHERE id = ? AND appointment IS NULL', [id]);

export const finishBooking = (id, appointment, starts) =>
  execute('UPDATE booking_requests SET appointment = ?, starts = ? WHERE id = ?', [appointment, starts, id]);

export const getWaitlistRequest = async patient => {
  const row = await one('SELECT requested, details FROM waitlist_requests WHERE patient = ?', [patient]);
  if (!row?.details) return { details: null, requestedAt: row?.requested ?? null };
  const { days, notes, practitioners, service } = JSON.parse(row.details);
  return { details: { days, notes, practitioners, service }, requestedAt: row.requested };
};

export const patientWaitlistRevision = async patient =>
  (await one('SELECT ' + waitlistRevision + ' AS revision FROM waitlist_requests WHERE patient = ?', [patient]))?.revision ?? null;

export const savePatientWaitlist = async (patient, details, expectedRevision) => {
  const content = JSON.stringify({ ...details, revision: randomUUID() });
  if (expectedRevision === null) {
    return insertIfNew(
      'INSERT INTO waitlist_requests (patient, requested, details) VALUES (?, ?, ?)',
      [patient, now(), content],
    );
  }
  const result = await execute(
    'UPDATE waitlist_requests SET details = ? WHERE patient = ? AND ' + waitlistRevision + ' = ?',
    [content, patient, expectedRevision],
  );
  return result.affectedRows > 0;
};

export const withdrawPatientWaitlist = patient =>
  execute('DELETE FROM waitlist_requests WHERE patient = ?', [patient]);

export const saveGuestWaitlist = (contact, details) =>
  insertIfNew(
    'INSERT INTO guest_waitlist_requests (id, email, email_key, requested, details) VALUES (?, ?, ?, ?, ?)',
    [randomUUID(), contact.email, caseInsensitiveEmailKey(contact.email), now(), JSON.stringify({ ...details, ...contact })],
  );

export const pendingWaitlistRequests = async () => {
  const rows = await execute(
    "SELECT patient AS id, 'patient' AS kind, requested, details FROM waitlist_requests " +
    "UNION ALL SELECT id, 'guest' AS kind, requested, details FROM guest_waitlist_requests ORDER BY requested, id",
  );
  return rows.map(row => ({ ...row, details: row.details ? JSON.parse(row.details) : null }));
};

export const closeWaitlistRequest = async (kind, id, revision) => {
  const sql = kind === 'guest'
    ? 'DELETE FROM guest_waitlist_requests WHERE id = ? AND requested = ?'
    : 'DELETE FROM waitlist_requests WHERE patient = ? AND ' + waitlistRevision + ' = ?';
  return (await execute(sql, [id, revision])).affectedRows > 0;
};
