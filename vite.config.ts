import { accountSession } from './server/account-session.mjs';
import { bookingConfig } from './server/booking-config.mjs';
import { clientSpace } from './server/client-space.mjs';
import { contactForm } from './server/contact-form.mjs';
import { customBooking } from './server/custom-booking.mjs';
import { newsletterSignup } from './server/newsletter-signup.mjs';
import { patientAccess } from './server/patient-access.mjs';
import { practitionerAccess } from './server/practitioner-access.mjs';
import { staffAccess } from './server/staff-access.mjs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const localPortal = /^http:\/\/(127\.0\.0\.1|localhost):(\d+)$/.exec(
  process.env.PATIENT_PORTAL_ORIGIN || '',
);

export default defineConfig({
  ...(localPortal
    ? { server: { host: localPortal[1], port: Number(localPortal[2]), strictPort: true } }
    : {}),
  plugins: [
    react(),
    {
      configurePreviewServer: server => {
        server.middlewares.use(accountSession);
        server.middlewares.use(bookingConfig);
        server.middlewares.use(contactForm);
        server.middlewares.use(newsletterSignup);
        server.middlewares.use(customBooking);
        server.middlewares.use(patientAccess);
        server.middlewares.use(clientSpace);
        server.middlewares.use(staffAccess);
        server.middlewares.use(practitionerAccess);
      },
      configureServer: server => {
        server.middlewares.use(accountSession);
        server.middlewares.use(bookingConfig);
        server.middlewares.use(contactForm);
        server.middlewares.use(newsletterSignup);
        server.middlewares.use(customBooking);
        server.middlewares.use(patientAccess);
        server.middlewares.use(clientSpace);
        server.middlewares.use(staffAccess);
        server.middlewares.use(practitionerAccess);
      },
      name: 'cliniko-booking-config',
    },
  ],
});
