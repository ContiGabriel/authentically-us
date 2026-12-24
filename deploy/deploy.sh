#!/usr/bin/env bash
set -euo pipefail
umask 022
if [[ $EUID -ne 0 ]]; then echo 'Run deployment using sudo.' >&2; exit 1; fi
export PATH=/usr/local/bin:/usr/sbin:/usr/bin:/bin
if [[ $# -ne 1 ]]; then echo 'Usage: authentically-us-deploy /path/to/release.tar.gz' >&2; exit 1; fi
archive=$(realpath -- "$1")
[[ -f "$archive" && -f "$archive.sha256" ]] || { echo 'The release archive and its .sha256 file are required.' >&2; exit 1; }
root=/opt/authentically-us
app_env=/etc/authentically-us/app.env
service=authentically-us.service
[[ -d "$root/releases" && -r "$app_env" ]] || { echo 'Run deploy/setup.sh first.' >&2; exit 1; }
exec 9>/run/lock/authentically-us-deploy.lock
flock -n 9 || { echo 'Another deployment is already running.' >&2; exit 1; }
expected=$(awk 'NR==1 {print $1; exit}' "$archive.sha256")
actual=$(sha256sum "$archive" | awk '{print $1}')
[[ "$expected" =~ ^[a-fA-F0-9]{64}$ && "${expected,,}" == "$actual" ]] || { echo 'Release checksum failed.' >&2; exit 1; }
release=$(mktemp -d "$root/releases/release-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXXXX")
chown authentically-us:authentically-us "$release"
chmod 0755 "$release"
install -m 0640 -o root -g authentically-us "$archive" "$release/archive.tar.gz"
runuser -u authentically-us -- tar -xzf "$release/archive.tar.gz" --no-same-owner --no-same-permissions -C "$release"
rm -- "$release/archive.tar.gz"
[[ -f "$release/dist/index.html" && -f "$release/server/index.mjs" && -f "$release/pnpm-lock.yaml" ]] || { echo 'The release is incomplete.' >&2; exit 1; }
runuser -u authentically-us -- node --env-file="$app_env" "$release/deploy/check-config.mjs"
runuser -u authentically-us -- bash -c 'cd "$1" && pnpm install --prod --frozen-lockfile' sh "$release"
if [[ ! -L "$root/current" && -e "$root/current" ]]; then echo 'The current release must be a symbolic link.' >&2; exit 1; fi
previous=''
if [[ -L "$root/current" ]]; then previous=$(readlink -f "$root/current" || true); fi
switch_release() {
  local link="$root/current.next.$$"
  ln -s -- "$1" "$link"
  mv -Tf -- "$link" "$root/current"
}
healthy() {
  for ((attempt=0; attempt<30; attempt++)); do
    if curl --fail --silent --max-time 3 http://127.0.0.1:4173/api/health >/dev/null &&
       curl --fail --silent --max-time 3 http://127.0.0.1:4173/ >/dev/null; then return 0; fi
    sleep 1
  done
  return 1
}
maintenance="$root/maintenance"
install -d -m 0755 "$maintenance"
kit=$(mktemp -d)
trap 'rm -rf -- "$kit"' EXIT
for file in dist/maintenance.html deploy/maintenance.sh deploy/deploy.sh deploy/Caddyfile.example; do
  tar -xOzf "$archive" "$file" > "$kit/${file##*/}"
done
install -m 0644 "$kit/maintenance.html" "$maintenance/index.html"
config=/etc/caddy/Caddyfile
if ! cmp -s "$config" "$kit/Caddyfile.example"; then
  # Upgrade only the original, unmodified VPS configuration.
  original=f8d99ea284ee306774c88c8342dcb36ee93c51c4758980c0bcee992f21612d04
  if [[ $(sha256sum "$config" | awk '{print $1}') != "$original" ]]; then
    echo 'Custom Caddy configuration detected. Merge deploy/Caddyfile.example first.' >&2
    exit 1
  fi
  caddy validate --config "$kit/Caddyfile.example" --adapter caddyfile
  cp -p "$config" "$kit/previous"
  install -m 0644 "$kit/Caddyfile.example" "$config"
  if ! systemctl reload caddy; then
    cp -p "$kit/previous" "$config"
    systemctl reload caddy
    exit 1
  fi
fi
install -m 0755 "$kit/maintenance.sh" /usr/local/sbin/authentically-us-maintenance
install -m 0755 "$kit/deploy.sh" /usr/local/sbin/authentically-us-deploy

touch "$maintenance/deploying"
# Back up before any schema changes. Resume the old site if preparation fails.
trap 'if healthy; then rm -f -- "$maintenance/deploying"; fi; rm -rf -- "$kit"' EXIT
/usr/local/sbin/authentically-us-backup
runuser -u authentically-us -- node --env-file="$app_env" "$release/scripts/setup-database.mjs"
switch_release "$release"
trap 'rm -rf -- "$kit"' EXIT
if systemctl restart "$service" && healthy; then
  rm -f -- "$maintenance/deploying"
  printf 'Deployment healthy: %s\n' "$release"
  systemctl enable --now authentically-us-backup.timer
  exit 0
fi
echo 'New release failed its health check; rolling back.' >&2
if [[ -n "$previous" && -d "$previous" ]]; then
  switch_release "$previous"
  if systemctl restart "$service" && healthy; then
    rm -f -- "$maintenance/deploying"
    echo "Previous release restored: $previous" >&2
  else
    echo 'Previous release did not become healthy. Check the service logs.' >&2
  fi
else
  systemctl stop "$service" || true
  rm -f -- "$root/current"
  echo 'No previous release exists. Correct the problem and deploy again.' >&2
fi
exit 1
