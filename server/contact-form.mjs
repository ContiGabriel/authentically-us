import { storeContactMessage } from './patient-accounts.mjs';
import { isPublicFormOrigin } from './public-form-origin.mjs';
import { requestAddress } from './request-address.mjs';

const windowMs = 10 * 60_000;
const maxBytes = 16_384;
let windowStarted = 0;
let submissions = 0;
const submissionsByAddress = new Map();
export const contactForm = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/contact') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(405, { error: 'Method not allowed.' });
  }
  if (!isPublicFormOrigin(req))
    return reply(403, { error: 'Send your message from the contact page.' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return reply(415, { error: 'Invalid message format.' });

  const now = Date.now();
  if (now - windowStarted >= windowMs) {
    windowStarted = now;
    submissions = 0;
    submissionsByAddress.clear();
  }
  const address = requestAddress(req);
  const attempts = submissionsByAddress.get(address) || 0;
  if (submissions >= 120 || attempts >= 20) {
    res.setHeader('Retry-After', Math.ceil((windowStarted + windowMs - now) / 1000));
    return reply(429, {
      error: 'Too many messages. Please try again in a few minutes or contact us by email.',
    });
  }
  submissions++;
  submissionsByAddress.set(address, attempts + 1);

  let input;
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length;
      if (bytes > maxBytes) return reply(413, { error: 'Your message is too long.' });
      chunks.push(chunk);
    }
    input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return reply(400, { error: 'We couldn’t read your message. Please try again.' });
  }

  if (input?.website) return reply(400, { error: 'Please leave the website field blank.' });
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  const message = typeof input?.message === 'string' ? input.message.trim() : '';
  const validContact =
    name &&
    name.length <= 100 &&
    email.length <= 254 &&
    /^[\x21-\x7e]+$/.test(email) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (
    !validContact ||
    !message ||
    message.length > 3000 ||
    typeof input?.id !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(input.id)
  ) {
    return reply(400, {
      error: 'Enter your name, a valid email address and a message of up to 3,000 characters.',
    });
  }

  try {
    await storeContactMessage({ email, id: input.id, message, name });
    return reply(201, { ok: true });
  } catch {
    return reply(503, {
      error: 'We couldn’t save your message. Please try again or contact us by email.',
    });
  }
};
