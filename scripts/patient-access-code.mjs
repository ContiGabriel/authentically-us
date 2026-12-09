import { issueAccessCode } from '../server/patient-access.mjs';

try {
  console.log(issueAccessCode(process.argv[2] || ''));
} catch {
  console.error('Set PATIENT_PORTAL_SECRET and supply the verified Cliniko patient ID.');
  process.exitCode = 1;
}
