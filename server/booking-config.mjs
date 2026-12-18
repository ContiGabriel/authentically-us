import { publicBookingUrl } from './cliniko.mjs';
import { discoveryBooking } from './discovery-booking-config.mjs';

export const bookingConfig = (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/booking-config') return next();
  if (req.method !== 'GET') {
    res.writeHead(405, { Allow: 'GET' }).end();
    return;
  }
  res.writeHead(200, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' });
  let bookingUrl = publicBookingUrl();
  const practiceUrl = bookingUrl ? new URL(bookingUrl).origin : '';
  const type = discoveryBooking.service;
  if (bookingUrl && type) {
    if (!/^[1-9]\d{0,19}$/.test(type)) bookingUrl = '';
    else {
      const url = new URL(bookingUrl);
      url.searchParams.set('appointment_type_id', type);
      url.searchParams.set('practitioner_id', discoveryBooking.practitioner);
      url.searchParams.set('business_id', discoveryBooking.business);
      bookingUrl = url.href;
    }
  }
  res.end(JSON.stringify({ bookingUrl, practiceUrl }));
};
