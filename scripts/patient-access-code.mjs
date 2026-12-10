import { clinikoGet } from '../server/cliniko.mjs';
import { closeDatabase } from '../server/database.mjs';
import { issuePatientInvite } from '../server/patient-accounts.mjs';

try {
  const id = process.argv[2];
  if (!/^[1-9]\d{0,19}$/.test(id || '')) throw new Error('Invalid ID');
  const response = await clinikoGet(`patients/${id}`, '');
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Patient unavailable');
  }
  const patient = await response.json();
  if (String(patient.id) !== id || patient.archived_at || patient.deleted_at) throw new Error('Patient unavailable');
  const result = await issuePatientInvite(id, patient.email);
  if (!result) throw new Error('Patient email unavailable');
  console.log(`Send this code privately to ${result.email}: ${result.invite}`);
} catch {
  console.error('Provide an active Cliniko patient ID with an email address and check the database and Cliniko settings.');
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
