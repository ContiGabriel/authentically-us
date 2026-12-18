import { closeDatabase } from '../server/database.mjs';
try {
  const { checkCliniko } = await import('../server/cliniko.mjs');
  const status = await checkCliniko();
  console.log(`Cliniko connection check returned HTTP ${status}.`);
  if (status === 401) console.error('Cliniko rejected the key. Check that it is valid and active.');
  if (status === 403)
    console.error('Cliniko denied access. Check the permissions of the user who created the key.');
  if (status !== 200) process.exitCode = 1;
} catch (error) {
  if (error.code === 'CLINIKO_KEY_MISSING') {
    console.error('Set CLINIKO_API_KEY in .env.cliniko.local at the project root.');
  } else if (error.code === 'CLINIKO_KEY_FORMAT') {
    console.error(
      'Copy the complete API key, including its region suffix (for example, -uk3). Remove any trailing punctuation.',
    );
  } else if (error.code === 'EACCES' || error.code === 'EPERM') {
    console.error(
      'Could not access the local configuration or network. Check file and network permissions.',
    );
  } else if (error.name === 'TimeoutError') {
    console.error('Cliniko did not respond within 10 seconds.');
  } else if (error.cause?.code === 'ENOTFOUND' || error.cause?.code === 'EAI_AGAIN') {
    console.error(
      'Could not resolve the Cliniko API hostname. Check DNS or your network connection.',
    );
  } else if (
    [
      'SELF_SIGNED_CERT_IN_CHAIN',
      'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
      'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
    ].includes(error.cause?.code)
  ) {
    console.error(
      'Node could not verify the Cliniko HTTPS certificate. Check your system trust store or corporate proxy settings.',
    );
  } else {
    console.error(
      'Could not connect to Cliniko. Check your network, proxy and certificate settings.',
    );
  }
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
