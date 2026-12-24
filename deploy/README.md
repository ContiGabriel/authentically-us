# Deploy Authentically Us to a Fasthosts Ubuntu VPS

This setup is designed for a VPS 2 (2 vCPU, 4 GB RAM, 120 GB NVMe). Build the release on your development computer and upload it to the server. The VPS runs Caddy, Node.js and MySQL as separate services. Caddy manages HTTPS certificates, the Node service runs scheduled work-hours and retention tasks, and MySQL stores the portal data.

## One-time server setup

1. Provision the Ubuntu VPS and connect over SSH using a separate administrator account and SSH keys. Keep an existing SSH session open while testing firewall changes.
2. In the Fasthosts firewall, allow TCP 80 and 443 for the website and TCP 22 for your SSH management access. MySQL (3306) and Node (4173) are private loopback services. Make sure the server firewall agrees with the provider firewall.
3. Install the latest security updates, MySQL server/client, curl and gzip. Use the supported MySQL package for your Ubuntu version. If migrating from MySQL 9.7, use a compatible MySQL release and confirm the supported upgrade path before importing the database.
4. Install Node.js 26 LTS system-wide using a trusted Linux distribution package or verified official binary. Install the same pnpm version as the development project, currently `npm install -g pnpm@12.30.1`. Install Caddy using its official Ubuntu package instructions. The `node`, `pnpm`, `mysql`, `mysqldump` and `caddy` commands must be available in `/usr/local/bin` or `/usr/bin`.

Official references:

- [Fasthosts Ubuntu VPS](https://www.fasthosts.co.uk/virtual-private-servers/ubuntu-vps)
- [Fasthosts firewall guidance](https://www.fasthosts.co.uk/blog/vps-firewall-what-do-you-need-to-know/)
- [Node.js downloads](https://nodejs.org/en/download)
- [MySQL APT repository](https://dev.mysql.com/doc/mysql-apt-repo-quick-guide/en/)
- [Caddy installation](https://caddyserver.com/docs/install)

### Create the database

Use the MySQL administrative shell on the VPS. Replace the example password with a strong, randomly generated password, and keep it in the protected server configuration files only.

```sql
CREATE DATABASE authentically_us CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
CREATE USER 'authentically_us'@'localhost' IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, SHOW VIEW, TRIGGER ON authentically_us.* TO 'authentically_us'@'localhost';
```

Configure MySQL to listen on 127.0.0.1. The application and backup client connect over TCP on the same server. If your MySQL installation resolves TCP loopback accounts differently, use the matching local account shown by MySQL. Do not grant global database privileges.

### Prepare the first release on your computer

From the project directory in PowerShell:

```powershell
pnpm install --frozen-lockfile
pnpm test:coverage
pnpm release
```

The command creates a timestamped `.tar.gz` and matching `.sha256` file in `releases/`. It includes the built website, backend, production lockfile and deployment files. Local environment files, credentials, `node_modules`, Git data and generated coverage are excluded. Upload both files to the VPS using SCP, replacing the filename and account in this example with your own:

```powershell
scp releases/authentically-us-RELEASE.tar.gz releases/authentically-us-RELEASE.tar.gz.sha256 admin@SERVER_IP:~/
```

### Configure the services on the VPS

In your SSH session, extract the deployment kit from the release and initialise the service directories. The setup script preserves any existing application configuration.

```bash
sha256sum -c authentically-us-RELEASE.tar.gz.sha256
tar -xzf authentically-us-RELEASE.tar.gz deploy
sudo bash deploy/setup.sh
sudoedit /etc/authentically-us/app.env
sudoedit /etc/authentically-us/mysql-backup.cnf
```

Set the database password in both configuration files. The supplied `PATIENT_PORTAL_ORIGIN=https://authenticallyus.co.uk` sets the primary public HTTPS address. Configure the original administrator email, name, password and authenticator. Generate the 40-character hex authenticator key with `pnpm auth:key` on your own computer. Keep the corresponding Base32 setup key in your authenticator. Generate a stable 32-byte encryption key for a new deployment with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

If migrating an existing database, **copy the original `PRACTITIONER_ENCRYPTION_KEY` unchanged**. It encrypts practitioner authenticator secrets and the saved Cliniko API key. Losing it makes existing encrypted settings unusable. Preserve the administrator's authenticator key if retaining their current sign-in.

Use the provided Caddyfile as the initial configuration for a dedicated VPS. It serves `authenticallyus.co.uk` and redirects `www.authenticallyus.co.uk` to it. The canonical host must match `PATIENT_PORTAL_ORIGIN`. Do not overwrite an existing Caddy configuration serving other sites. The configuration recognises Cloudflare's published proxy addresses, passes the verified visitor IP address to Node.js and keeps the internal health endpoint private.

```bash
sudo cp deploy/Caddyfile.example /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Caddy manages certificates and renewals once DNS and the firewall are ready. If the domain is still pointing at Railway or another live server, prepare everything on the VPS first, and change DNS only at the planned cutover.

### Cloudflare and the domain names

Manage the website DNS records in [Cloudflare](https://dash.cloudflare.com/da7178683e90979ebf5de481e79acfe8/authenticallyus.co.uk). Once the VPS is ready and you are ready to move the website, update these records in the `authenticallyus.co.uk` zone:

| Type  | Name  | Content                 | Initial proxy status |
| ----- | ----- | ----------------------- | -------------------- |
| A     | `@`   | VPS public IPv4 address | DNS only             |
| CNAME | `www` | `authenticallyus.co.uk` | DNS only             |

An AAAA record is optional and should point to the VPS only if IPv6 has been configured and tested. Remove or update any conflicting existing website A, AAAA or CNAME records at cutover. Preserve the existing mail and domain verification records (including MX and TXT). Confirm HTTPS works on both hostnames before turning on Cloudflare's proxy.

If you choose to enable Cloudflare's proxy/CDN, use **Full (strict)** SSL/TLS encryption once Caddy has obtained valid certificates. Keep Cloudflare's standard caching of public assets and add a Cache Rule to bypass `/api`, `/api/*`, `/admin*`, `/practitioner*`, `/sign-in*`, `/book-a-discovery-call*`, `/booking-confirmation*` and `/client-portal*`. The server also marks those responses as private and non-cacheable. Leave Caddy's automatic HTTP-to-HTTPS redirect in place and ensure Cloudflare allows `/.well-known/acme-challenge/*` through for certificate renewal. Check the trusted proxy IP ranges against [Cloudflare's published list](https://www.cloudflare.com/ips/) during server maintenance. Continue using the VPS IP address for SSH and publishing.

### Add authenticallyus.org later

When the `.org` domain becomes available, create its own `@` A record pointing to the VPS and a `www` CNAME pointing to `authenticallyus.org`. Preserve any existing `.org` mail records. Enable the commented `.org` block at the bottom of `/etc/caddy/Caddyfile`, validate the configuration and reload Caddy. It will obtain certificates for both `.org` hostnames and permanently redirect visitors to the corresponding `.co.uk` page, including its path and query string. Bookings, portal sign-in and cookies will continue to use the primary `.co.uk` origin.

If you choose `.org` as the primary website address later, update `PATIENT_PORTAL_ORIGIN` and the Caddy site and redirect blocks together, then restart the app. The existing database and registered accounts remain available.

References: [Cloudflare DNS proxy status](https://developers.cloudflare.com/dns/proxy-status/), [Full (strict) TLS](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/), [Cloudflare caching](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/) and [Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https).

### First deployment and later updates

```bash
sudo authentically-us-deploy ~/authentically-us-RELEASE.tar.gz
```

For future releases, run this command from the project directory on Windows. It uses Node.js, pnpm and Windows OpenSSH. To check the build and prepare a release locally without uploading it, run `pnpm run deploy --dry-run`.

```powershell
pnpm run deploy
```

The publishing command runs lint, builds and tests the application, creates the archive, uploads it with its checksum, and runs the deployment over SSH. The server verifies the checksum and production configuration, installs only runtime dependencies, backs up MySQL, applies the additive schema setup, switches to the new release and restarts the Node service. A failed readiness check switches back to the previous release and restarts it. The database is not automatically restored during application rollback; additive schema changes remain available and backups are preserved. The daily backup timer starts automatically after a healthy deployment. The code and assets are installed in `/opt/authentically-us/releases` with `/opt/authentically-us/current` pointing to the active version. Restarting the app ends original-admin in-memory sessions.

Publishing upgrades the original VPS Caddy configuration automatically. If you customised it, merge the maintenance rules from `deploy/Caddyfile.example` into your configuration before publishing. The deploy script checks for an exact match, so include your custom settings in the template too. Validate and reload Caddy before retrying.

### Maintenance

After the first deployment, use these commands from the project directory. Each connects to the VPS over SSH.

```powershell
pnpm run maintenance on
pnpm run maintenance status
pnpm run maintenance off
```

Caddy serves a standalone page with HTTP 503 during database backup, schema setup and restart. The site reopens after a successful health check or healthy rollback. A manual pause stays in place across releases. If an interrupted deployment leaves the page visible, check the service and use `off` to clear the pause once both health checks pass. The command refuses to reopen the site during a deployment.

## Verify and operate

The publishing command checks production dependencies for high and critical security advisories before uploading a release. Run `pnpm audit` regularly to check build dependencies as well.

Before opening the website to clients, verify the following on the actual VPS and public domain.

- HTTPS is enforced, Cloudflare uses Full (strict) if enabled, and private portal and API responses are never cached by the CDN.
- Responses include `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. Exercise booking, sign-in, Google Maps and the verification badge in both themes.
- MySQL and Node listen on loopback and cannot be reached from the internet. SSH uses key authentication and is restricted to the administrators who need it.
- Test a backup restoration on a separate database using the matching encryption key. Keep encrypted off-server copies and define a retention period for backups. Protect the server environment file and keep the recovery key separately from the database backup.
- Test practitioner, student and administrator permissions using dedicated test accounts, including account suspension and fresh verification for sensitive account changes.

```bash
sudo systemctl status authentically-us caddy mysql
curl --fail http://127.0.0.1:4173/api/health
sudo journalctl -u authentically-us -n 100 --no-pager
sudo systemctl list-timers authentically-us-backup.timer
sudo authentically-us-backup
```

The readiness endpoint checks the database connection and responds with a generic success or failure. Once DNS points to the VPS, open the public HTTPS website and sign in. Check the public pages, account authentication, booking configuration, contact inbox and staff reports. For a new installation, configure Cliniko from the administrator portal. If you migrated its configuration, test the saved connection from the portal before enabling discovery booking.

## Migrate existing data

For an existing production MySQL database, plan a short maintenance window. Take an encrypted backup/export from the old host, restore it into the new database using a MySQL administrator account, and preserve the matching encryption and authentication keys. Stop writes on the old service before exporting the final copy to avoid lost enquiries, work hours or bookings. Run the new deployment (which applies schema setup), test its routes and sign-in, verify the practice data, then change DNS. Do not run two live booking-enabled instances with different databases during cutover. Keep the old deployment available until you have verified the new one, but stop its application service during the cutover.

For an existing SQLite database, follow the repository README's one-time import process into an empty MySQL schema.

## Backups and recovery

The VPS runs a database backup at 03:00 UTC daily and before each deployment. To take an extra backup from Windows PowerShell, run this from the project directory. The SSH command uses the verified server identity saved during setup.

```powershell
ssh -o StrictHostKeyChecking=yes -o UserKnownHostsFile=releases/fasthosts_known_hosts root@77.68.5.243 'authentically-us-backup && systemctl list-timers authentically-us-backup.timer'
```

For routine website updates from the project directory on Windows, run `pnpm run deploy`. This publishes the current local files, including uncommitted changes, to production. Use your current SSH credentials. The temporary setup key was revoked. The publisher uses the saved host key when available, or the normal Windows SSH trust store. The server restarts the app, which signs out the original administrator.

The deploy script backs up the database before each release. The enabled backup timer creates a compressed database dump daily. Dumps are stored with root-only permissions in `/var/backups/authentically-us`. A database dump contains private practice records. Copy encrypted backups to independent storage, keep a securely stored copy of `/etc/authentically-us/app.env` and test restoration against a separate empty database. Fasthosts offers an optional backup service, which is another way to store a copy off the VPS. Review backup retention periodically, including the practice's handled-message retention policy. Do not rely on a copy on the same VPS as your only backup.

To manually roll back application code, identify a known healthy release under `/opt/authentically-us/releases`, stop the service, atomically replace the `current` symlink with that release, and restart. Restore a database backup only as part of a deliberate recovery after assessing which newer records would be lost. The automatic rollback in the deploy script leaves MySQL intact.
