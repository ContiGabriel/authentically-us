import { accountToken } from './account-cookie.mjs';
import { linkId } from './appointment-availability.mjs';
import { clinikoGet, clinikoRequest } from './cliniko.mjs';
import { patientAccountsConfigured } from './patient-access.mjs';
import { sessionPatient } from './patient-accounts.mjs';
import { formSubmission, nativeForm } from './patient-form-content.mjs';
import { handleWaitlist } from './waitlist.mjs';

const submissionsInProgress = new Set();

const readCliniko = async (path, query = '') => {
  const response = await clinikoGet(path, query);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Cliniko lookup failed.');
  }
  return response.json();
};

const patientRecords = async (collection, patient) => {
  const records = [];
  const query = new URLSearchParams({ per_page: '100', sort: 'created_at:desc' });
  query.append('q[]', 'patient_id:=' + patient);
  for (let page = 1; ; page++) {
    query.set('page', String(page));
    const result = await readCliniko(collection, query);
    for (const row of result[collection]) {
      if (linkId(row.patient) !== patient)
        throw new Error('Record ownership could not be verified.');
      if (!row.archived_at && !row.deleted_at) records.push(row);
    }
    if (!result.links?.next) return records;
  }
};

const clinikoLink = value => {
  const url = typeof value === 'string' ? URL.parse(value) : null;
  return url?.protocol === 'https:' &&
    url.hostname.endsWith('.cliniko.com') &&
    !url.username &&
    !url.password &&
    !url.port
    ? url.href
    : null;
};

const isExpired = row =>
  Boolean(row.expired || (row.expires_at && Date.parse(row.expires_at) <= Date.now()));
const availableFormLink = row => (row.completed_at || isExpired(row) ? null : clinikoLink(row.url));
const ownsForm = (row, id, patient) =>
  String(row.id) === id && linkId(row.patient) === patient && !row.archived_at && !row.deleted_at;

const handlePatientForm = async (req, reply, patient, id) => {
  const submitting = req.method === 'POST';
  if (!submitting && req.method !== 'GET') return reply(405, { error: 'Method not allowed.' });
  let input;
  if (submitting) {
    const origin = process.env.PATIENT_PORTAL_ORIGIN;
    if (!origin || req.headers.origin !== origin)
      return reply(403, { error: 'Sign in from the practice website.' });
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length;
      if (bytes > 384 * 1024) return reply(413, { error: 'Request is too large.' });
      chunks.push(chunk);
    }
    try {
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return reply(400, { error: 'Invalid request.' });
    }
    if (!/^[a-f0-9]{64}$/.test(typeof input?.version === 'string' ? input.version : '')) {
      return reply(400, { error: 'Invalid request.' });
    }
    if (submissionsInProgress.has(id))
      return reply(409, { error: 'This form is already being submitted.' });
    submissionsInProgress.add(id);
  }
  try {
    const path = 'patient_forms/' + id;
    const response = await clinikoGet(path);
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 404) return reply(404, { error: 'This form is unavailable.' });
      throw new Error('Cliniko form lookup failed.');
    }
    const row = await response.json();
    if (!ownsForm(row, id, patient)) return reply(404, { error: 'This form is unavailable.' });
    const form = availableFormLink(row) && nativeForm(row);
    if (!form)
      return reply(409, {
        error: 'This form is no longer available here. Check your forms for the latest status.',
      });
    if (!submitting) return reply(200, form);
    if (input.version !== form.version)
      return reply(409, { error: 'This form has changed. Reopen it before submitting.' });
    const content = formSubmission(row.content, form, input.answers);
    if (!content)
      return reply(422, { error: 'Check your answers and complete all required questions.' });
    if (await sessionPatient(accountToken(req)) !== patient)
      return reply(401, { error: 'Sign in to view your client space.' });

    const savedResponse = await clinikoRequest(path, {
      body: { completed: true, content },
      method: 'PATCH',
    });
    if (!savedResponse.ok) {
      await savedResponse.body?.cancel();
      if (savedResponse.status === 422)
        return reply(422, {
          error: 'Cliniko could not accept these answers. Please check them and try again.',
        });
      throw new Error('Cliniko form submission failed.');
    }
    const saved = await savedResponse.json();
    if (!ownsForm(saved, id, patient) || !saved.completed_at)
      throw new Error('Cliniko did not confirm completion.');
    return reply(200, { completed: true });
  } finally {
    if (submitting) submissionsInProgress.delete(id);
  }
};

export const clientSpace = async (req, res, next) => {
  const path = req.url?.split('?')[0];
  const section = path?.match(/^\/api\/patient\/space\/(forms|invoices|profile|waitlist)$/)?.[1];
  const formId = path?.match(/^\/api\/patient\/space\/forms\/([1-9]\d{0,19})$/)?.[1];
  const guestWaitlist = path === '/api/waitlist';
  if (!section && !formId && !guestWaitlist) return next();

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  if (!guestWaitlist && !patientAccountsConfigured())
    return reply(503, {
      error: 'Online appointment access is unavailable. Please contact the practice.',
    });

  try {
    const patient = await sessionPatient(accountToken(req));
    if (guestWaitlist) {
      if (patient && req.method === 'POST') return reply(409, { error: 'Use the waitlist in your client space.' });
      return await handleWaitlist(req, reply, null);
    }
    if (!patient) return reply(401, { error: 'Sign in to view your client space.' });
    if (formId) return await handlePatientForm(req, reply, patient, formId);

    if (section === 'waitlist') return await handleWaitlist(req, reply, patient);

    if (req.method !== 'GET') return reply(405, { error: 'Method not allowed.' });

    if (section === 'profile') {
      const profile = await readCliniko('patients/' + patient);
      if (String(profile.id) !== patient || profile.archived_at || profile.deleted_at)
        return reply(404, { error: 'Your profile is unavailable.' });
      return reply(200, {
        email: profile.email || null,
        firstName: profile.preferred_first_name || profile.first_name || '',
        name: [profile.first_name, profile.last_name].filter(Boolean).join(' '),
      });
    }

    if (section === 'forms') {
      const records = await patientRecords('patient_forms', patient);
      return reply(200, {
        forms: records.map(row => {
          const url = availableFormLink(row);
          return {
            completed: Boolean(row.completed_at),
            expired: isExpired(row),
            id: String(row.id),
            name: row.name,
            native: Boolean(url && nativeForm(row)),
            url,
          };
        }),
      });
    }

    const records = await patientRecords('invoices', patient);
    return reply(200, {
      invoices: records.map(row => ({
        id: String(row.id),
        issuedOn: row.issue_date,
        number: String(row.number ?? ''),
        paymentUrl: row.status === 10 ? clinikoLink(row.online_payment_url) : null,
        status: row.status_description,
        total: row.total_amount,
      })),
    });
  } catch {
    if (guestWaitlist || section === 'waitlist') return reply(503, { error: 'The waitlist is temporarily unavailable. Please try again.' });
    if (formId && req.method === 'POST')
      return reply(502, {
        error: 'We could not confirm your submission. Please try again or check your forms.',
      });
    return reply(502, {
      error: 'This part of your client space could not be loaded. Please try again.',
    });
  }
};
