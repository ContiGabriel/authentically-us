import './environment.mjs';
import { defaultBusinessDetails } from '../src/services/businessDetails.ts';
import { readClinikoSettings } from './discovery-booking-config.mjs';
import { AsyncLocalStorage } from 'node:async_hooks';

const settingsScope = new AsyncLocalStorage();
export const withClinikoSettings = (config, action) => settingsScope.run(config, action);
const settings = () => settingsScope.getStore() || readClinikoSettings();

export const practitionerFullName = row =>
  [row.first_name, row.last_name]
    .filter(name => typeof name === 'string' && name.trim())
    .map(name => name.trim())
    .join(' ')
    .slice(0, 220);

export const clinikoRequest = async (path, { body, method = 'GET', query = '' } = {}) => {
  const config = await settings();
  if (!config.setupComplete && !settingsScope.getStore())
    throw Object.assign(new Error('Cliniko setup is incomplete.'), {
      code: 'CLINIKO_SETUP_REQUIRED',
    });
  const key = config.apiKey?.trim();
  if (!key) throw Object.assign(new Error('Missing Cliniko key'), { code: 'CLINIKO_KEY_MISSING' });
  const shard = key?.match(/-(au[1-5]|uk[1-3]|ca1|us1|eu1)$/)?.[1];
  if (!shard)
    throw Object.assign(new Error('Invalid Cliniko shard suffix'), { code: 'CLINIKO_KEY_FORMAT' });
  return fetch(`https://api.${shard}.cliniko.com/v1/${path}?${query}`, {
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${Buffer.from(key + ':').toString('base64')}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      'User-Agent':
        process.env.CLINIKO_USER_AGENT || 'Authentically Us (' + defaultBusinessDetails.email + ')',
    },
    method,
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
};

export const clinikoGet = (path, query) => clinikoRequest(path, { query });

export const checkCliniko = async () => {
  const config = await readClinikoSettings();
  const response = await withClinikoSettings(config, () => clinikoGet('businesses', 'per_page=1'));
  await response.body?.cancel();
  return response.status;
};
