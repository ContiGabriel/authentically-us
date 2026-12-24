import { adminCredentialsMatch, isAdminSession } from './admin-session.mjs';
import { verifyFactor } from './auth-guards.mjs';
import { practitionerSession, verifyPractitionerAdmin } from './practitioner-store.mjs';

export const validAdminCredentials = input =>
  typeof input?.password === 'string' &&
  input.password.length > 0 &&
  input.password.length <= 2048 &&
  typeof input.factor === 'string' &&
  /^\d{6}$/.test(input.factor);

export const verifyAdminChange = async ({
  accountId,
  adminToken,
  connection,
  input,
  local,
  root,
  token,
}) => {
  if (!validAdminCredentials(input)) return false;
  if (root)
    return (
      isAdminSession(adminToken) &&
      adminCredentialsMatch(process.env.STAFF_PORTAL_EMAIL, input.password) &&
      (await verifyFactor(connection, input.factor))
    );
  const current = await practitionerSession(token, local, connection);
  return (
    current?.role === 'practitioner' &&
    current.id === accountId &&
    Boolean(current.isAdmin) &&
    (await verifyPractitionerAdmin(connection, current.id, input.password, input.factor))
  );
};
