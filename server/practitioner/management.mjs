import { practitionerFullName } from '../cliniko.mjs';
import {
  approveHours,
  clinikoId,
  deletePractitionerAccount,
  invitePractitioner,
  removeHours,
  setPractitionerDisabled,
  studentAccount,
  validDate,
} from '../practitioner-store.mjs';
import { fromCliniko, practitionerName, recordId } from './cliniko-records.mjs';
import { eligible } from './placement-appointments.mjs';
import { readInput } from './read-input.mjs';

export const mutatePractitioner = async ({ admin, management, origin, reply, req }) => {
  const input = await readInput(req);
  if (typeof input?.id !== 'string' || !clinikoId.test(input.id))
    return reply(400, { error: 'Choose a practitioner.' });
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
    const invite = await invitePractitioner({
      email,
      id: input.id,
      name,
      placementStart: input.role === 'student' ? input.placementStart : null,
      role: input.role,
      targetMinutes: input.role === 'student' && target ? Math.round(target * 60) : null,
    });
    if (!invite)
      return reply(409, {
        error: 'This practitioner already has an account or is suspended.',
      });
    const link = new URL('/practitioner', origin);
    link.hash = 'invite=' + invite;
    return reply(201, { invite: link.href });
  }
  if (management && (input.action === 'suspend' || input.action === 'restore')) {
    if (!(await setPractitionerDisabled(input.id, input.action === 'suspend')))
      return reply(404, { error: 'Practitioner account not found.' });
    return reply(200, { ok: true });
  }
  if (management && input.action === 'delete') {
    if (!(await deletePractitionerAccount(input.id)))
      return reply(404, { error: 'Practitioner account not found.' });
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
      await removeHours(student.id, input.appointment);
    } else {
      const source = await fromCliniko('individual_appointments/' + input.appointment);
      const row = eligible(source, student.id, student.placementStart);
      if (!row || row.id !== input.appointment)
        return reply(409, { error: 'This appointment is no longer eligible for approval.' });
      await approveHours(student.id, row);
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
