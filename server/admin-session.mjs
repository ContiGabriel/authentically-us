import { accountLifetime } from './account-cookie.mjs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const sessions = new Map();
const digest = value => createHash('sha256').update(value).digest();
export const adminConfigured = () =>
  Boolean(
    process.env.STAFF_PORTAL_EMAIL?.trim() &&
    (process.env.STAFF_PORTAL_PASSWORD?.length || 0) >= 16,
  );

export const adminCredentialsMatch = (email, password) =>
  adminConfigured() &&
  email.trim().toLowerCase() === process.env.STAFF_PORTAL_EMAIL.trim().toLowerCase() &&
  timingSafeEqual(digest(password), digest(process.env.STAFF_PORTAL_PASSWORD));

export const createAdminSession = () => {
  const now = Date.now();
  for (const [key, expires] of sessions) if (expires <= now) sessions.delete(key);
  const token = randomBytes(32).toString('hex');
  sessions.set(digest(token).toString('hex'), now + accountLifetime * 1000);
  return token;
};

export const isAdminSession = token =>
  adminConfigured() && Boolean(token && sessions.get(digest(token).toString('hex')) > Date.now());

export const revokeAdminSession = token => {
  sessions.delete(digest(token).toString('hex'));
};
