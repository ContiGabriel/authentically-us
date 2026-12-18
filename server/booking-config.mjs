import { discoveryEnabled, readClinikoSettings } from './discovery-booking-config.mjs';

export const bookingConfig = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/booking-config') return next();
  if (req.method !== 'GET') {
    res.writeHead(405, { Allow: 'GET' }).end();
    return;
  }
  res.writeHead(200, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' });
  let config;
  try {
    config = await readClinikoSettings();
  } catch {
    return res.end(JSON.stringify({ bookingEnabled: false, configured: false }));
  }
  const bookingEnabled = discoveryEnabled(config);
  res.end(JSON.stringify({ bookingEnabled, configured: config.setupComplete }));
};
