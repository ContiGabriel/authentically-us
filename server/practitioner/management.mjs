import { validAdminCredentials } from '../admin-verification.mjs';
import { linkId } from '../appointment-availability.mjs';
import { auditActor } from '../audit-events.mjs';
import { practitionerFullName } from '../cliniko.mjs';
import {
  approveHours,
  clinikoId,
  deletePractitionerAccount,
  invitePractitioner,
  issuePractitionerReset,
  removeHours,
  setPractitionerAdmin,
  setPractitionerDisabled,
  studentAccount,
  validDate,
} from '../practitioner-store.mjs';
import { fromCliniko, practitionerName, recordId } from './cliniko-records.mjs';
import { isDiscoveryAppointment } from './discovery-call-cliniko.mjs';
import { discoverySources } from './discovery-call-store.mjs';
import { eligible } from './placement-appointments.mjs';

export const mutatePractitioner = async ({
  actorId,
  admin,
  authorise,
  config,
  input,
  management,
  origin,
  reply,
}) => {
  const actor = auditActor(actorId);
  if (typeof input?.id !== 'string' || !clinikoId.test(input.id))
    return reply(400, { error: 'Choose a practitioner.' });
  if (
    management &&
    input.id === actorId &&
    (input.action === 'delete' ||
      input.action === 'suspend' ||
      (input.action === 'set-admin' && input.enabled === false))
  )
    return reply(403, {
      error: 'You cannot remove admin access, suspend, or delete your own account.',
    });
  if (management && input.action === 'issue-authenticator-reset' && input.id === actorId)
    return reply(403, { error: 'Ask another admin to reset your authenticator.' });
  if (management && !validAdminCredentials(input))
    return reply(400, { error: 'Enter your password and a fresh authenticator code.' });
  const managementForbidden = () =>
    reply(403, { error: 'Check your password and use a fresh authenticator code.' });
  if (management && ['issue-password-reset', 'issue-authenticator-reset'].includes(input.action)) {
    const authenticator = input.action === 'issue-authenticator-reset';
    const token = await issuePractitionerReset(input.id, authorise, authenticator, actor);
    if (token === 'forbidden') return managementForbidden();
    if (!token) return reply(409, { error: 'Choose an active account with a password.' });
    const link = new URL('/sign-in', origin);
    link.hash = (authenticator ? 'reset-authenticator=' : 'reset=') + token;
    return reply(201, { resetLink: link.href });
  }
  if (management && input.action === 'set-admin') {
    if (typeof input.enabled !== 'boolean') return reply(400, { error: 'Choose an access level.' });
    const result = await setPractitionerAdmin(input.id, input.enabled, authorise, actor);
    if (result === 'forbidden') return managementForbidden();
    if (result === 'ineligible')
      return reply(409, {
        error: 'Admin access can only be granted to an active regular practitioner.',
      });
    return reply(200, { ok: true });
  }
  if (management && input.action === 'invite') {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const target = Number(input.targetHours);
    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !['practitioner', 'student'].includes(input.role) ||
      (input.role === 'student' &&
        (!validDate(input.placementStart) ||
          !Number.isFinite(target) ||
          target < 0 ||
          target > 10000))
    ) {
      return reply(400, { error: 'Check the email, role and placement details.' });
    }
    const profile = await fromCliniko('practitioners/' + input.id);
    const name = practitionerFullName(profile) || practitionerName(profile);
    if (recordId(profile) !== input.id || profile.active === false || !name)
      return reply(400, { error: 'Choose an active Cliniko practitioner.' });
    const invite = await invitePractitioner(
      {
        email,
        id: input.id,
        name,
        placementStart: input.role === 'student' ? input.placementStart : null,
        role: input.role,
        targetMinutes: input.role === 'student' && target ? Math.round(target * 60) : null,
      },
      authorise,
      actor,
    );
    if (invite === 'forbidden') return managementForbidden();
    if (!invite)
      return reply(409, {
        error: 'This practitioner already has an account or is suspended.',
      });
    const link = new URL('/practitioner', origin);
    link.hash = 'invite=' + invite;
    return reply(201, { invite: link.href });
  }
  if (management && (input.action === 'suspend' || input.action === 'restore')) {
    const result = await setPractitionerDisabled(
      input.id,
      input.action === 'suspend',
      authorise,
      actor,
    );
    if (result === 'forbidden') return managementForbidden();
    if (result === 'missing') return reply(404, { error: 'Practitioner account not found.' });
    return reply(200, { ok: true });
  }
  if (management && input.action === 'delete') {
    const result = await deletePractitionerAccount(input.id, authorise, actor);
    if (result === 'forbidden') return managementForbidden();
    if (result === 'missing') return reply(404, { error: 'Practitioner account not found.' });
    return reply(200, { ok: true });
  }
  if (
    ['approve', 'remove-hours'].includes(input.action) &&
    typeof input.appointment === 'string' &&
    clinikoId.test(input.appointment)
  ) {
    const student = await studentAccount(input.id);
    if (!student) return reply(404, { error: 'Student account not found.' });
    if (input.action === 'remove-hours') {
      if (!admin) return reply(403, { error: 'Only admins can remove an approval.' });
      if (!(await removeHours(student.id, input.appointment, actor, authorise)))
        return reply(403, { error: 'Admin sign-in required.' });
    } else {
      const source = await fromCliniko('individual_appointments/' + input.appointment);
      if (isDiscoveryAppointment(source, await discoverySources(config)))
        return reply(409, {
          error: 'Discovery calls are not eligible for student placement hours.',
        });
      const row = eligible(source, student.id, student.placementStart);
      if (!row || row.id !== input.appointment)
        return reply(409, { error: 'This appointment is no longer eligible for approval.' });
      if (!(await approveHours(student.id, row, actor, connection => authorise(connection, false))))
        return reply(403, { error: 'Practitioner sign-in required.' });
    }
    return reply(200, { ok: true });
  }
  return reply(400, { error: 'Invalid practitioner action.' });
};

export const listPractitionerOptions = async reply => {
  const options = [];
  for (let page = 1; page <= 100; page++) {
    const data = await fromCliniko(
      'practitioners',
      new URLSearchParams({ page: String(page), per_page: '100' }),
    );
    options.push(
      ...data.practitioners
        .filter(row => row.active !== false)
        .map(row => ({ id: recordId(row), name: practitionerName(row) }))
        .filter(row => clinikoId.test(row.id) && row.name),
    );
    if (!data.links?.next) return reply(200, { options });
  }
  throw new Error('Practitioner list exceeds paging limit.');
};

export const practitionerInvitationEmail = async (id, reply) => {
  if (!id || !clinikoId.test(id)) return reply(400, { error: 'Choose a practitioner.' });
  const profile = await fromCliniko('practitioners/' + id);
  if (recordId(profile) !== id || profile.active === false)
    return reply(400, { error: 'Choose an active Cliniko practitioner.' });
  const userId = linkId(profile.user);
  if (!userId) return reply(200, { email: null });
  const user = await fromCliniko('users/' + userId);
  const email = typeof user.email === 'string' ? user.email.trim() : '';
  return reply(200, {
    email:
      recordId(user) === userId && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? email
        : null,
  });
};
