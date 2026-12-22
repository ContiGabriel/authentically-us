import { accountSession } from './server/account-session.mjs';
import { bookingConfig } from './server/booking-config.mjs';
import { businessSettings } from './server/business-settings.mjs';
import { clinikoSetup } from './server/cliniko-setup.mjs';
import { contactForm } from './server/contact-form.mjs';
import { contactRetentionSettings } from './server/contact-retention-settings.mjs';
import { startContactRetentionCleanup } from './server/contact-retention.mjs';
import { customBooking } from './server/custom-booking.mjs';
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
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-runtime', test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    {
      configurePreviewServer: server => {
        server.middlewares.use(accountSession);
        server.middlewares.use(clinikoSetup);
        server.middlewares.use(bookingConfig);
        server.middlewares.use(businessSettings);
        server.middlewares.use(contactRetentionSettings);
        server.middlewares.use(contactForm);
        server.middlewares.use(customBooking);
        server.middlewares.use(staffAccess);
        server.middlewares.use(practitionerAccess);
        if (process.env.NODE_ENV !== 'test')
          server.httpServer.once('close', startContactRetentionCleanup());
      },
      configureServer: server => {
        server.middlewares.use(accountSession);
        server.middlewares.use(clinikoSetup);
        server.middlewares.use(bookingConfig);
        server.middlewares.use(businessSettings);
        server.middlewares.use(contactRetentionSettings);
        server.middlewares.use(contactForm);
        server.middlewares.use(customBooking);
        server.middlewares.use(staffAccess);
        server.middlewares.use(practitionerAccess);
        if (process.env.NODE_ENV !== 'test' && server.httpServer)
          server.httpServer.once('close', startContactRetentionCleanup());
      },
      name: 'cliniko-booking-config',
    },
  ],
});
