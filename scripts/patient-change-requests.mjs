import { closeDatabase } from '../server/database.mjs';
import { changeRequests, closeChangeRequest } from '../server/patient-accounts.mjs';

const id = process.argv[2];
try {
  if (id && process.argv[3] === '--close') {
    console.log((await closeChangeRequest(id)) ? 'Request closed.' : 'Request not found.');
  } else {
    console.table(await changeRequests());
  }
} finally {
  await closeDatabase();
}
