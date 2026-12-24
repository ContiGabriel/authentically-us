# Authentically Us CIC

A responsive Vite and React remake of the Authentically Us site based on the supplied design.

## Deploy to a VPS

See the [Ubuntu VPS deployment guide](deploy/README.md) for the production release package, HTTPS, MySQL backups and deployment from Windows.

## Run locally

Use Node.js 24 or newer and pnpm. The backend uses MySQL.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm build` to generate the static site in `dist/`, or `pnpm preview` to serve the production build locally.
Run `pnpm typecheck` to check the application types. Use `pnpm`, not `npm install`, because the dependency tree is managed by `pnpm-lock.yaml`.
Run `pnpm lint:check` for a non-mutating ESLint check, or `pnpm lint` to apply ESLint fixes. The ESLint config checks TypeScript, React, React Hooks, TanStack Query usage, and Node scripts. It also enforces arrow functions and alphabetical import, object, and JSX prop ordering; CSS-in-JS style objects are exempt from object sorting because declaration order affects the cascade. Run `pnpm format:check` to check formatting or `pnpm format` to apply oxfmt formatting. VS Code uses the Oxc formatter on save.

The site uses DM Sans for its main text and Fraunces for display treatments. TanStack Router handles the public routes and development-only previews; TanStack Query is configured for future authenticated data, but the previews still use fictional data and do not fetch records.

Frontend code lives in `src/`: `main.tsx` sets up providers and routes, `pages/` holds page-level views, and `components/` holds the shared layout and action link. `site.ts` contains shared site data. MUI supplies icons, interactive primitives and the theme; reusable styled components and `sx` objects in `src/theme/` handle responsive layouts and visual treatments. `CssBaseline` retains only site-wide element resets and font faces.

The site header stays visible while scrolling. Its soft backdrop and shadow appear after scrolling; anchor links leave room below the header for their target content.

Translation keys in `src/i18n/` use camelCase. API responses currently contain English error messages; `translateError` maps those messages to the camelCase keys in the API-error catalogue. The current English singular/plural variants use explicit `One` and `Other` keys.

## Public pages

The production build writes an HTML entry for each of the nine live sitemap paths, including the original policy URLs. The resource hub bundles the four PDFs at their existing paths. The therapy, fees, founder, visitor and policy pages use adapted copy from the live site. Review the adapted policies before publication.

## Cliniko booking and backend

Copy `.env.cliniko.example` to `.env.cliniko.local` for local server configuration. Configure Cliniko in the administrator portal after the database is ready.

### MySQL setup

Create a MySQL database and user for the site, and set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER` and `MYSQL_PASSWORD` in `.env.cliniko.local` or the hosting environment. Remote connections use TLS by default. Set `MYSQL_CA_FILE` if your provider supplies a custom CA certificate.

For a fresh database, run `pnpm db:setup` before using the backend. To move existing portal data, stop the old backend and keep a backup of the SQLite database, then run `pnpm db:setup /path/to/legacy.sqlite` against an empty MySQL database before starting the new backend. The import reads SQLite in read-only mode and copies the records in a single MySQL transaction. It reports a row count per table after commit.

On Railway, set `MYSQL_HOST` to the MySQL service's private `*.railway.internal` hostname using the service's `RAILWAY_PRIVATE_DOMAIN` reference. The app defaults to Railway's encrypted private network on this hostname when running on Railway. Set `MYSQL_TLS=true` or provide `MYSQL_CA_FILE` if the database has a trusted TLS certificate. Use `pnpm db:setup` as the pre-deploy command.

The web server binds to `0.0.0.0` on Railway and uses the service's `PORT`. If you set a target port under Public Networking, match it to `PORT`. Remove any `HOST` override pointing at localhost.

Run `pnpm dev` for local development or `pnpm build` followed by `pnpm start` for the Node server. Use HTTPS at the deployment edge. Use the Cliniko settings page to replace the API key. `pnpm check:cliniko` makes a read-only authenticated request and prints its status.

### Admin portal

Open `/sign-in` to access the staff or practitioner portal. Set `STAFF_PORTAL_EMAIL`, a unique `STAFF_PORTAL_PASSWORD` of at least 13 characters, and `STAFF_PORTAL_TOTP_KEY` in the server environment. Set `STAFF_PORTAL_NAME` to display the administrator’s first-name and surname initials in the account menu. Without it, the menu derives initials from the email address.
Generate an authenticator key with `pnpm auth:key`. Add the Base32 key to your authenticator app and configure the matching hex key on the server. Restart the app after changing the settings. Run `pnpm db:setup` to create the authentication tables if needed. MySQL stores sign-in rate limits.

The admin portal manages the contact inbox, practitioner accounts and placement approvals. Run `pnpm db:setup` when deploying practitioner admin access to add the permissions table. In **Practitioners**, an admin can grant or remove full staff access for a regular practitioner with an active account. Practitioner admins keep their own sign-in and practitioner pages, and can open **Staff portal** from their account menu.

### Practitioner portal

Run `pnpm db:setup` to add the practitioner portal tables. Generate a stable, separate encryption key with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and set it as `PRACTITIONER_ENCRYPTION_KEY` in the server environment. Keep a secure backup of this key so existing authenticator enrollments can survive recovery. Configure `PATIENT_PORTAL_ORIGIN` on the same service.

In `/admin`, open **Practitioners**, choose an active Cliniko practitioner and enter their verified work email. Share the invitation privately with that address. The invitation expires in one hour. The recipient sets a password and enrolls an authenticator, then signs in at `/practitioner` to see their assigned upcoming individual appointments.

To reset a practitioner or student password, open **Staff portal → Practitioners → Reset password**. Share the single-use link privately with the account’s verified work email. It expires after 30 minutes. The recipient needs their existing authenticator code. Completing the reset signs the account out on all devices.

If a practitioner or student loses access to their authenticator, another admin can use **Practitioners → Reset authenticator** and share the single-use link privately. The recipient enters their current password and verifies a code from the new authenticator. Completing setup replaces the old key and ends all existing sessions. Either kind of reset link replaces any earlier reset link for that account.

To reset the original environment-configured admin password, update `STAFF_PORTAL_PASSWORD` in the deployment environment and restart the app. The existing authenticator entry still applies. Practitioner admins use the practitioner reset flow.

To rotate the original admin’s authenticator, run `pnpm auth:key`, set `STAFF_PORTAL_TOTP_KEY` to the new hex key in the deployment environment, and restart the app. Enrol the matching setup key in the authenticator app.

Set a placement start date and optional target for student practitioners. Admins and regular practitioners can review placement hours. Confirm attendance and eligibility before approving completed client-contact appointments. Cancelled, archived and no-show appointments are ineligible. Students can see approved time and download a PDF filtered by the dates they select. Reports omit patient names and clinical notes. The portal task summary highlights students with unapproved sessions in the recent 30-day review range. Older sessions remain available through the date filters.

### Practitioner work hours

Run `pnpm db:setup` before deploying the work-hours log to create `practitioner_work_hours` and `practitioner_work_hours_sync`. The first synchronisation imports eligible completed individual appointments and assigned discovery calls from Cliniko, including appointments whose attendance has yet to be marked. The production server synchronises every ten minutes, revisits the previous 30 days and catches up after downtime. The portal also requests synchronisation when its work-hours data is loaded.

Each appointment is captured once with its practitioner, UK work date and suggested contact and administration minutes. Practitioners review entries in **Needs review**, confirm the actual minutes or mark an entry as not worked. Only confirmed minutes count in the weekly, monthly and yearly totals. Corrections preserve the original imported duration and a timestamped review history. The log remains available when Cliniko is disconnected, and later changes or deletions in Cliniko cannot overwrite or remove saved entries. Appointments removed from Cliniko before their first successful import cannot be reconstructed automatically. Work-hour records contain no patient names or clinical notes.

Use **Add manual entry** to record work missing from the appointment log, including training, meetings and other administration. Manual entries are confirmed at creation and can be corrected or marked not worked. A retry of the same submission does not create another record. Use **Download report** to export a branded PDF for any date range, including all confirmed history. The report is generated from saved confirmed entries and does not require a Cliniko connection.

### Public booking

After running `pnpm db:setup`, sign in as an administrator and open **Cliniko settings** in the portal. Enter an API key (an existing environment key is available without being displayed), test the connection, and select the business, practitioner and appointment type. Enable discovery booking if required and test the full configuration before saving with your password and a fresh authenticator code. The key is encrypted with a domain-separated key derived from `PRACTITIONER_ENCRYPTION_KEY`. Save that server key securely across deployments. Until setup is saved, Cliniko-dependent endpoints and navigation are disabled. The contact inbox and supervision remain available. The settings validation uses read-only Cliniko requests.

Use **Remove API key** in Cliniko settings to disconnect the website. Confirm with your administrator password and a fresh authenticator code. Removing the stored key disables Cliniko features and retains the configuration for future setup. Revoke the key separately in Cliniko under **My info → API keys** if it should be invalidated at the provider.

Use **Disable discovery calls** to stop new online bookings while keeping the rest of the Cliniko integration active. Use **Clear all settings** to remove the saved key and practice/appointment configuration together. Both actions require administrator verification and can be saved even if Cliniko is temporarily unavailable.

Configure the Cliniko discovery appointment type for 25 minutes to reserve 15 minutes of client contact and 10 minutes of admin time. The website advertises 15 minutes and only offers times when Cliniko has the full 25-minute slot available. Set **Settings → Online bookings → Max appointments per day segment** to Unlimited to return every available appointment time. This setting applies to all online bookings at the practice. The calendar enables dates returned by Cliniko for the selected month.

Run `pnpm db:setup` before deploying so the durable discovery booking requests table exists. The form collects name, email, telephone and acknowledgement of the privacy policy. Confirmation is sent only after Cliniko returns the expected patient appointment and the conflict check reports no conflict. Cliniko's confirmation email configuration must also be enabled if the practice expects email confirmations.

Booking writes are serialized across application instances sharing MySQL. Each request has a unique reference, allowing identical retries to return an existing confirmation or reconcile an uncertain Cliniko response. The patient external reference and appointment notes contain that booking reference. The website does not automatically combine patients by unverified email address.

An uncertain booking gives the client their reference and displays a review item in the staff contact inbox after a short grace period. Staff should locate the patient and appointment in Cliniko using the reference or recorded IDs, check for duplicates and conflicts, contact the client as appropriate, then mark the item reviewed. This releases the website's hold. Booking requests retain IDs, status and a fingerprint, while contact details remain in Cliniko.

Run `pnpm test:discovery` against local MySQL to exercise the booking flow with mocked Cliniko responses. The test uses synthetic data, cleans its own rows and makes no real Cliniko API writes.

## Automated tests

The Vitest suite covers server validation and permissions, discovery booking and assignment, supervision, placement approvals, configuration, accessibility, browser recovery flows and help search. Browser component tests run in jsdom.

- `pnpm test` builds the production site, then runs all tests.
- `pnpm test:coverage` additionally creates an HTML report at `coverage/index.html` and an LCOV report at `coverage/lcov.info`.
- `pnpm exec vitest` runs tests in watch mode. Use `pnpm exec vitest run <test-file>` to run an individual suite.

The discovery booking integration tests require a configured local MySQL database and the production asset checks require a current build. Initialise the local test database with `pnpm db:setup` before running the full suite. Live Cliniko requests are replaced with test fixtures. Coverage reports are generated locally and ignored by Git.

## Contact form

The `/contact` form saves enquiries in MySQL. Administrators and regular practitioners can open **Contact inbox** to find pending enquiries, reply by email and mark them as handled. The inbox shows up to 50 pending messages at a time, oldest first. The **Handled** tab lists completed enquiries, including the handling date and practitioner when available. The form does not send email notifications.

Run `pnpm db:setup` before deploying contact retention settings. Administrators and practitioner admins can open **Settings → Data retention** to choose how many days after handling an enquiry it should be permanently deleted. The default is to retain handled enquiries indefinitely. Saving an enabled policy removes existing expired handled messages, and cleanup runs every hour while the application is running. Unhandled enquiries and the non-message audit events are retained.

The form uses `PATIENT_PORTAL_ORIGIN` for its same-origin check when configured. Set `CONTACT_FORM_ORIGIN` if the contact page uses a different origin.

## Portal audit trail

Run `pnpm db:setup` before starting a release that uses the `portal_audit_events` table. The app records successful invitations, enrolments, password and authenticator resets, admin grants and removals, account suspension, restoration and deletion, placement approvals and reversals, and messages marked as handled. Existing records keep their original timestamps and have no retroactive audit entries.

Audit rows contain the time, actor, action, target ID and, for placement hours, appointment ID. The environment-configured administrator is recorded as `original-admin`. Use a named practitioner admin account for everyday management to identify the actor individually. The audit trail is available to authorised database operators. Where database grants can be scoped per table, give the application only `INSERT` on `portal_audit_events` and use a separate read-only account for audit review.
