import '../server/cliniko.mjs';
import { changeRequests, closeChangeRequest } from '../server/patient-accounts.mjs';

const id = process.argv[2];
if (id && process.argv[3] === '--close') {
  console.log(closeChangeRequest(id) ? 'Request closed.' : 'Request not found.');
} else {
  console.table(changeRequests());
}
