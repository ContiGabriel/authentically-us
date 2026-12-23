import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    coverage: {
      exclude: ['src/**/*.d.ts'],
      include: ['src/**/*.{ts,tsx}', 'server/**/*.mjs'],
      provider: 'v8',
      reporter: ['text-summary', 'html', 'lcov', 'json-summary'],
      reportOnFailure: true,
      reportsDirectory: 'coverage',
      thresholds: {
        branches: 32,
        functions: 32,
        lines: 40,
        'server/account-session.mjs': { branches: 80, lines: 95 },
        'server/auth-guards.mjs': { branches: 83, lines: 95 },
        'server/booking-patient-details.mjs': { branches: 90, lines: 100 },
        'server/cliniko-setup-check.mjs': { branches: 95, lines: 95 },
        'server/contact-form.mjs': { branches: 90, lines: 100 },
        'server/contact-retention-settings.mjs': { branches: 95, lines: 95 },
        'server/contact-retention.mjs': { branches: 90, lines: 95 },
        'server/custom-booking.mjs': { branches: 85, lines: 90 },
        'server/discovery-booking-config.mjs': { branches: 85, lines: 95 },
        'server/practitioner-supervision.mjs': { branches: 88, lines: 95 },
        'server/practitioner/session-route.mjs': { branches: 90, lines: 95 },
        'server/practitioner/work-hours-route.mjs': { branches: 80, lines: 80 },
        'server/practitioner/work-hours-store.mjs': { branches: 85, lines: 95 },
        'src/components/help/helpCatalog.ts': { branches: 90, lines: 100 },
        statements: 40,
      },
    },
    environment: 'node',
    fileParallelism: false,
    include: ['tests/**/*.test.{mjs,ts,tsx}'],
    restoreMocks: true,
    testTimeout: 20000,
    unstubEnvs: true,
  },
});
