#!/usr/bin/env bash
set -euo pipefail

if [[ $EUID -ne 0 ]]; then echo 'Run this setup using sudo.' >&2; exit 1; fi
source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
for tool in node pnpm caddy mysql mysqldump curl gzip flock tar; do
  command -v "$tool" >/dev/null || { echo "Install $tool before running this setup." >&2; exit 1; }
done
node -e 'if (Number(process.versions.node.split(".")[0]) < 24) process.exit(1)' || { echo 'Node.js 24 or newer is required.' >&2; exit 1; }
if ! id authentically-us >/dev/null 2>&1; then
  useradd --system --user-group --create-home --home-dir /var/lib/authentically-us --shell /usr/sbin/nologin authentically-us
fi
install -d -m 0755 /opt/authentically-us /opt/authentically-us/releases
install -d -m 0750 -o root -g authentically-us /etc/authentically-us
install -d -m 0700 /var/backups/authentically-us
if [[ ! -f /etc/authentically-us/app.env ]]; then
  install -m 0640 -o root -g authentically-us "$source_dir/app.env.example" /etc/authentically-us/app.env
fi
if [[ ! -f /etc/authentically-us/mysql-backup.cnf ]]; then
  install -m 0600 -o root -g root "$source_dir/mysql-backup.cnf.example" /etc/authentically-us/mysql-backup.cnf
fi
install -m 0755 "$source_dir/deploy.sh" /usr/local/sbin/authentically-us-deploy
install -m 0755 "$source_dir/backup.sh" /usr/local/sbin/authentically-us-backup
install -m 0644 "$source_dir/authentically-us.service" /etc/systemd/system/authentically-us.service
install -m 0644 "$source_dir/authentically-us-backup.service" /etc/systemd/system/authentically-us-backup.service
install -m 0644 "$source_dir/authentically-us-backup.timer" /etc/systemd/system/authentically-us-backup.timer
systemctl daemon-reload
systemctl enable authentically-us.service
printf '%s\n' 'Setup complete. Edit /etc/authentically-us/app.env and mysql-backup.cnf, create the MySQL database, and configure Caddy before your first release.'
