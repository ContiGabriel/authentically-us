export const auditActor = id => (id ? `practitioner:${id}` : 'original-admin');

export const recordAuditEvent = (connection, { action, actor, related = null, target }) =>
  connection.execute(
    'INSERT INTO portal_audit_events (actor, action, target_id, related_id) VALUES (?, ?, ?, ?)',
    [actor, action, target, related],
  );
