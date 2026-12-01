#!/usr/bin/env bash
# Invoked by the GitHub-hosted runner; secrets are provided as environment values.
set -euo pipefail
: "${VPS_HOST:?Set VPS_HOST}"
: "${VPS_USER:?Set VPS_USER}"
: "${VPS_SSH_KEY:?Set VPS_SSH_KEY}"
: "${VPS_KNOWN_HOSTS:?Set VPS_KNOWN_HOSTS}"
: "${VPS_DEPLOY_PATH:?Set VPS_DEPLOY_PATH}"
: "${GITHUB_SHA:?Missing GitHub commit}"
: "${RUNNER_TEMP:?Missing runner temporary directory}"
VPS_PORT="${VPS_PORT:-22}"
VPS_COMPOSE_PROJECT="${VPS_COMPOSE_PROJECT:-indie_website}"
[[ "$VPS_HOST" =~ ^[A-Za-z0-9][A-Za-z0-9.-]*$ ]] || { echo 'Use an IPv4 address or hostname for VPS_HOST.'; exit 1; }
[[ "$VPS_USER" =~ ^[a-z_][a-z0-9_-]*$ ]] || { echo 'Invalid VPS_USER.'; exit 1; }
[[ "$VPS_PORT" =~ ^[0-9]{1,5}$ ]] && (( 10#$VPS_PORT >= 1 && 10#$VPS_PORT <= 65535 )) || { echo 'Invalid VPS_PORT.'; exit 1; }
[[ "$VPS_DEPLOY_PATH" =~ ^/[A-Za-z0-9_./-]+$ && "$VPS_DEPLOY_PATH" != / && "$VPS_DEPLOY_PATH" != *'//'* && "/$VPS_DEPLOY_PATH/" != *'/./'* && "/$VPS_DEPLOY_PATH/" != *'/../'* ]] || { echo 'Use an absolute VPS_DEPLOY_PATH without spaces or parent-directory segments.'; exit 1; }
[[ "$GITHUB_SHA" =~ ^[a-f0-9]{40}$ ]] || { echo 'Invalid commit identifier.'; exit 1; }
[[ "$VPS_COMPOSE_PROJECT" =~ ^[a-z0-9][a-z0-9_-]*$ ]] || { echo 'Invalid Compose project name.'; exit 1; }
base="${VPS_DEPLOY_PATH%/}"
release="$base/releases/$GITHUB_SHA"
target="$VPS_USER@$VPS_HOST"
known_hosts="$RUNNER_TEMP/indie-known-hosts"
umask 077
printf '%s\n' "$VPS_KNOWN_HOSTS" > "$known_hosts"
eval "$(ssh-agent -s)" >/dev/null
trap 'ssh-agent -k >/dev/null 2>&1 || true' EXIT
printf '%s\n' "$VPS_SSH_KEY" | tr -d '\r' | ssh-add - >/dev/null
ssh_options=(-p "$VPS_PORT" -o BatchMode=yes -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$known_hosts")

# Fail before uploading if persistent server configuration is missing.
ssh "${ssh_options[@]}" "$target" "bash -s -- '$base' '$GITHUB_SHA'" <<'REMOTE'
set -euo pipefail
base="$1"; sha="$2"
command -v docker >/dev/null
command -v rsync >/dev/null
docker compose version >/dev/null
docker info >/dev/null
test -f "$base/shared/fastapi.env" || { echo 'Create shared/fastapi.env on the VPS first.'; exit 1; }
if [ -e "$base/current" ] && [ ! -L "$base/current" ]; then
  echo 'The current path must be absent or a release symlink.'; exit 1
fi
mkdir -p "$base/releases/$sha"
REMOTE

# Ship source only. Saved content and secrets are never copied from the runner.
printf -v remote_shell 'ssh -p %q -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=%q' "$VPS_PORT" "$known_hosts"
rsync -az -e "$remote_shell" \
  --exclude='.git/' --exclude='node_modules/' --exclude='dist/' \
  --exclude='.env' --exclude='.env.*' --exclude='venv/' --exclude='.venv/' \
  --exclude='__pycache__/' --exclude='data/' --exclude='*.db' --exclude='*.db.*' \
  --exclude='*.sqlite3' --exclude='*.log' \
  ./ "$target:$release/"

ssh "${ssh_options[@]}" "$target" "bash -s -- '$base' '$GITHUB_SHA' '$VPS_COMPOSE_PROJECT'" <<'REMOTE'
set -euo pipefail
base="$1"; sha="$2"; project="$3"
cd "$base/releases/$sha"
export API_ENV_FILE="$base/shared/fastapi.env"
compose=(docker compose --project-name "$project" -f docker-compose.yml)

# Shared with the external Caddy stack; only the public frontend joins it.
docker network inspect caddy_net >/dev/null 2>&1 || { echo "Existing external Caddy network caddy_net is missing. Check the proxy stack first."; exit 1; }
"${compose[@]}" config --quiet
"${compose[@]}" build
"${compose[@]}" up -d --wait --wait-timeout 180
ln -sfn "$base/releases/$sha" "$base/current"
printf 'Deployed commit %s; all containers are healthy.\n' "$sha"
REMOTE
