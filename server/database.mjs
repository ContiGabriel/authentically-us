import './environment.mjs';
import mysql from 'mysql2/promise';
import { readFileSync } from 'node:fs';

let pool;

export const database = () => {
  if (pool) return pool;
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const { MYSQL_DATABASE: name, MYSQL_PASSWORD: password, MYSQL_USER: user } = process.env;
  const loopback = ['127.0.0.1', 'localhost', '::1'].includes(host);
  const railwayPrivate = Boolean(process.env.RAILWAY_ENVIRONMENT_ID) &&
    /^[a-z0-9-]+\.railway\.internal$/i.test(host);
  const tls = process.env.MYSQL_TLS ??
    String(Boolean(process.env.MYSQL_CA_FILE) || (!loopback && !railwayPrivate));
  if (!name || !user || password === undefined || !Number.isInteger(port) || port < 1 || port > 65535 ||
    !['true', 'false'].includes(tls)) {
    throw Object.assign(new Error('MySQL configuration is incomplete or invalid.'), { code: 'MYSQL_CONFIG_MISSING' });
  }
  pool = mysql.createPool({
    // Railway encrypts transport between services on its isolated private network.
    allowPublicKeyRetrieval: tls === 'false' && (loopback || railwayPrivate),
    charset: 'utf8mb4',
    connectionLimit: 5,
    connectTimeout: 5000,
    database: name,
    host,
    password,
    port,
    queueLimit: 25,
    ssl: tls === 'true' ? {
      ...(process.env.MYSQL_CA_FILE ? { ca: readFileSync(process.env.MYSQL_CA_FILE, 'utf8') } : {}),
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
      verifyIdentity: true,
    } : undefined,
    user,
  });
  return pool;
};

export const closeDatabase = async () => {
  const closing = pool;
  pool = undefined;
  await closing?.end();
};

export const transaction = async action => {
  const connection = await database().getConnection();
  try {
    await connection.beginTransaction();
    const result = await action(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback().catch(() => {});
    throw error;
  } finally {
    connection.release();
  }
};
