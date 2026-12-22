import { recordAuditEvent } from './audit-events.mjs';
import { database, transaction } from './database.mjs';
import { randomUUID } from 'node:crypto';

const day = 86_400_000;
export const validRetentionDays = days =>
  days === null || (Number.isInteger(days) && days >= 1 && days <= 36500);

export const readContactRetention = async (connection = database(), lock = false) => {
  const [[row]] = await connection.execute(
    'SELECT retention_days AS days, revision FROM contact_retention_configuration WHERE id=1' +
      (lock ? ' FOR UPDATE' : ''),
  );
  return { days: row?.days ?? null, revision: row?.revision ?? 'default' };
};

const purgeHandled = async (connection, days, actor) => {
  if (!validRetentionDays(days) || days === null) return 0;
  const cutoff = new Date(Date.now() - days * day).toISOString();
  const [result] = await connection.execute(
    'DELETE FROM contact_messages WHERE handled IS NOT NULL AND handled <= ?',
    [cutoff],
  );
  if (result.affectedRows)
    await recordAuditEvent(connection, {
      action: 'purge-handled-contact-messages',
      actor,
      target: 'contact-retention',
    });
  return result.affectedRows;
};

export const saveContactRetention = (input, authorise, actor) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const revision = randomUUID();
    const [result] =
      input.revision === 'default'
        ? await connection.execute(
            'INSERT IGNORE INTO contact_retention_configuration (id, retention_days, revision) VALUES (1, ?, ?)',
            [input.days, revision],
          )
        : await connection.execute(
            'UPDATE contact_retention_configuration SET retention_days=?, revision=? WHERE id=1 AND revision=?',
            [input.days, revision, input.revision],
          );
    if (result.affectedRows !== 1) return 'changed';
    await recordAuditEvent(connection, {
      action: 'contact-retention-updated',
      actor,
      target: 'contact-retention',
    });
    const deleted = await purgeHandled(connection, input.days, actor);
    return { days: input.days, deleted, revision };
  });

// Lock the settings row so a concurrent policy change cannot race an old cleanup.
export const purgeExpiredContactMessages = () =>
  transaction(async connection => {
    const { days } = await readContactRetention(connection, true);
    return purgeHandled(connection, days, 'system');
  });

export const startContactRetentionCleanup = () => {
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      await purgeExpiredContactMessages();
    } catch {
      console.warn('Contact message retention cleanup unavailable; the next scan will retry.');
    } finally {
      running = false;
    }
  };
  const timer = setInterval(() => void run(), 60 * 60_000);
  timer.unref();
  void run();
  return () => clearInterval(timer);
};
