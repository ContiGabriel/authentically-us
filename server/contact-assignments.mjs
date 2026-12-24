import { auditActor, recordAuditEvent } from './audit-events.mjs';
import { database, transaction } from './database.mjs';
import { randomUUID } from 'node:crypto';

const eligible = "role='practitioner' AND disabled=FALSE AND password IS NOT NULL";

export const contactPractitioners = async () => {
  const [rows] = await database().execute(
    `SELECT id, name FROM practitioner_portal_accounts WHERE ${eligible} ORDER BY name, id`,
  );
  return rows;
};

export const updateContact = (input, accountId, authorise) =>
  transaction(async connection => {
    if (!(await authorise(connection))) return 'forbidden';
    const { action, id, revision } = input;
    // Serialise claims, reassignments and completion on the same message.
    const [[message]] = await connection.execute(
      'SELECT handled FROM contact_messages WHERE id=? FOR UPDATE',
      [id],
    );
    if (!message || message.handled) return 'changed';
    const [[current]] = await connection.execute(
      'SELECT practitioner, revision FROM contact_assignments WHERE id=? FOR UPDATE',
      [id],
    );
    if ((current?.revision ?? '') !== revision) return 'changed';
    const actor = auditActor(accountId);
    const self = accountId ?? 'original-admin';
    const previous = current?.practitioner;
    if (action === 'handle-message') {
      if (previous !== self) return 'owner';
      await connection.execute('UPDATE contact_messages SET handled=? WHERE id=?', [
        new Date().toISOString(),
        id,
      ]);
      await recordAuditEvent(connection, { action: 'handle-contact-message', actor, target: id });
      return 'saved';
    }
    if (action === 'claim-message' && previous === 'original-admin') return 'changed';
    if (action === 'claim-message' && previous) {
      const [[owner]] = await connection.execute(
        `SELECT id FROM practitioner_portal_accounts WHERE id=? AND ${eligible} FOR UPDATE`,
        [previous],
      );
      if (owner) return 'changed';
    }
    const assignee =
      action === 'unassign-message' ? null : action === 'claim-message' ? self : input.practitioner;
    if (action === 'assign-message') {
      const [[person]] = await connection.execute(
        `SELECT id FROM practitioner_portal_accounts WHERE id=? AND ${eligible} FOR UPDATE`,
        [assignee],
      );
      if (!person) return 'unavailable';
    }
    if (assignee === previous) return 'saved';
    const nextRevision = randomUUID();
    await connection.execute(
      `INSERT INTO contact_assignments (id, practitioner, revision) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE practitioner=?, revision=?`,
      [id, assignee, nextRevision, assignee, nextRevision],
    );
    await recordAuditEvent(connection, {
      action,
      actor,
      related: assignee ?? previous,
      target: id,
    });
    return 'saved';
  });
