#!/usr/bin/env bash
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo 'Run as root.' >&2; exit 1; }
directory=/opt/authentically-us/maintenance
[[ -s "$directory/index.html" ]] || { echo 'Deploy the website first.' >&2; exit 1; }
case "${1:-}" in
  on) touch "$directory/manual" ;;
  off)
    exec 9>/run/lock/authentically-us-deploy.lock
    flock -n 9 || { echo 'Deployment in progress. Try again afterwards.' >&2; exit 1; }
    curl -fsS --max-time 5 http://127.0.0.1:4173/api/health >/dev/null
    curl -fsS --max-time 5 http://127.0.0.1:4173/ >/dev/null
    rm -f -- "$directory/manual" "$directory/deploying"
    ;;
  status) ;;
  *) echo 'Usage: authentically-us-maintenance on|off|status' >&2; exit 1 ;;
esac
if [[ -f "$directory/manual" ]]; then echo 'Manual maintenance is on.'
else echo 'Manual maintenance is off.'; fi
if [[ -f "$directory/deploying" ]]; then echo 'Deployment maintenance is on.'; fi
