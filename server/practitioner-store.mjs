import { accountLifetime } from './account-cookie.mjs';
import { linkId } from './appointment-availability.mjs';
import { auditActor, recordAuditEvent } from './audit-events.mjs';
import { verifyFactor } from './auth-guards.mjs';
import { clinikoGet, practitionerFullName } from './cliniko.mjs';
import { database, transaction } from './database.mjs';
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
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
    `SELECT a.id, a.email, a.name, a.role, a.placement_start AS placementStart,
      a.target_minutes AS targetMinutes, a.disabled, a.password IS NOT NULL AS active,
      g.practitioner IS NOT NULL AS isAdmin FROM practitioner_portal_accounts a
      LEFT JOIN practitioner_admin_access g ON g.practitioner=a.id ORDER BY a.name`,
  );

export const setPractitionerAdmin = (id, enabled, authorise, actor) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const account = await one(
      'SELECT role, disabled, password IS NOT NULL AS active FROM practitioner_portal_accounts WHERE id=? FOR UPDATE',
      [id],
      connection,
    );
    if (account?.role !== 'practitioner' || (enabled && (!account.active || account.disabled)))
      return 'ineligible';
    const current = await one(
      'SELECT practitioner FROM practitioner_admin_access WHERE practitioner=? FOR UPDATE',
      [id],
      connection,
    );
    if (Boolean(current) === enabled) return 'saved';
    if (enabled) {
      await execute(
        'INSERT INTO practitioner_admin_access (practitioner) VALUES (?)',
        [id],
        connection,
      );
    } else {
      await execute('DELETE FROM practitioner_admin_access WHERE practitioner=?', [id], connection);
    }
    await recordAuditEvent(connection, {
      action: enabled ? 'grant-admin' : 'revoke-admin',
      actor,
      target: id,
    });
    return 'saved';
  });

export const invitePractitioner = (
  { email, id, name, placementStart, role, targetMinutes },
  authorise,
  actor,
) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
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
    await recordAuditEvent(connection, { action: 'issue-invitation', actor, target: id });
    return token;
  });

const factorResetHash = token => hash('factor-reset:' + token);
const factorResetSecret = token =>
  createHmac('sha256', factorKey())
    .update('factor-reset:' + token)
    .digest()
    .subarray(0, 20);

export const issuePractitionerReset = (id, authorise, authenticator, actor) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const token = randomBytes(32).toString('hex');
    const result = await execute(
      'UPDATE practitioner_portal_accounts SET invite=?, invite_expires=? WHERE id=? AND disabled=FALSE AND password IS NOT NULL',
      [authenticator ? factorResetHash(token) : hash(token), Date.now() + 30 * 60_000, id],
      connection,
    );
    if (!result.affectedRows) return null;
    await recordAuditEvent(connection, {
      action: authenticator ? 'issue-authenticator-reset' : 'issue-password-reset',
      actor,
      target: id,
    });
    return token;
  });

export const resetPractitionerFactor = async (input, complete) => {
  if (typeof input.token !== 'string' || !tokenPattern.test(input.token)) return null;
  const digest = factorResetHash(input.token);
  const find = connection =>
    one(
      'SELECT id, email, salt, password FROM practitioner_portal_accounts WHERE invite=? AND invite_expires>? AND disabled=FALSE AND password IS NOT NULL' +
        (connection ? ' FOR UPDATE' : ''),
      [digest, Date.now()],
      connection,
    );
  const account = await find();
  const derived = await passwordHash(input.password, account?.salt || '0'.repeat(32));
  if (!account || !timingSafeEqual(derived, Buffer.from(account.password, 'hex'))) return null;
  const secret = factorResetSecret(input.token);
  if (!complete) return { email: account.email, setupKey: setupKey(secret) };
  return transaction(async connection => {
    const current = await find(connection);
    if (!current || current.id !== account.id || current.password !== account.password) return null;
    if (
      !(await verifyFactor(
        connection,
        input.factor,
        factorOwner(account.id),
        secret.toString('hex'),
      ))
    )
      return 'invalid-code';
    await execute(
      'UPDATE practitioner_portal_accounts SET factor=?, invite=NULL, invite_expires=NULL WHERE id=?',
      [seal(secret, account.id), account.id],
      connection,
    );
    await execute(
      'DELETE FROM practitioner_portal_sessions WHERE practitioner=?',
      [account.id],
      connection,
    );
    await recordAuditEvent(connection, {
      action: 'complete-authenticator-reset',
      actor: auditActor(account.id),
      target: account.id,
    });
    return 'saved';
  });
};

const getInvite = (token, connection, reset = false) =>
  typeof token === 'string' && tokenPattern.test(token)
    ? one(
        'SELECT id, email, factor FROM practitioner_portal_accounts WHERE invite = ? AND invite_expires > ? AND disabled = FALSE' +
          (reset ? ' AND password IS NOT NULL' : ' AND password IS NULL') +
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

export const enrollPractitioner = (input, reset = false) =>
  transaction(async connection => {
    const account = await getInvite(input.token, connection, reset);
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
    if (reset)
      await execute(
        'DELETE FROM practitioner_portal_sessions WHERE practitioner=?',
        [account.id],
        connection,
      );
    await recordAuditEvent(connection, {
      action: reset ? 'complete-password-reset' : 'complete-enrolment',
      actor: auditActor(account.id),
      target: account.id,
    });
    return 'saved';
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
      `SELECT a.factor, a.password, a.disabled, a.name, a.role, g.practitioner IS NOT NULL AS isAdmin
       FROM practitioner_portal_accounts a LEFT JOIN practitioner_admin_access g ON g.practitioner=a.id
       WHERE a.id=? FOR UPDATE`,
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
    return {
      id: account.id,
      isAdmin: current.role === 'practitioner' && Boolean(current.isAdmin),
      name: current.name,
      role: current.role,
      token,
    };
  });
};

export const verifyPractitionerAdmin = async (connection, id, password, factor) => {
  const account = await one(
    'SELECT a.salt,a.password,a.factor FROM practitioner_portal_accounts a JOIN practitioner_admin_access g ON g.practitioner=a.id WHERE a.id=? AND a.role="practitioner" AND a.disabled=FALSE AND a.password IS NOT NULL FOR UPDATE',
    [id],
    connection,
  );
  if (!account) return false;
  const derived = await passwordHash(password, account.salt);
  return (
    timingSafeEqual(derived, Buffer.from(account.password, 'hex')) &&
    (await verifyFactor(
      connection,
      factor,
      factorOwner(id),
      unseal(account.factor, id).toString('hex'),
    ))
  );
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

export const practitionerSession = (token, local = false, connection) =>
  tokenPattern.test(token || '')
    ? one(
        `SELECT a.id, a.name, a.role, a.placement_start AS placementStart, a.target_minutes AS targetMinutes,
          (a.role='practitioner' AND g.practitioner IS NOT NULL) AS isAdmin
          FROM practitioner_portal_sessions s JOIN practitioner_portal_accounts a ON a.id=s.practitioner
          LEFT JOIN practitioner_admin_access g ON g.practitioner=a.id
          WHERE s.token=? AND (s.expires>? OR (? AND s.expires=0)) AND a.disabled=FALSE` +
          (connection ? ' FOR UPDATE' : ''),
        [hash(token), Date.now(), local],
        connection,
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

export const setPractitionerDisabled = (id, disabled, authorise, actor) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const current = await one(
      'SELECT disabled FROM practitioner_portal_accounts WHERE id=? FOR UPDATE',
      [id],
      connection,
    );
    if (!current) return 'missing';
    if (Boolean(current.disabled) === disabled) return 'saved';
    await execute(
      'UPDATE practitioner_portal_accounts SET disabled=?, invite=IF(? AND password IS NOT NULL, NULL, invite), invite_expires=IF(? AND password IS NOT NULL, NULL, invite_expires) WHERE id=?',
      [disabled, disabled, disabled, id],
      connection,
    );
    if (disabled)
      await execute(
        'DELETE FROM practitioner_portal_sessions WHERE practitioner=?',
        [id],
        connection,
      );
    await recordAuditEvent(connection, {
      action: disabled ? 'suspend-account' : 'restore-account',
      actor,
      target: id,
    });
    return 'saved';
  });

export const deletePractitionerAccount = (id, authorise, actor) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const result = await execute(
      'DELETE FROM practitioner_portal_accounts WHERE id=?',
      [id],
      connection,
    );
    if (!result.affectedRows) return 'missing';
    await execute('DELETE FROM practitioner_admin_access WHERE practitioner=?', [id], connection);
    await execute(
      'DELETE FROM practitioner_portal_sessions WHERE practitioner=?',
      [id],
      connection,
    );
    await execute('DELETE FROM auth_factors WHERE owner=?', [factorOwner(id)], connection);
    await recordAuditEvent(connection, { action: 'delete-account', actor, target: id });
    return 'saved';
  });

export const studentAccount = id =>
  one(
    "SELECT id, name, placement_start AS placementStart FROM practitioner_portal_accounts WHERE id=? AND role='student'",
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

export const approveHours = (id, row, actor, authorise) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return false;
    try {
      await execute(
        'INSERT INTO practitioner_placement_hours (appointment, practitioner, starts, activity, minutes, approved_at) VALUES (?, ?, ?, ?, ?, ?)',
        [row.id, id, row.starts, row.activity, row.minutes, new Date().toISOString()],
        connection,
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') return true;
      throw error;
    }
    await recordAuditEvent(connection, {
      action: 'approve-placement-hours',
      actor,
      related: row.id,
      target: id,
    });
    return true;
  });

export const removeHours = (id, appointment, actor, authorise) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return false;
    const result = await execute(
      'DELETE FROM practitioner_placement_hours WHERE practitioner=? AND appointment=?',
      [id, appointment],
      connection,
    );
    if (result.affectedRows)
      await recordAuditEvent(connection, {
        action: 'remove-placement-approval',
        actor,
        related: appointment,
        target: id,
      });
    return true;
  });
