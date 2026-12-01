# Publishing from the writing desk

The public site on port 3000 is read-only. The admin portal on port 3001 is the
only editing interface. Both use the same API and persistent `album-data` volume,
which now stores `content.db`, `album.db` and photo files. Content saves do not
require builds or Git pushes. Visitors see updates when they refresh or navigate.

## First setup

1. In `fastapi/.env`, set `ADMIN_WRITE_KEY` to a long random secret. Generate one
   with `python3 -c "import secrets; print(secrets.token_urlsafe(32))"`. Keep it out
   of source control. Existing `ALBUM_WRITE_KEY` is accepted as a migration fallback.
2. From the repository root, run `docker compose up -d --build`. This is a one-time
   code deployment; normal content edits only need the admin portal.
3. Open http://localhost:3001 and enter the admin key. Public reading is at
   http://localhost:3000. The admin port binds to localhost by default. For a
   remote host, use an SSH tunnel: `ssh -L 3001:127.0.0.1:3001 user@your-server`.
   Then open http://localhost:3001 on your computer. Use your existing HTTPS
   reverse proxy for the public site. The API port remains localhost-only.
4. Existing journal entries, homepage, About text, note and tasks are imported
   automatically from `fastapi/content-seed.json` only when the content database
   is first created. Existing album uploads remain intact. Subsequent deploys
   never overwrite saved content with the seed.

## Daily updates

- **Journal:** choose an entry or select New entry. Write Markdown, a short
  introduction, and a date. Draft entries stay hidden. Uncheck Draft and click
  Save changes to publish. Published slugs are fixed to preserve links. To
  unpublish an entry, check Draft and save. Removing an entry takes effect on save.
- **Sidebar:** edit the note and shared to-do list, including completion state.
  Click Save changes. Visitor-local task lists are no longer used.
- **Pages:** edit Home or About in Markdown and click Save changes.
- **Album:** select one or many images, add captions and descriptions, and publish
  as one photo set or separate entries. Album uploads, metadata edits and confirmed
  removals take effect immediately, independently of the main Save changes button.
- Open the public site and refresh to verify the result. Lock desk when finished;
  the key is held only in memory and is also cleared when the portal is reloaded.

The portal warns before leaving with unsaved content. If another editor saves
first, your save is rejected rather than overwriting their changes. Copy your
changes, reload the portal, and apply them to the latest version.

## Local development

Run the API using Python 3.13 and the runtime requirements from `fastapi/`:
`uvicorn main:app --host 127.0.0.1 --port 8000`. Set `ADMIN_WRITE_KEY` in that
process's environment or `fastapi/.env`. Run `npm ci && npm run dev` in each
frontend. Public Vite defaults to port 5173; admin defaults to 5176. Both proxy
`/api` to localhost:8000. The API stores data in `fastapi/data/album` outside Docker.

## Access and backups

The public Docker server accepts only reading requests for content and album
images, blocks the admin API, and has no editing forms. The API separately checks
the admin key for every write and every private read. The portal's proxy exposes
only content management and album routes. The obsolete Events API is not mounted.
Use the same origin proxies supplied with Docker; no browser API key is built
into either bundle. For custom hosting, provide equivalent proxies and HTTPS.

Back up the whole `album-data` Docker volume together. Stop writers while taking
filesystem backups, or stop FastAPI briefly. Preserve the SQLite databases and
photo directories together. Do not use `docker compose down -v` unless deleting
all saved site content is intended. Keep offline copies of uploaded originals.
Original image files can retain EXIF location data; remove it before uploading
if you do not want that shared publicly.

Checks: `npm run build` in both frontend folders, and
`python3 -m unittest discover -s fastapi/tests -v` from the repository root.

## Push and release checks

Use Node 22 and Python 3.13. Install `fastapi/requirements-dev.txt` for API tests.
Run `make test PYTHON=fastapi/venv/bin/python` and `make check-config` before
pushing. Production containers install only runtime requirements and exclude
local environments, dependencies, build outputs, databases and uploaded data.

## VPS deployment from GitHub

The workflow runs on GitHub-hosted Ubuntu; a self-hosted runner is not needed.
Pushes to `release/*` and manual workflow runs trigger checks followed by SSH
deployment. `PI_APP_PATH` is no longer used.

### Set up the VPS once

1. Install Docker Engine with the Compose v2 plugin and rsync. The server must
   have Bash, disk space for images/releases, and outbound access to package and
   container registries. No host Node.js or Python installation is required.
2. Create or select a deploy user allowed to use Docker and write to your chosen
   directory, for example `/opt/indie-website`. Docker access grants broad host
   privileges; use a dedicated SSH key for this deployment account.
3. Add the deployment public key to that user's `~/.ssh/authorized_keys`. Store
   the corresponding private key as the GitHub secret `VPS_SSH_KEY`. Use a
   dedicated CI key that can be loaded non-interactively (no passphrase), not
   your personal SSH key.
4. Create `/opt/indie-website/shared/fastapi.env` on the server, containing at least
   `ADMIN_WRITE_KEY=<your-long-random-secret>`. Restrict it to the deploy user
   (`chmod 600`). Keep real settings on the server, outside release directories.
5. Confirm the VPS SSH host key fingerprint using the provider console or another
   trusted channel. Add the matching known_hosts line to `VPS_KNOWN_HOSTS`.
   For a custom port the entry uses `[hostname]:port`. Host-key checking is strict;
   collecting a key with ssh-keyscan alone is not verification.
6. Point your HTTPS reverse proxy at public port 3000. Admin port 3001 and API
   port 8000 remain localhost-only. Use an SSH tunnel to access the admin portal.

### GitHub repository configuration

In Settings → Secrets and variables → Actions, add these repository secrets:

| Secret | Value |
| --- | --- |
| `VPS_HOST` | VPS IPv4 address or hostname |
| `VPS_USER` | Deployment SSH username |
| `VPS_SSH_KEY` | Dedicated deployment private SSH key |
| `VPS_KNOWN_HOSTS` | Verified SSH known_hosts entry for the server |
| `VPS_DEPLOY_PATH` | Full directory path, e.g. `/opt/indie-website` (no spaces) |
| `VPS_PORT` | Optional SSH port; defaults to `22` |

Set repository **variable** `VPS_COMPOSE_PROJECT` only if needed. Its default is
`indie_website`. Reuse your current Compose project name for an existing VPS
installation so the saved data volume is reused. An empty new VPS starts with
seed content; moving from the Pi also requires transferring the old data volume
and environment settings—pushing source does not transfer photos or journal edits.

### Release and verify

Push the release branch using the same Git commands as before. GitHub first runs
both frontend builds and all API/public tests. Only then does it upload source,
build on the VPS, update containers and wait for health checks. The script uses
versioned folders and does not delete old releases automatically. Failed health
checks do not automatically roll back running containers.

After success, check your public HTTPS URL, then open the admin tunnel:

```sh
ssh -L 3001:127.0.0.1:3001 deploy@your-vps
```

Use `-p YOUR_PORT` if SSH uses a different port. Open http://localhost:3001 and
unlock with the admin key from the server's `shared/fastapi.env`.

The latest successful release is `$VPS_DEPLOY_PATH/current`. To inspect logs:

```sh
cd /opt/indie-website/current
API_ENV_FILE=/opt/indie-website/shared/fastapi.env docker compose -p indie_website logs --tail=100
```

For rollback, choose a previous `releases/<commit>` folder and rebuild/start it
using the same `API_ENV_FILE` and Compose project name. Content remains in the
shared volume; back it up separately from release source folders.

## Existing external Caddy

Use only docker-compose.yml when starting this app. Keep HTTPS configuration
in the existing external Caddy installation. The deployment script does not
start or manage Caddy and does not read shared/caddy.env.

For Caddy running as a host service, the site block is:

```caddyfile
blog.chocodojo.tech {
    reverse_proxy 127.0.0.1:3000
}
```

Merge this into the external configuration; do not overwrite other sites.
If Caddy runs in a separate Docker stack, connect it through the external `caddy_net`
network and proxy to indie-journal:3000 instead. Localhost inside a container refers
to that container. Keep admin and API out of the public proxy.

Manual app startup from the release directory:

```sh
export API_ENV_FILE=/your/deployment/path/shared/fastapi.env
docker compose -p indie_website -f docker-compose.yml up -d --build --wait
```

Use your real path and the same Compose project name as GitHub deployment.

## Existing shared Caddy network

The chess and proxy stacks already use external network `caddy_net`. The journal
frontend joins that same network with the stable alias `indie-journal`. Admin
and FastAPI stay off this shared network. No new proxy network is required.
Deployment stops with a clear error if `caddy_net` is missing.

Keep the existing chess and proxy network declarations. In the external Caddyfile,
use this journal block and preserve every other site:

```caddyfile
journal.chocodojo.tech {
    reverse_proxy indie-journal:3000
}
```

After deploying the journal changes, validate and reload the external Caddyfile:

```sh
docker exec proxy-caddy-1 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec proxy-caddy-1 caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec proxy-caddy-1 wget -qO- http://indie-journal:3000
```

The last command should return the frontend HTML. Caddy must also belong to
`caddy_net`, as it does for the existing chess services. Compose automatically
reattaches the journal's network alias on container recreation. Do not remove
this shared network during app updates.
