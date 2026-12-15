import { clinikoGet } from './cliniko.mjs';
import { optionsFor } from './custom-booking.mjs';
import { saveGuestWaitlist } from './patient-accounts.mjs';
import { isPublicFormOrigin } from './public-form-origin.mjs';

const visitorAttempts = new Map();
let windowEnds = 0;
let attempts = 0;

const canSubmit = req => {
  const now = Date.now();
  if (now >= windowEnds) {
    windowEnds = now + 10 * 60_000;
    attempts = 0;
    visitorAttempts.clear();
  }
  const address = req.socket.remoteAddress;
  const count = visitorAttempts.get(address) ?? 0;
  if (count >= 20 || attempts >= 120) return false;
  attempts++;
  visitorAttempts.set(address, count + 1);
  return true;
};

const choice = async (resource, id) => {
  const response = await clinikoGet(resource + '/' + id);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error('Could not load waitlist preference.');
  }
  const record = await response.json();
  const name =
    record.name ||
    record.display_name ||
    [record.first_name, record.last_name].filter(Boolean).join(' ');
  if (String(record.id) !== id || !name || record.archived_at || record.active === false) {
    throw new Error('Waitlist preference unavailable.');
  }
  return { id, name };
};

const detailsFor = async input => {
  const { days, notes, practitioners, service } = input ?? {};
  const allowed = optionsFor();
  if (
    !Array.isArray(days) ||
    !days.length ||
    days.length > 7 ||
    days.some(day => !Number.isInteger(day) || day < 1 || day > 7) ||
    !Array.isArray(practitioners) ||
    practitioners.length > allowed.practitioners.length ||
    practitioners.some(id => !allowed.practitioners.includes(id)) ||
    !(service === '' || allowed.types.includes(service)) ||
    typeof notes !== 'string' ||
    notes.length > 500
  )
    return null;
  return {
    days: [...new Set(days)].sort((a, b) => a - b),
    notes: notes.trim(),
    practitioners: await Promise.all(
      [...new Set(practitioners)].map(id => choice('practitioners', id)),
    ),
    service: service ? await choice('appointment_types', service) : null,
  };
};

const visitorContact = input => {
  const firstName = typeof input?.firstName === 'string' ? input.firstName.trim() : '';
  const lastName = typeof input?.lastName === 'string' ? input.lastName.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  return firstName &&
    lastName &&
    firstName.length <= 50 &&
    lastName.length <= 100 &&
    !/\p{Cc}/u.test(firstName + lastName) &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    input.privacy === true &&
    !input.website
    ? { email, firstName, lastName }
    : null;
};

const handleWaitlist = async (req, reply) => {
  if (
    req.method === 'GET' &&
    new URL(req.url, 'http://localhost').searchParams.get('view') === 'options'
  ) {
    const { practitioners, types } = optionsFor();
    const load = async (resource, ids) =>
      (await Promise.allSettled(ids.map(id => choice(resource, id)))).flatMap(result =>
        result.status === 'fulfilled' ? [result.value] : [],
      );
    const [people, services] = await Promise.all([
      load('practitioners', practitioners),
      load('appointment_types', types),
    ]);
    return reply(200, { practitioners: people, services });
  }
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
  if (!isPublicFormOrigin(req)) return reply(403, { error: 'Use the waitlist form on this site.' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return reply(415, { error: 'Invalid request.' });
  if (!canSubmit(req))
    return reply(429, { error: 'Too many waitlist requests. Please try again in a few minutes.' });

  const chunks = [];
  let bytes = 0;
  let input;
  try {
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length;
      if (bytes > 8192) return reply(413, { error: 'Request is too large.' });
      chunks.push(chunk);
    }
    input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return reply(400, { error: 'Invalid request.' });
  }
  const contact = visitorContact(input);
  if (!contact)
    return reply(400, {
      error: 'Enter your contact details and confirm you have read the privacy notice.',
    });
  const details = await detailsFor(input);
  if (!details)
    return reply(400, { error: 'Choose at least one day and check your waitlist preferences.' });
  await saveGuestWaitlist(contact, details);
  return reply(200, { ok: true });
};

export const guestWaitlist = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/waitlist') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  try {
    return await handleWaitlist(req, reply);
  } catch {
    return reply(503, { error: 'The waitlist is temporarily unavailable. Please try again.' });
  }
};
