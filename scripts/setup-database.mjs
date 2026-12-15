import { initialiseDatabase, portalTables } from '../server/database-schema.mjs';
import { closeDatabase, transaction } from '../server/database.mjs';
import { caseInsensitiveEmailKey } from '../server/patient-accounts.mjs';

const [sqlitePath, ...extra] = process.argv.slice(2);
if (extra.length) throw new Error('Usage: pnpm db:setup [path-to-legacy-sqlite-file]');

const importSqlite = async path => {
  const { DatabaseSync } = await import('node:sqlite');
  const source = new DatabaseSync(path, { readOnly: true });
  try {
    source.exec('BEGIN');
    const findTable = source.prepare("SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = ?");
    const tables = portalTables.filter(table => findTable.get(table));
    if (!tables.length) throw new Error('The SQLite file contains no portal tables.');

    return await transaction(async connection => {
      const counts = {};
      for (const table of portalTables) {
        const [[{ total }]] = await connection.query(`SELECT COUNT(*) AS total FROM \`${table}\``);
        if (Number(total)) throw new Error('Import requires an empty MySQL portal database.');
      }
      for (const table of tables) {
        const rows = source.prepare(`SELECT * FROM "${table}"`);
        counts[table] = 0;
        for (const row of rows.iterate()) {
          if (table === 'newsletter_subscribers' || table === 'guest_waitlist_requests') {
            row.email_key = caseInsensitiveEmailKey(row.email);
          }
          const columns = Object.keys(row).map(column => connection.escapeId(column));
          const placeholders = columns.map(() => '?').join(', ');
          const [result] = await connection.execute(
            `INSERT INTO \`${table}\` (${columns.join(', ')}) VALUES (${placeholders})`,
            Object.values(row),
          );
          if (result.warningStatus) throw new Error(`MySQL reported a warning while importing ${table}.`);
          counts[table]++;
        }
      }
      return counts;
    });
  } finally {
    source.close();
  }
};

try {
  await initialiseDatabase();
  if (sqlitePath) console.table(await importSqlite(sqlitePath));
  console.log('MySQL portal database is ready.');
} catch (error) {
  const detail = error.code || error.message;
  console.error(`Database setup failed (${detail}).`);
  if (error.code === 'HANDSHAKE_SSL_ERROR') {
    console.error(
      'On Railway, use the MySQL private hostname for MYSQL_HOST. Remove MYSQL_TLS and MYSQL_CA_FILE to use the private-network defaults, or configure a trusted MySQL certificate.',
    );
  }
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
