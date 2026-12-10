import { database } from './database.mjs';

const tableDefinitions = {
  accounts: 'email VARCHAR(254) PRIMARY KEY, patient VARCHAR(20) NOT NULL UNIQUE, salt CHAR(32) NOT NULL, password CHAR(128) NOT NULL',
  auth_attempts: 'bucket CHAR(64) PRIMARY KEY, attempts INT UNSIGNED NOT NULL, expires BIGINT UNSIGNED NOT NULL, INDEX (expires)',
  auth_factors: 'owner VARCHAR(34) PRIMARY KEY, last_step BIGINT UNSIGNED NOT NULL',
  booking_requests: 'id CHAR(36) PRIMARY KEY, fingerprint CHAR(64) NOT NULL, appointment VARCHAR(20), starts VARCHAR(40)',
  change_requests: 'appointment VARCHAR(20) PRIMARY KEY, patient VARCHAR(20) NOT NULL, starts VARCHAR(40) NOT NULL, requested VARCHAR(40) NOT NULL, INDEX (patient)',
  contact_messages: 'id CHAR(36) PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(254) NOT NULL, message TEXT NOT NULL, received VARCHAR(40) NOT NULL, handled VARCHAR(40)',
  disabled_accounts: 'patient VARCHAR(20) PRIMARY KEY',
  guest_waitlist_requests: 'id CHAR(36) PRIMARY KEY, email VARCHAR(254) NOT NULL, email_key VARCHAR(254) NOT NULL UNIQUE, requested VARCHAR(40) NOT NULL, details TEXT NOT NULL',
  newsletter_subscribers: 'email_key VARCHAR(254) PRIMARY KEY, email VARCHAR(254) NOT NULL, name VARCHAR(100) NOT NULL, consented_at VARCHAR(40) NOT NULL, consent_version VARCHAR(40) NOT NULL',
  patient_invites: 'patient VARCHAR(20) PRIMARY KEY, email VARCHAR(254) NOT NULL, token CHAR(64) NOT NULL UNIQUE, expires BIGINT UNSIGNED NOT NULL',
  practitioner_accounts: 'email VARCHAR(254) PRIMARY KEY, practitioner VARCHAR(20) NOT NULL UNIQUE, salt CHAR(32) NOT NULL, password CHAR(128) NOT NULL',
  sessions: 'token CHAR(64) PRIMARY KEY, patient VARCHAR(34) NOT NULL, expires BIGINT UNSIGNED NOT NULL, INDEX (patient), INDEX (expires)',
  waitlist_requests: 'patient VARCHAR(20) PRIMARY KEY, requested VARCHAR(40) NOT NULL, details TEXT',
};

export const portalTables = Object.keys(tableDefinitions);

export const initialiseDatabase = async () => {
  for (const [table, columns] of Object.entries(tableDefinitions)) {
    await database().query(`CREATE TABLE IF NOT EXISTS ${table} (${columns}) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`);
  }
};
