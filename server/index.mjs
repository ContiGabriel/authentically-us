import { accountSession } from './account-session.mjs';
import { bookingConfig } from './booking-config.mjs';
import { businessSettings } from './business-settings.mjs';
import { clinikoSetup } from './cliniko-setup.mjs';
import { contactForm } from './contact-form.mjs';
import { startContactNotifications } from './contact-notifications.mjs';
import { contactRetentionSettings } from './contact-retention-settings.mjs';
import { startContactRetentionCleanup } from './contact-retention.mjs';
import { customBooking } from './custom-booking.mjs';
import { health } from './health.mjs';
import { practitionerAccess } from './practitioner-access.mjs';
import { startWorkHoursSync } from './practitioner/work-hours-sync.mjs';
import { privatePage, securityHeaders } from './security-headers.mjs';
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
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const serve = async (req, res) => {
  const path = req.url?.split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD')
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  if (path === '/client-portal' || path === '/client-portal/')
    return res.writeHead(308, { Location: '/book-a-discovery-call' }).end();
  if (
    !path ||
    !/^\/(?:[\w-]+\/)*(?:[\w-]+(?:\.[\w-]+)*)?\/?$/.test(path) ||
    path.startsWith('/api/')
  )
    return res.writeHead(404).end();
  const file = extname(path) ? path : path.replace(/\/$/, '') + '/index.html';
  const type = types[extname(file)];
  if (!type) return res.writeHead(404).end();
  try {
    const body = await readFile(new URL('.' + file, dist));
    const cacheControl =
      file.endsWith('.html') || file === '/robots.txt' || file === '/sitemap.xml'
        ? privatePage(path)
          ? 'private, no-store'
          : 'no-cache'
        : /^\/assets\/[^/]+-[\w-]{8}\.[\w]+$/.test(file)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=604800';
    res.writeHead(200, {
      'Cache-Control': cacheControl,
      'Content-Length': body.length,
      'Content-Type': type,
    });
    res.end(req.method === 'GET' ? body : undefined);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
};

const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || (process.env.RAILWAY_ENVIRONMENT_ID ? '0.0.0.0' : '127.0.0.1');
const handlers = [
  health,
  contactForm,
  accountSession,
  clinikoSetup,
  bookingConfig,
  businessSettings,
  contactRetentionSettings,
  customBooking,
  practitionerAccess,
  staffAccess,
];
createServer((req, res) => {
  securityHeaders(req, res);
  const fail = () => {
    if (res.headersSent) return res.destroy();
    res.writeHead(500, { 'Cache-Control': 'no-store' }).end();
  };
  let index = 0;
  const next = () => {
    const handler = handlers[index++];
    try {
      void Promise.resolve(handler ? handler(req, res, next) : serve(req, res)).catch(fail);
    } catch {
      fail();
    }
  };
  next();
}).listen(port, host, () => {
  console.log(`Listening on ${host}:${port}`);
  if (process.env.NODE_ENV !== 'test') {
    startWorkHoursSync();
    startContactRetentionCleanup();
    startContactNotifications();
  }
});
