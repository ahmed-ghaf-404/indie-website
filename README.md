# ChocoRoku personal journal

A read-only React website, a private React admin portal, and a FastAPI backend.
Content and images are stored in a persistent Docker volume. Daily updates are
made in the admin portal; they do not require a Git push or a new frontend build.

- `react-frontend/`: public journal, photo album and sidebar.
- `admin-portal/`: journal drafts/publishing, album uploads and page/sidebar edits.
- `fastapi/`: authenticated writing API, public reading API and seed content.
- `WORKFLOW.md`: first setup, daily publishing, backups and deployment details.

## Before deploying

1. Set `ADMIN_WRITE_KEY` in `fastapi/.env` to a long random secret. The example is
   `fastapi/.env.example`; never commit the actual `.env` file.
2. Use Docker Compose v2 with support for `up --wait`. Run
   `docker compose config --quiet` to validate the configuration.
3. Back up existing site data. Keep the same Compose project name when updating
   an existing deployment so its named `album-data` volume is reused.
4. Run `docker compose up -d --build --wait` from this repository.

The public site is at http://localhost:3000. Admin is at http://localhost:3001
and is bound to localhost; use an SSH tunnel when managing a remote server.
The API is also localhost-only. The public proxy rejects writing requests.

## Development and verification

Use Node 22 and Python 3.13. In each frontend run `npm ci` and `npm run dev`.
Public dev defaults to 5173; admin to 5176. Both forward `/api` to port 8000.

```sh
python3.13 -m venv fastapi/venv
fastapi/venv/bin/pip install -r fastapi/requirements-dev.txt
# Run from fastapi/ so its .env and local data directory are used:
# venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
make test PYTHON=fastapi/venv/bin/python
```

`make build` builds/starts containers; `make logs` tails logs; `make down` stops
containers without removing saved data. Do not use `down -v` unless deleting all
saved content is intentional.

## Release workflow

Pushes to `release/*` or manual workflow runs validate both frontends and the API
on GitHub-hosted Ubuntu runners, then deploy to the VPS over SSH. Docker images
are built on the VPS so its CPU architecture is used automatically.

Configure `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS` and
`VPS_DEPLOY_PATH` repository secrets; `VPS_PORT` is optional (defaults to 22).
The `VPS_COMPOSE_PROJECT` repository variable defaults to `indie_website` and
must match an existing deployment if its data volume is to be reused.

The VPS needs Bash, rsync, Docker, Compose v2 (`up --wait`), and a deploy user
allowed to use Docker and write to the deployment directory. Keep the API's
persistent settings at `$VPS_DEPLOY_PATH/shared/fastapi.env`.

Each commit is uploaded to a separate `releases/<commit>` directory. The script
builds images, updates containers, waits for health checks, then updates the
`current` symlink. It does not reset a server Git checkout or remove data volumes.
A failed health check reports failure but does not automatically roll back running
containers. See `WORKFLOW.md` for setup, daily editing and recovery.

## External Caddy HTTPS

HTTPS is managed outside this application stack. Deploy only docker-compose.yml.
The public app binds to localhost:3000; admin and API remain localhost-only.
A Caddy service running directly on the VPS can proxy blog.chocodojo.tech to
127.0.0.1:3000. A Caddy container needs a shared Docker network instead; its
localhost is not the VPS host. This repository does not start, reload, or replace
that external proxy. No shared/caddy.env is needed by the deployment script.

The public frontend joins the existing external `caddy_net` network with alias
`indie-journal`. Caddy should use `reverse_proxy indie-journal:3000`. Deployment
checks that this existing network is present; it does not alter the proxy or chess
stacks. See WORKFLOW.md for verification commands.
