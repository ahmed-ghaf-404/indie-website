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

Pushes to `release/*` or manual runs validate both frontends and the API before
building/deploying on the self-hosted Pi runner. Admin build failures block release.
Set the existing `PI_APP_PATH` repository secret. The runner reads persistent
settings from `$PI_APP_PATH/indie_website/fastapi/.env`, deploys the validated
checkout, and preserves the Compose project name `indie_website`. It does not
reset the server checkout, rewrite requirements, or remove the data volume.
See `WORKFLOW.md` before changing a deployment's project name or moving data.
