import { accountSession } from './account-session.mjs';
import { bookingConfig } from './booking-config.mjs';
import { clientSpace } from './client-space.mjs';
import { contactForm } from './contact-form.mjs';
import { customBooking } from './custom-booking.mjs';
import { newsletterSignup } from './newsletter-signup.mjs';
import { patientAccess } from './patient-access.mjs';
import { practitionerAccess } from './practitioner-access.mjs';
import { staffAccess } from './staff-access.mjs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const serve = async (req, res) => {
  const path = req.url?.split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD')
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  if (!path || !/^\/(?:[\w-]+\/?)*(?:[\w-]+\.[\w]+)?$/.test(path) || path.startsWith('/api/'))
    return res.writeHead(404).end();
  const file = extname(path) ? path : path.replace(/\/$/, '') + '/index.html';
  const type = types[extname(file)];
  if (!type) return res.writeHead(404).end();
  try {
    const body = await readFile(new URL('.' + file, dist));
    res.writeHead(200, { 'Content-Length': body.length, 'Content-Type': type });
    res.end(req.method === 'GET' ? body : undefined);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
};

const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '127.0.0.1';
const handlers = [
  contactForm,
  newsletterSignup,
  accountSession,
  bookingConfig,
  customBooking,
  patientAccess,
  clientSpace,
  staffAccess,
  practitionerAccess,
];
createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  let index = 0;
  const next = () => {
    const handler = handlers[index++];
    if (handler) void handler(req, res, next);
    else void serve(req, res);
  };
  next();
}).listen(port, host, () => console.log(`Listening on ${host}:${port}`));
