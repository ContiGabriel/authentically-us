import { accountLifetime } from './account-cookie.mjs';
import { linkId } from './appointment-availability.mjs';
import { verifyFactor } from './auth-guards.mjs';
import { clinikoGet, practitionerFullName } from './cliniko.mjs';
import { database, transaction } from './database.mjs';
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const passwordHash = (password, salt) =>
  derive(password, Buffer.from(salt, 'hex'), 64, {
    maxmem: 64 * 1024 * 1024,
    N: 32768,
    p: 3,
    r: 8,
  });
const hash = value => createHash('sha256').update(value).digest('hex');
const tokenPattern = /^[a-f0-9]{64}$/;
const factorOwner = id => 'staffpract:' + id;
export const clinikoId = /^[1-9]\d{0,19}$/;
export const datePattern = /^\d{4}-\d{2}-\d{2}$/;
export const validDate = value =>
  typeof value === 'string' &&
  datePattern.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

const execute = async (sql, args = [], connection = database()) =>
  (await connection.execute(sql, args))[0];
const one = async (sql, args, connection) => (await execute(sql, args, connection))[0];

const factorKey = () => {
  const key = process.env.PRACTITIONER_ENCRYPTION_KEY;
  if (!/^[a-f0-9]{64}$/i.test(key || ''))
    throw new Error('Practitioner encryption key is missing or invalid.');
  return Buffer.from(key, 'hex');
};

const seal = (secret, id) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', factorKey(), iv);
  cipher.setAAD(Buffer.from(id));
  const encrypted = Buffer.concat([cipher.update(secret), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('hex');
};

const unseal = (value, id) => {
  const data = Buffer.from(value, 'hex');
  const decipher = createDecipheriv('aes-256-gcm', factorKey(), data.subarray(0, 12));
  decipher.setAAD(Buffer.from(id));
  decipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]);
};

const setupKey = secret => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret].map(byte => byte.toString(2).padStart(8, '0')).join('');
  return bits
    .match(/.{5}/g)
    .map(group => alphabet[Number.parseInt(group, 2)])
    .join('');
};

export const practitionerAccounts = () =>
  execute(
    'SELECT id, email, name, role, placement_start AS placementStart, target_minutes AS targetMinutes, disabled, password IS NOT NULL AS active FROM practitioner_portal_accounts ORDER BY name',
  );

export const invitePractitioner = ({ email, id, name, placementStart, role, targetMinutes }) =>
  transaction(async connection => {
    const token = randomBytes(32).toString('hex');
    const secret = seal(randomBytes(20), id);
    const previous = await one(
      'SELECT password, disabled FROM practitioner_portal_accounts WHERE id = ? FOR UPDATE',
      [id],
      connection,
    );
    if (previous?.password || previous?.disabled) return null;
    const fields = [
      email,
      name,
      role,
      placementStart,
      targetMinutes,
      hash(token),
      Date.now() + 3_600_000,
      secret,
    ];
    if (previous) {
      await execute(
        'UPDATE practitioner_portal_accounts SET email=?, name=?, role=?, placement_start=?, target_minutes=?, invite=?, invite_expires=?, factor=? WHERE id=?',
        [...fields, id],
        connection,
      );
    } else {
      await execute(
        'INSERT INTO practitioner_portal_accounts (email, name, role, placement_start, target_minutes, invite, invite_expires, factor, id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [...fields, id],
        connection,
      );
    }
    return token;
  });

const getInvite = (token, connection) =>
  typeof token === 'string' && tokenPattern.test(token)
    ? one(
        'SELECT id, email, factor FROM practitioner_portal_accounts WHERE invite = ? AND invite_expires > ? AND disabled = FALSE AND password IS NULL' +
          (connection ? ' FOR UPDATE' : ''),
        [hash(token), Date.now()],
        connection,
      )
    : null;

export const practitionerEnrollment = async token => {
  const account = await getInvite(token);
  return (
    account && { email: account.email, setupKey: setupKey(unseal(account.factor, account.id)) }
  );
};

export const enrollPractitioner = input =>
  transaction(async connection => {
    const account = await getInvite(input.token, connection);
    if (!account) return 'invalid-invitation';
    const secret = unseal(account.factor, account.id);
    if (
      !(await verifyFactor(
        connection,
        input.factor,
        factorOwner(account.id),
        secret.toString('hex'),
      ))
    )
      return 'invalid-code';
    const salt = randomBytes(16).toString('hex');
    const password = await passwordHash(input.password, salt);
    await execute(
      'UPDATE practitioner_portal_accounts SET salt=?, password=?, invite=NULL, invite_expires=NULL WHERE id=?',
      [salt, password.toString('hex'), account.id],
      connection,
    );
    return 'enrolled';
  });

export const signInPractitioner = async ({ email, factor, local, password }) => {
  const account = await one(
    'SELECT id, salt, password FROM practitioner_portal_accounts WHERE email = ? AND disabled = FALSE AND password IS NOT NULL',
    [email],
  );
  const derived = await passwordHash(password, account?.salt || '0'.repeat(32));
  if (!account || !timingSafeEqual(derived, Buffer.from(account.password, 'hex'))) return null;
  return transaction(async connection => {
    const current = await one(
      'SELECT factor, password, disabled, name, role FROM practitioner_portal_accounts WHERE id=? FOR UPDATE',
      [account.id],
      connection,
    );
    if (
      !current ||
      current.disabled ||
      current.password !== account.password ||
      !(await verifyFactor(
        connection,
        factor,
        factorOwner(account.id),
        unseal(current.factor, account.id).toString('hex'),
      ))
    )
      return null;
    const token = randomBytes(32).toString('hex');
    await execute(
      'INSERT INTO practitioner_portal_sessions (token, practitioner, expires) VALUES (?, ?, ?)',
      [hash(token), account.id, local ? 0 : Date.now() + accountLifetime * 1000],
      connection,
    );
    return { id: account.id, name: current.name, role: current.role, token };
  });
};

export const resolvePractitionerName = async ({ id, name }) => {
  if (/\s/.test(name.trim())) return name;
  try {
    const response = await clinikoGet('practitioners/' + id);
    if (!response.ok) {
      await response.body?.cancel();
      return name;
    }
    const profile = await response.json();
    const fullName = practitionerFullName(profile);
    if ((linkId(profile) || String(profile.id)) !== id || !/\s/.test(fullName)) return name;
    await execute('UPDATE practitioner_portal_accounts SET name=? WHERE id=? AND name=?', [
      fullName,
      id,
      name,
    ]);
    return fullName;
  } catch {
    return name;
  }
};

export const revokePractitionerSession = token =>
  tokenPattern.test(token || '') &&
  execute('DELETE FROM practitioner_portal_sessions WHERE token=?', [hash(token)]);

export const practitionerSession = (token, local = false) =>
  tokenPattern.test(token || '')
    ? one(
        'SELECT a.id, a.name, a.role, a.placement_start AS placementStart, a.target_minutes AS targetMinutes FROM practitioner_portal_sessions s JOIN practitioner_portal_accounts a ON a.id=s.practitioner WHERE s.token=? AND (s.expires>? OR (? AND s.expires=0)) AND a.disabled=FALSE',
        [hash(token), Date.now(), local],
      )
    : null;

export const renewPractitionerSession = async (token, local) => {
  if (!tokenPattern.test(token || '')) return false;
  const now = Date.now();
  const result = await execute(
    `UPDATE practitioner_portal_sessions s JOIN practitioner_portal_accounts a ON a.id=s.practitioner
     SET s.expires=IF(?, 0, GREATEST(s.expires, ?))
     WHERE s.token=? AND (s.expires>? OR (? AND s.expires=0)) AND a.disabled=FALSE`,
    [local, now + accountLifetime * 1000, hash(token), now, local],
  );
  return result.affectedRows > 0;
};

export const setPractitionerDisabled = (id, disabled) =>
  transaction(async connection => {
    const result = await execute(
      'UPDATE practitioner_portal_accounts SET disabled=? WHERE id=?',
      [disabled, id],
      connection,
    );
    if (disabled)
      await execute(
        'DELETE FROM practitioner_portal_sessions WHERE practitioner=?',
        [id],
        connection,
      );
    return result.affectedRows > 0;
  });

export const deletePractitionerAccount = id =>
  transaction(async connection => {
    const result = await execute(
      'DELETE FROM practitioner_portal_accounts WHERE id=?',
      [id],
      connection,
    );
    if (!result.affectedRows) return false;
    await execute(
      'DELETE FROM practitioner_portal_sessions WHERE practitioner=?',
      [id],
      connection,
    );
    await execute('DELETE FROM auth_factors WHERE owner=?', [factorOwner(id)], connection);
    return true;
  });

export const studentAccount = id =>
  one(
    "SELECT id, placement_start AS placementStart FROM practitioner_portal_accounts WHERE id=? AND role='student'",
    [id],
  );

const placementAdminMinutes = 'CASE WHEN minutes = 50 THEN 10 ELSE 0 END';

export const placementOverview = () =>
  execute(
    `SELECT a.id, a.name, a.placement_start AS placementStart, a.target_minutes AS targetMinutes,
      a.disabled, a.password IS NOT NULL AS active,
      CAST(COALESCE(SUM(h.minutes + (${placementAdminMinutes})), 0) AS UNSIGNED) AS approvedMinutes
      FROM practitioner_portal_accounts a
      LEFT JOIN practitioner_placement_hours h ON h.practitioner=a.id
      WHERE a.role='student'
      GROUP BY a.id, a.name, a.placement_start, a.target_minutes, a.disabled, a.password
      ORDER BY a.name, a.id`,
  );

export const approvedHours = (id, from, to) =>
  execute(
    `SELECT appointment, starts, activity, minutes AS contactMinutes,
      ${placementAdminMinutes} AS adminMinutes, minutes + (${placementAdminMinutes}) AS minutes
      FROM practitioner_placement_hours WHERE practitioner=? AND starts>=? AND starts<? ORDER BY starts, appointment`,
    [id, from, to],
  );

export const totalApprovedMinutes = async id =>
  Number(
    (
      await one(
        `SELECT COALESCE(SUM(minutes + (${placementAdminMinutes})), 0) AS total
          FROM practitioner_placement_hours WHERE practitioner=?`,
        [id],
      )
    ).total,
  );

export const approveHours = (id, row) =>
  execute(
    'INSERT INTO practitioner_placement_hours (appointment, practitioner, starts, activity, minutes, approved_at) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE appointment=appointment',
    [row.id, id, row.starts, row.activity, row.minutes, new Date().toISOString()],
  );

export const removeHours = (id, appointment) =>
  execute('DELETE FROM practitioner_placement_hours WHERE practitioner=? AND appointment=?', [
    id,
    appointment,
  ]);
