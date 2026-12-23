#!/usr/bin/env bash
set -euo pipefail
umask 077
if [[ $EUID -ne 0 ]]; then echo 'Run backups using sudo.' >&2; exit 1; fi
export PATH=/usr/local/bin:/usr/bin:/bin
config=/etc/authentically-us/mysql-backup.cnf
app_env=/etc/authentically-us/app.env
backup_dir=/var/backups/authentically-us
[[ -r "$config" && -r "$app_env" ]] || { echo 'Complete the database backup configuration first.' >&2; exit 1; }
install -d -m 0700 "$backup_dir"
db=$(node --env-file="$app_env" -e 'const name=process.env.MYSQL_DATABASE; if (!name || !/^[A-Za-z0-9_]+$/.test(name)) process.exit(1); process.stdout.write(name)')
file=$(mktemp "$backup_dir/.backup-XXXXXXXX")
trap 'rm -f -- "$file"' EXIT
mysqldump --defaults-extra-file="$config" --single-transaction --quick --no-tablespaces --set-gtid-purged=OFF --databases "$db" | gzip > "$file"
gzip -t "$file"
output="$backup_dir/${db}-$(date -u +%Y%m%dT%H%M%SZ)-${file##*-}.sql.gz"
mv -- "$file" "$output"
trap - EXIT
printf 'Database backup saved: %s\n' "$output"
