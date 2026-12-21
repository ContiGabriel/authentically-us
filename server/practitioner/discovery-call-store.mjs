import { database } from '../database.mjs';
import { validClinikoId } from '../discovery-booking-config.mjs';
import { practitionerAccounts } from '../practitioner-store.mjs';

const table = 'discovery_call_assignments';
const assignmentColumns =
  'appointment, practitioner, assigned_name, source_practitioner, appointment_type, contact_minutes, admin_minutes, revision, sync_pending';
export const discoverySources = async (config, connection = database()) => {
  const [rows] = await connection.execute(
    'SELECT source_practitioner, appointment_type, contact_minutes, admin_minutes FROM ' +
      table +
      ' GROUP BY source_practitioner, appointment_type, contact_minutes, admin_minutes ORDER BY MAX(updated_at)',
  );
  const sources = new Map(
    rows.map(row => [
      row.appointment_type,
      {
        adminMinutes: Number(row.admin_minutes),
        callMinutes: Number(row.contact_minutes),
        practitioner: row.source_practitioner,
        service: row.appointment_type,
      },
    ]),
  );
  if (validClinikoId.test(config.practitioner) && validClinikoId.test(config.service))
    sources.set(config.service, {
      adminMinutes: config.adminMinutes,
      callMinutes: config.callMinutes,
      practitioner: config.practitioner,
      service: config.service,
    });
  return sources;
};

export const lookup = async (id, connection = database()) => {
  const [[row]] = await connection.execute(
    'SELECT ' + assignmentColumns + ' FROM ' + table + ' WHERE appointment=?',
    [id],
  );
  return row;
};

export const listAssignments = async (ids, connection = database()) => {
  if (!ids.length) return new Map();
  const [rows] = await connection.execute(
    'SELECT ' +
      assignmentColumns +
      ' FROM ' +
      table +
      ' WHERE appointment IN (' +
      ids.map(() => '?').join(',') +
      ')',
    ids,
  );
  return new Map(rows.map(row => [row.appointment, row]));
};

export const availablePractitioners = async () =>
  (await practitionerAccounts())
    .filter(row => row.role === 'practitioner' && row.active && !row.disabled)
    .map(({ id, name }) => ({ id, name }));

export const saveAssignment = async (connection, assignment) => {
  const values = [
    assignment.appointment,
    assignment.practitioner,
    assignment.assigned_name,
    assignment.source_practitioner,
    assignment.appointment_type,
    assignment.contact_minutes,
    assignment.admin_minutes,
    assignment.revision,
  ];
  await connection.execute(
    'INSERT INTO ' +
      table +
      ' (appointment, practitioner, assigned_name, source_practitioner, appointment_type, contact_minutes, admin_minutes, revision, sync_pending) VALUES (?,?,?,?,?,?,?,?,TRUE) ON DUPLICATE KEY UPDATE practitioner=?, assigned_name=?, source_practitioner=?, appointment_type=?, contact_minutes=?, admin_minutes=?, revision=?, sync_pending=TRUE',
    [...values, ...values.slice(1)],
  );
};

export const markSynced = (connection, id, revision) =>
  connection.execute(
    'UPDATE ' + table + ' SET sync_pending=FALSE WHERE appointment=? AND revision=?',
    [id, revision],
  );
