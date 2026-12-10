import { accountToken } from './account-cookie.mjs';
import { adminConfigured, isAdminSession } from './admin-session.mjs';
import { clinikoGet, publicBookingUrl } from './cliniko.mjs';
import {
  changeRequests,
  closeChangeRequest,
  closeWaitlistRequest,
  issuePractitionerReset,
  issuePatientInvite,
  markContactHandled,
  newsletterSubscriberCount,
  newsletterSubscribers,
  patientAccounts,
  pendingContactMessages,
  pendingWaitlistRequests,
  practitionerAccount,
  registeredPractitioners,
  revokePatientInvite,
  setPatientDisabled,
} from './patient-accounts.mjs';

const csvCell = value => {
  const text = String(value);
  const safe = /^[\s]*[=+\-@＝＋－＠]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
};

const practitionerOptions = async () => {
  const registered = new Set((await registeredPractitioners()).map(person => person.id));
  const options = [];
  for (let page = 1; ; page++) {
    const response = await clinikoGet(
      'practitioners',
      new URLSearchParams({ page: String(page), per_page: '100' }),
    );
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error('Cliniko practitioner list unavailable.');
    }
    const { links, practitioners } = await response.json();
    for (const practitioner of practitioners) {
      const id = String(practitioner.id);
      const name =
        practitioner.display_name ||
        [practitioner.first_name, practitioner.last_name].filter(Boolean).join(' ');
      if (!registered.has(id) && practitioner.active !== false && /^[1-9]\d{0,19}$/.test(id) && name)
        options.push({ id, name });
    }
    if (!links?.next) return options.sort((a, b) => a.name.localeCompare(b.name));
  }
};

export const staffAccess = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/staff') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, data) => res.writeHead(status).end(JSON.stringify(data));
  const origin = process.env.PATIENT_PORTAL_ORIGIN;
  if (
    !adminConfigured() ||
    (!origin?.startsWith('https://') &&
      !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin || ''))
  ) {
    return reply(503, { error: 'Staff access has not been configured.' });
  }
  const signedIn = isAdminSession(accountToken(req));
  if (!signedIn) return reply(401, { error: 'Staff sign-in required.' });
  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, origin);
      if (url.searchParams.get('view') === 'newsletter') {
        const rows = (await newsletterSubscribers()).map(({ consent_version, consented_at, email, name }) =>
          [name, email, consented_at, consent_version].map(csvCell).join(','),
        );
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="newsletter-subscribers.csv"');
        return res.writeHead(200).end('\uFEFF' + ['Name,Email,Consent date (UTC),Consent version', ...rows].join('\r\n') + '\r\n');
      }
      if (url.searchParams.get('view') === 'practitioners') {
        return reply(200, { practitioners: await practitionerOptions() });
      }
      if (url.searchParams.get('view') === 'practitioner-email') {
        const id = url.searchParams.get('id');
        if (!/^[1-9]\d{0,19}$/.test(id || ''))
          return reply(400, { error: 'Select a valid practitioner.' });
        const profile = await clinikoGet(`practitioners/${id}`, '');
        if (!profile.ok) {
          await profile.body?.cancel();
          return reply(502, { error: 'Could not read the practitioner from Cliniko.' });
        }
        const practitioner = await profile.json();
        const userId = /\/v1\/users\/([1-9]\d{0,19})$/.exec(
          practitioner.user?.links?.self || '',
        )?.[1];
        if (!userId || practitioner.active === false) return reply(200, { email: '' });
        const userResponse = await clinikoGet(`users/${userId}`, '');
        if (!userResponse.ok) {
          await userResponse.body?.cancel();
          return reply(502, { error: 'Cliniko did not return an email for this practitioner.' });
        }
        const user = await userResponse.json();
        return reply(200, {
          email: String(user.id) === userId && typeof user.email === 'string' ? user.email : '',
        });
      }
      const booking = publicBookingUrl();
      return reply(200, {
        accounts: await patientAccounts(),
        cliniko: booking ? new URL(booking).origin : '',
        messages: await pendingContactMessages(),
        newsletterSubscribers: await newsletterSubscriberCount(),
        practitioners: await registeredPractitioners(),
        requests: await changeRequests(),
        waitlist: await pendingWaitlistRequests(),
      });
    }
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    if (req.headers.origin !== origin)
      return reply(403, { error: 'Use the staff page on this site.' });
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 2048) return reply(413, { error: 'Request is too large.' });
    }
    let input;
    try {
      input = JSON.parse(body);
    } catch {
      return reply(400, { error: 'Invalid request.' });
    }
    if (input?.action === 'handle-message') {
      if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
        return reply(400, { error: 'Invalid message ID.' });
      await markContactHandled(input.id);
      return reply(200, { ok: true });
    }
    if (input?.action === 'close-waitlist') {
      const pattern = input.kind === 'guest' ? /^[a-f0-9-]{36}$/ : /^[1-9]\d{0,19}$/;
      if (!['guest', 'patient'].includes(input.kind) || typeof input.id !== 'string' ||
        !pattern.test(input.id) || typeof input.revision !== 'string' || input.revision.length > 64) {
        return reply(400, { error: 'Invalid request.' });
      }
      if (!await closeWaitlistRequest(input.kind, input.id, input.revision)) {
        return reply(409, { error: 'This waitlist request changed. Refresh the dashboard and try again.' });
      }
      return reply(200, { ok: true });
    }
    if (typeof input?.id !== 'string' || !/^[1-9]\d{0,19}$/.test(input.id))
      return reply(400, { error: 'Enter a valid Cliniko ID.' });
    if (input.action === 'invite') {
      const response = await clinikoGet(`patients/${input.id}`, '');
      if (!response.ok) {
        await response.body?.cancel();
        if (response.status === 404) return reply(404, { error: 'Cliniko patient not found.' });
        return reply(502, { error: 'Could not verify the Cliniko patient.' });
      }
      const patient = await response.json();
      if (String(patient.id) !== input.id || patient.archived_at || patient.deleted_at)
        return reply(404, { error: 'Cliniko patient not found.' });
      const invite = await issuePatientInvite(input.id, patient.email);
      if (!invite) return reply(409, { error: 'The patient needs an email address in Cliniko before you can invite them.' });
      return reply(200, invite);
    }
    if (input.action === 'revoke-invite') {
      await revokePatientInvite(input.id);
      return reply(200, { ok: true });
    }
    if (input.action === 'add-practitioner') {
      if ((await registeredPractitioners()).some(person => person.id === input.id))
        return reply(409, { error: 'This practitioner already has a website account.' });
      const response = await clinikoGet(`practitioners/${input.id}`, '');
      if (!response.ok) {
        await response.body?.cancel();
        return reply(404, { error: 'Could not verify the Cliniko practitioner.' });
      }
      const practitioner = await response.json();
      if (practitioner.active === false)
        return reply(400, { error: 'This practitioner is inactive in Cliniko.' });
      if (!(await practitionerAccount(input.email, input.password, input.id)))
        return reply(409, {
          error: 'Check the email and password, or the practitioner already has an account.',
        });
      return reply(201, { ok: true });
    }
    if (input.action === 'reset-practitioner') {
      const token = await issuePractitionerReset(input.id);
      if (!token) return reply(404, { error: 'Practitioner account not found.' });
      const url = new URL('/sign-in', origin);
      url.hash = 'practitioner-reset=' + token;
      return reply(200, { resetUrl: url.href });
    }
    if (input.action === 'close') return reply(200, { ok: Boolean(await closeChangeRequest(input.id)) });
    if (input.action === 'disable' || input.action === 'enable') {
      return reply(200, { ok: await setPatientDisabled(input.id, input.action === 'disable') });
    }
    return reply(400, { error: 'Invalid staff action.' });
  } catch {
    return reply(502, { error: 'Could not complete the staff request.' });
  }
};
