import { database } from './database.mjs';

const tableDefinitions = {
  auth_attempts:
    'bucket CHAR(64) PRIMARY KEY, attempts INT UNSIGNED NOT NULL, expires BIGINT UNSIGNED NOT NULL, INDEX (expires)',
  auth_factors: 'owner VARCHAR(34) PRIMARY KEY, last_step BIGINT UNSIGNED NOT NULL',
  booking_requests:
    'id CHAR(36) PRIMARY KEY, fingerprint CHAR(64) NOT NULL, appointment VARCHAR(20), starts VARCHAR(40)',
  business_configuration:
    'id TINYINT PRIMARY KEY, details JSON NOT NULL, revision CHAR(36) NOT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  cliniko_configuration:
    'id TINYINT PRIMARY KEY, settings JSON NOT NULL, encrypted_key TEXT NOT NULL, revision CHAR(36) NOT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  contact_messages:
    'id CHAR(36) PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(254) NOT NULL, message TEXT NOT NULL, received VARCHAR(40) NOT NULL, handled VARCHAR(40)',
  contact_notifications: 'id CHAR(36) PRIMARY KEY, due BIGINT UNSIGNED NOT NULL, INDEX (due)',
  contact_retention_configuration:
    'id TINYINT PRIMARY KEY, retention_days INT UNSIGNED, revision CHAR(36) NOT NULL',
  discovery_booking_replacements:
    'request_id CHAR(36) NOT NULL, appointment VARCHAR(20) NOT NULL, patient VARCHAR(20) NOT NULL, revision CHAR(64) NOT NULL, completed BOOLEAN NOT NULL DEFAULT FALSE, PRIMARY KEY (request_id, appointment)',
  discovery_booking_requests:
    'id CHAR(36) PRIMARY KEY, fingerprint CHAR(64) NOT NULL, starts CHAR(24) NOT NULL, ends CHAR(24) NOT NULL, state VARCHAR(30) NOT NULL, patient VARCHAR(20), appointment VARCHAR(20), updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX (state, starts)',
  discovery_call_assignments:
    'appointment VARCHAR(20) PRIMARY KEY, practitioner VARCHAR(20), assigned_name VARCHAR(220), source_practitioner VARCHAR(20) NOT NULL, appointment_type VARCHAR(20) NOT NULL, contact_minutes SMALLINT UNSIGNED NOT NULL, admin_minutes SMALLINT UNSIGNED NOT NULL, revision CHAR(36) NOT NULL, sync_pending BOOLEAN NOT NULL DEFAULT TRUE, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX (practitioner)',
  portal_audit_events:
    'id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, occurred_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), actor VARCHAR(40) NOT NULL, action VARCHAR(40) NOT NULL, target_id VARCHAR(36) NOT NULL, related_id VARCHAR(36), INDEX (target_id, id), INDEX (actor, id)',
  practitioner_placement_hours:
    'appointment VARCHAR(20) PRIMARY KEY, practitioner VARCHAR(20) NOT NULL, starts VARCHAR(40) NOT NULL, activity VARCHAR(220) NOT NULL, minutes SMALLINT UNSIGNED NOT NULL, approved_at VARCHAR(40) NOT NULL, INDEX (practitioner, starts)',
  practitioner_portal_accounts:
    'id VARCHAR(20) PRIMARY KEY, email VARCHAR(254) NOT NULL UNIQUE, name VARCHAR(220) NOT NULL, role ENUM("practitioner", "student") NOT NULL, placement_start CHAR(10), target_minutes INT UNSIGNED, disabled BOOLEAN NOT NULL DEFAULT FALSE, invite CHAR(64) UNIQUE, invite_expires BIGINT UNSIGNED, salt CHAR(32), password CHAR(128), factor VARCHAR(128) NOT NULL',
  practitioner_portal_sessions:
    'token CHAR(64) PRIMARY KEY, practitioner VARCHAR(20) NOT NULL, expires BIGINT UNSIGNED NOT NULL, INDEX (practitioner), INDEX (expires)',
  practitioner_supervision:
    'id CHAR(36) PRIMARY KEY, practitioner VARCHAR(20) NOT NULL, supervisor VARCHAR(160) NOT NULL, contact VARCHAR(254), original_start CHAR(16) NOT NULL, starts CHAR(16) NOT NULL, created_at CHAR(24) NOT NULL, attended_at CHAR(24), changes JSON NOT NULL, UNIQUE (practitioner, supervisor, original_start), INDEX (practitioner, starts)',
  practitioner_supervision_details:
    'appointment CHAR(36) PRIMARY KEY, telephone VARCHAR(40), duration_minutes SMALLINT UNSIGNED NOT NULL',
  practitioner_work_hours:
    'appointment VARCHAR(20) PRIMARY KEY, practitioner VARCHAR(20) NOT NULL, starts CHAR(24) NOT NULL, work_date CHAR(10) NOT NULL, activity VARCHAR(40) NOT NULL, source_attended BOOLEAN NOT NULL, original_contact SMALLINT UNSIGNED NOT NULL, original_admin SMALLINT UNSIGNED NOT NULL, contact_minutes SMALLINT UNSIGNED NOT NULL, admin_minutes SMALLINT UNSIGNED NOT NULL, status ENUM("pending", "confirmed", "not-worked") NOT NULL DEFAULT "pending", imported_at CHAR(24) NOT NULL, reviewed_at CHAR(24), revision CHAR(36) NOT NULL, changes JSON NOT NULL, INDEX (practitioner, status, work_date), INDEX (practitioner, work_date)',
  practitioner_work_hours_sync:
    'practitioner VARCHAR(20) PRIMARY KEY, last_synced_at CHAR(24) NOT NULL',
};

const adminAccessTable = 'practitioner_admin_access';
const contactAssignmentsTable = 'contact_assignments';
const contactRepliesTable = 'contact_replies';
export const portalTables = [
  ...Object.keys(tableDefinitions),
  adminAccessTable,
  contactAssignmentsTable,
  contactRepliesTable,
];

export const initialiseDatabase = async () => {
  for (const [table, columns] of Object.entries(tableDefinitions)) {
    await database().query(
      `CREATE TABLE IF NOT EXISTS ${table} (${columns}) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`,
    );
  }
  await database().query(`CREATE TABLE IF NOT EXISTS ${adminAccessTable} (
    practitioner VARCHAR(20) PRIMARY KEY
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`);
  await database().query(`CREATE TABLE IF NOT EXISTS ${contactAssignmentsTable} (
    id CHAR(36) PRIMARY KEY,
    practitioner VARCHAR(20),
    revision CHAR(36) NOT NULL,
    FOREIGN KEY (id) REFERENCES contact_messages(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`);
  await database().query(`CREATE TABLE IF NOT EXISTS ${contactRepliesTable} (
    id CHAR(36) PRIMARY KEY,
    message_id CHAR(36) NOT NULL,
    sender VARCHAR(220) NOT NULL,
    subject VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    sent CHAR(24) NOT NULL,
    INDEX (message_id, sent, id),
    FOREIGN KEY (message_id) REFERENCES contact_messages(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`);
};
