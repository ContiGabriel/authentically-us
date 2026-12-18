import './environment.mjs';
import { database } from './database.mjs';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, randomUUID } from 'node:crypto';

export const validClinikoId = /^[1-9]\d{0,19}$/;
export const validClinikoKey = /^[^\s:]{8,500}-(au[1-5]|uk[1-3]|ca1|us1|eu1)$/;

export const safeBookingUrl = value => {
  try {
    const address = value.trim();
    if (!address) return '';
    const url = new URL(address.includes('://') ? address : 'https://' + address);
    if (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.cliniko.com') &&
      !url.username &&
      !url.password &&
      !url.port &&
      (url.pathname === '/' || /^\/bookings(?:\/|$)/.test(url.pathname))
    )
      return url.origin + '/bookings';
  } catch {
    return '';
  }
  return '';
};

const singleId = value => (validClinikoId.test(value || '') ? value : '');
export const emptyClinikoSettings = () => ({
  adminMinutes: 10,
  apiKey: '',
  bookingUrl: '',
  business: '',
  callMinutes: 15,
  enabled: false,
  practitioner: '',
  service: '',
});

export const environmentClinikoSettings = () => ({
  ...emptyClinikoSettings(),
  apiKey: process.env.CLINIKO_API_KEY?.trim() || '',
  bookingUrl: safeBookingUrl(process.env.CLINIKO_BOOKING_URL || ''),
  business: singleId(
    process.env.CLINIKO_DISCOVERY_BUSINESS_ID || process.env.CLINIKO_CUSTOM_BUSINESS_IDS,
  ),
  enabled: process.env.CLINIKO_CUSTOM_BOOKING === 'true',
  practitioner: singleId(
    process.env.CLINIKO_DISCOVERY_PRACTITIONER_ID || process.env.CLINIKO_CUSTOM_PRACTITIONER_IDS,
  ),
  revision: 'environment',
  service: singleId(process.env.CLINIKO_DISCOVERY_TYPE_ID || process.env.CLINIKO_INITIAL_TYPE_ID),
  setupComplete: false,
});

const encryptionKey = () => {
  const key = process.env.PRACTITIONER_ENCRYPTION_KEY;
  if (!/^[a-f0-9]{64}$/i.test(key || '')) throw new Error('Server encryption key is missing.');
  return Buffer.from(
    hkdfSync('sha256', Buffer.from(key, 'hex'), '', 'cliniko-configuration-v1', 32),
  );
};
const encrypt = key => {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(key, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64');
};
const decrypt = value => {
  const data = Buffer.from(value, 'base64');
  const cipher = createDecipheriv('aes-256-gcm', encryptionKey(), data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]).toString('utf8');
};

export const readClinikoSettings = async (connection = database()) => {
  const [[row]] = await connection.execute(
    'SELECT settings, encrypted_key, revision FROM cliniko_configuration WHERE id=1',
  );
  if (!row) return environmentClinikoSettings();
  const apiKey = row.encrypted_key ? decrypt(row.encrypted_key) : '';
  return {
    ...(typeof row.settings === 'string' ? JSON.parse(row.settings) : row.settings),
    apiKey,
    revision: row.revision,
    setupComplete: Boolean(apiKey),
  };
};

export const saveClinikoSettings = async (connection, config) => {
  const { apiKey, ...settings } = config;
  delete settings.revision;
  delete settings.setupComplete;
  const revision = randomUUID();
  const json = JSON.stringify(settings);
  const encrypted = apiKey ? encrypt(apiKey) : '';
  await connection.execute(
    'INSERT INTO cliniko_configuration (id,settings,encrypted_key,revision) VALUES (1,?,?,?) ON DUPLICATE KEY UPDATE settings=?, encrypted_key=?, revision=?',
    [json, encrypted, revision, json, encrypted, revision],
  );
  return { ...config, revision, setupComplete: Boolean(apiKey) };
};

export const publicClinikoSettings = ({ apiKey, ...config }) => ({
  ...config,
  hasApiKey: Boolean(apiKey),
});

export const discoveryEnabled = config =>
  config.setupComplete &&
  config.enabled &&
  validClinikoId.test(config.business) &&
  validClinikoId.test(config.practitioner) &&
  validClinikoId.test(config.service);

export const bookableType = (type, config) =>
  String(type.id) === config.service &&
  type.show_in_online_bookings === true &&
  !type.archived_at &&
  type.max_attendees === 1 &&
  type.duration_in_minutes === config.callMinutes + config.adminMinutes &&
  !type.online_payments_enabled &&
  !['deposit_required', 'full_payment_required', 'payment_required'].includes(
    type.online_payments_mode,
  );
