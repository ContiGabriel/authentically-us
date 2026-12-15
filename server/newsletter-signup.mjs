import { storeNewsletterSignup } from './patient-accounts.mjs';
import { isPublicFormOrigin } from './public-form-origin.mjs';

const windowMs = 10 * 60_000;
const attemptsByAddress = new Map();
let windowStarted = 0;
let attempts = 0;

export const newsletterSignup = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/newsletter') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const reply = (status, body) => res.writeHead(status).end(JSON.stringify(body));
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(405, { error: 'Method not allowed.' });
  }
  if (!isPublicFormOrigin(req)) return reply(403, { error: 'Sign up from the newsletter section on this site.' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return reply(415, { error: 'Invalid request.' });
  }

  const now = Date.now();
  if (now - windowStarted >= windowMs) {
    windowStarted = now;
    attempts = 0;
    attemptsByAddress.clear();
  }
  const address = req.socket.remoteAddress;
  const addressAttempts = attemptsByAddress.get(address) ?? 0;
  if (attempts >= 120 || addressAttempts >= 20) {
    res.setHeader('Retry-After', Math.ceil((windowStarted + windowMs - now) / 1000));
    return reply(429, { error: 'Too many sign-up attempts. Please try again in a few minutes.' });
  }
  attempts++;
  attemptsByAddress.set(address, addressAttempts + 1);

  let input;
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length;
      if (bytes > 4096) return reply(413, { error: 'Request is too large.' });
      chunks.push(chunk);
    }
    input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return reply(400, { error: 'Invalid request.' });
  }
  if (input?.website) return reply(400, { error: 'Please leave the website field blank.' });
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  if (!name || name.length > 100 || /\p{Cc}/u.test(name) || email.length > 254 ||
    !/^[\x21-\x7e]+$/.test(email) || !/^[^@]+@[^@]+\.[^@]+$/.test(email) || input?.consent !== true) {
    return reply(400, { error: 'Enter your name and a valid email address, and agree to receive the newsletter.' });
  }

  try {
    await storeNewsletterSignup({ email, name });
    return reply(200, { ok: true });
  } catch {
    return reply(503, { error: 'We couldn’t save your sign-up. Please try again.' });
  }
};
