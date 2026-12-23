const errors = [];
const values = process.env;
const unset = value => !value || value.includes('REPLACE_ME');
for (const name of [
  'MYSQL_HOST',
  'MYSQL_DATABASE',
  'MYSQL_USER',
  'MYSQL_PASSWORD',
  'STAFF_PORTAL_NAME',
  'STAFF_PORTAL_EMAIL',
  'STAFF_PORTAL_PASSWORD',
  'STAFF_PORTAL_TOTP_KEY',
  'PRACTITIONER_ENCRYPTION_KEY',
]) {
  if (unset(values[name])) errors.push(`${name} must be configured.`);
}
if (values.NODE_ENV !== 'production') errors.push('Set NODE_ENV=production.');
if (values.HOST !== '127.0.0.1' || values.PORT !== '4173')
  errors.push('Set HOST=127.0.0.1 and PORT=4173 for the supplied reverse proxy.');
try {
  const url = new URL(values.PATIENT_PORTAL_ORIGIN);
  if (
    url.protocol !== 'https:' ||
    url.origin !== values.PATIENT_PORTAL_ORIGIN ||
    url.hostname === 'example.com'
  )
    throw new Error();
} catch {
  errors.push(
    'PATIENT_PORTAL_ORIGIN must be the actual canonical HTTPS origin (without a trailing slash).',
  );
}
if (values.AUTH_TRUSTED_PROXY_IP !== '127.0.0.1')
  errors.push('Set AUTH_TRUSTED_PROXY_IP=127.0.0.1 for the supplied proxy.');
if ((values.STAFF_PORTAL_PASSWORD?.length ?? 0) < 13)
  errors.push('STAFF_PORTAL_PASSWORD must be at least 13 characters.');
if (!/^[a-f0-9]{40}$/i.test(values.STAFF_PORTAL_TOTP_KEY || ''))
  errors.push('STAFF_PORTAL_TOTP_KEY must be a 40-character hex key.');
if (!/^[a-f0-9]{64}$/i.test(values.PRACTITIONER_ENCRYPTION_KEY || ''))
  errors.push('PRACTITIONER_ENCRYPTION_KEY must be a 64-character hex key.');
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else console.log('Production configuration passed validation.');
