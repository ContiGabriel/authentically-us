# Authentically Us CIC

A responsive Vite and React remake of the Authentically Us site based on the supplied design.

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

Copy `.env.cliniko.example` to `.env.cliniko.local`. In Cliniko, enable online bookings and copy the public booking URL from **Settings → Online bookings** into `CLINIKO_BOOKING_URL`. The site uses this as a fallback for hosted booking and payment checkout.

### MySQL setup

Create a MySQL database and user for the site, and set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER` and `MYSQL_PASSWORD` in `.env.cliniko.local` or the hosting environment. Remote connections use TLS by default. Set `MYSQL_CA_FILE` if your provider supplies a custom CA certificate.

For a fresh database, run `pnpm db:setup` before using the backend. To move existing portal data, stop the old backend and keep a backup of the SQLite database, then run `pnpm db:setup /path/to/legacy.sqlite` against an empty MySQL database before starting the new backend. The import reads SQLite in read-only mode and copies the records in a single MySQL transaction. It reports a row count per table after commit.

Run `pnpm dev` for local development or `pnpm build` followed by `pnpm start` for the Node server. Use HTTPS at the deployment edge. Set a replacement key as `CLINIKO_API_KEY` in the server environment for API calls. `pnpm check:cliniko` makes a read-only authenticated request and prints its status.

### Staff portal

Set `STAFF_PORTAL_EMAIL` and a unique `STAFF_PORTAL_PASSWORD` of at least 16 characters in `.env.cliniko.local` or your hosting secret store. Restart the server and open `/sign-in`. Admins go to `/staff`, practitioners go to `/practitioner`, and patients return to the homepage with **My appointments** in the account menu. This setup supports one site staff account. Staff accounts and detailed practice reports are managed separately in Cliniko.

Staff can issue patient invites from the browser, suspend or restore patient portal access, and mark appointment change requests handled. Verify the patient’s identity before sharing their invite. The staff page links to Cliniko for calendar changes, reports and staff user management.

In the staff portal, use **Add a practitioner account** and select an active Cliniko practitioner by name. Add new practitioners in Cliniko under **Settings → Users & practitioners**, then refresh the picker. Share the initial website password via an approved channel. The `/practitioner` dashboard uses the API to list assigned individual appointments, filter by patient ID, and cancel or reschedule future appointments. Rescheduling offers Cliniko’s online-bookable availability for the same service, location and practitioner and rechecks the selected time before saving. The backend validates appointment ownership. New appointments, group bookings and in-site live reports are outside this dashboard version.

To recover a practitioner account, verify their identity and select their account under **Reset a practitioner password** in the staff portal. Share the generated link privately. It expires after 15 minutes. A successful reset invalidates outstanding links and signs the practitioner out of existing sessions.

### Account security setup

Run `pnpm db:setup` on an existing MySQL database before starting this version. It creates the additional authentication tables. Generate a distinct key for the admin and for each practitioner with `pnpm auth:key`. Add the Base32 setup key to that person's authenticator app as a time-based six-digit account. Put the matching hex keys in the server secret store. Set `STAFF_PORTAL_TOTP_KEY` for the admin and set `PRACTITIONER_TOTP_KEYS` to a JSON object mapping each Cliniko practitioner ID to their key. Restart the app after configuration. Privileged sign-ins require a configured key and the current authenticator code. To replace a lost authenticator, verify the person's identity and provision a new key through the same process.

MySQL stores rate limits for sign-in, registration and practitioner reset. The limits are five tries per identity in 15 minutes and 20 per connecting IP per minute, per action. When the app runs behind a reverse proxy, apply request limits at the edge. You can configure `AUTH_TRUSTED_PROXY_IP` with the direct proxy's exact socket address if that proxy overwrites `X-Real-IP` with the verified client address.

### My appointments pilot

The separate `/my-appointments` pilot lists upcoming individual appointments. To enable it, add `PATIENT_PORTAL_ORIGIN` (the exact site origin, using HTTPS except for localhost) and `PATIENT_PORTAL_SECRET` (32 cryptographically random bytes encoded as 64 hex characters) to the server environment. Use a distinct secret per environment. Restart the server after configuration.

Run `pnpm patient:access-code <cliniko-patient-id>` on the backend after verifying the patient’s identity and record. Send the 15-minute invite only to the email displayed from the verified Cliniko patient record. Registration requires that same email. Issuing a new invite replaces any previous invite, and the staff portal can revoke it. Registration links one account to that Cliniko profile. Later sign-ins use the chosen email and password at `/sign-in`. The server stores password hashes and hashed session tokens in MySQL and verifies appointment ownership. Password reset and recovery are outside this pilot.

Set `CLINIKO_FOLLOWUP_TYPE_IDS` to the comma-separated Cliniko IDs for follow-up services. The site uses the signed-in patient’s linked record for direct follow-up bookings. Cliniko’s hosted fallback URLs have their own access rules.

Set `CLINIKO_INITIAL_TYPE_ID` to restrict the public booking page to the initial consultation type.

For the custom interface, set `CLINIKO_CUSTOM_BUSINESS_IDS` and `CLINIKO_CUSTOM_PRACTITIONER_IDS` to comma-separated Cliniko IDs, configure the existing `PATIENT_PORTAL_ORIGIN`, then set `CLINIKO_CUSTOM_BOOKING=true` and restart the backend. Use individual services that are enabled for online booking and don’t require Cliniko’s checkout, custom booking-policy acceptance, or additional intake fields. The custom form uses Cliniko’s online availability and creates appointments through its practice API. Payment-enabled services and bookings needing Cliniko’s hosted workflow should use the hosted booking link.

Use `pnpm patient:change-requests` on the backend to check pending requests. Once handled in Cliniko, run `pnpm patient:change-requests <appointment-id> --close`. There is no automatic notification.

Patients can reschedule an upcoming individual appointment in **My appointments** using Cliniko’s online availability for the same practitioner, service and location. The site rechecks the time before updating the existing booking. Appointments with a custom duration can be referred to the practice through **Ask the practice to make a change**.

In Cliniko, add the appointment cancellation link placeholder to the applicable confirmation and reminder templates. Review the online cancellation notice and paid-booking rules in Cliniko. [Cliniko cancellation setup](https://help.cliniko.com/en/articles/1023945-let-patients-cancel-their-appointments)

### Newsletter

The newsletter form lives at `/resources#newsletter` and stores new sign-ups in MySQL. Each signup records the consent timestamp and consent wording version. Version `newsletter-v1` uses the wording in `newsletter.consent` in the British English catalogue.

Administrators can download new sign-ups from **Newsletter subscribers** in the staff portal for import into their mailing platform. Existing Wix subscriptions stay in Wix. Use the mailing platform to send campaigns and manage unsubscribes.

## Logo concepts

Open `/logo-concepts` on the local preview for the five concepts, their rationale and downloadable SVGs. A standalone comparison sheet is in `public/logos/concepts.svg`.

## Contact form

The `/contact` form saves enquiries in MySQL. Open **Contact inbox** in the admin dashboard to find pending enquiries, reply by email and mark them as handled. The inbox shows up to 50 pending messages at a time, oldest first. Handled enquiries stay in the database. The form does not send email notifications.

The form uses `PATIENT_PORTAL_ORIGIN` for its same-origin check when configured. Set `CONTACT_FORM_ORIGIN` if the contact page uses a different origin.
