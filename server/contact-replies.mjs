import { auditActor, recordAuditEvent } from './audit-events.mjs';
import { readBusinessSettings } from './business-details.mjs';
import { contactEmail } from './contact-email-template.mjs';
import { contactSender, contactTransport } from './contact-mail.mjs';
import { database, transaction } from './database.mjs';

export const validReply = input =>
  typeof input.subject === 'string' &&
  input.subject.trim().length > 0 &&
  input.subject.length <= 150 &&
  ![...input.subject].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) &&
  typeof input.text === 'string' &&
  input.text.trim().length > 0 &&
  input.text.length <= 5000 &&
  typeof input.requestId === 'string' &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(input.requestId);

export const contactReplies = async id => {
  const [rows] = await database().execute(
    'SELECT id, sender, subject, body, sent FROM contact_replies WHERE message_id=? ORDER BY sent, id',
    [id],
  );
  return rows;
};

export const sendContactReply = async (input, accountId, authorise, sender = 'Administrator') => {
  const { id, requestId, revision, subject, text } = input;
  const event = { actor: auditActor(accountId), related: requestId, target: id };
  // Reserve the send under the same lock as assignment changes, then release it before SMTP.
  const reservation = await transaction(async connection => {
    if (!(await authorise(connection))) return { status: 'forbidden' };
    const [[message]] = await connection.execute(
      'SELECT email, handled FROM contact_messages WHERE id=? FOR UPDATE',
      [id],
    );
    const [[assignment]] = await connection.execute(
      'SELECT practitioner, revision FROM contact_assignments WHERE id=? FOR UPDATE',
      [id],
    );
    if (
      !message ||
      message.handled ||
      !assignment ||
      assignment.revision !== revision ||
      assignment.practitioner !== (accountId ?? 'original-admin')
    )
      return { status: 'changed' };
    if (!/^[a-z0-9.!$'+_~%-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(message.email))
      return { status: 'invalid-address' };
    const [[prior]] = await connection.execute(
      'SELECT action FROM portal_audit_events WHERE target_id=? AND related_id=? AND action LIKE ? ORDER BY id DESC LIMIT 1',
      [id, requestId, 'contact-reply-%'],
    );
    if (prior) {
      if (prior.action === 'contact-reply-failed') return { status: 'failed' };
      return { status: prior.action === 'contact-reply-sent' ? 'saved' : 'uncertain' };
    }
    const { details } = await readBusinessSettings(connection);
    await recordAuditEvent(connection, { ...event, action: 'contact-reply-started' });
    return { details, email: message.email };
  });
  if (reservation.status) return reservation.status;
  let result;
  try {
    result = await contactTransport.sendMail({
      from: contactSender,
      messageId: `<reply-${requestId}@authenticallyus.org>`,
      subject: subject.trim(),
      ...contactEmail({ details: reservation.details, message: text.trim() }),
      to: { address: reservation.email, name: '' },
    });
  } catch (error) {
    const status =
      Number.isInteger(error.responseCode) && error.responseCode >= 400 && error.responseCode < 600
        ? error.responseCode
        : null;
    const phase = ['CONN', 'EHLO', 'STARTTLS', 'MAIL FROM', 'RCPT TO', 'DATA'].includes(
      error.command,
    )
      ? error.command
      : 'unknown';
    console.error('Contact reply SMTP failure', { phase, status });
    if (status || ['ECONNECTION', 'EDNS', 'ETLS'].includes(error.code)) {
      await recordAuditEvent(database(), { ...event, action: 'contact-reply-failed' });
      if (status === 421) return 'relay-temporary';
      if (phase === 'RCPT TO' && status >= 500) return 'recipient-rejected';
      if (status === 550 || status === 553) return 'relay-rejected';
      return 'failed';
    }
    return 'uncertain';
  }
  if (!result.accepted?.length) return 'uncertain';
  try {
    const sent = new Date().toISOString();
    await transaction(async connection => {
      await connection.execute(
        'INSERT INTO contact_replies (id, message_id, sender, subject, body, sent) VALUES (?, ?, ?, ?, ?, ?)',
        [requestId, id, sender, subject.trim(), text.trim(), sent],
      );
      await recordAuditEvent(connection, { ...event, action: 'contact-reply-sent' });
    });
    return 'saved';
  } catch {
    console.error('Contact reply accepted by relay but history could not be saved.');
    return 'history-failed';
  }
};
