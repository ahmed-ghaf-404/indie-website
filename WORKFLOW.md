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

Release CI requires a self-hosted runner with Docker Compose v2 (`up --wait`),
Node/Python setup support, and the `PI_APP_PATH` repository secret. Keep the live
API environment file at `$PI_APP_PATH/indie_website/fastapi/.env`, outside the
runner's disposable checkout. CI explicitly uses that file through `API_ENV_FILE`.
It preserves the Compose project name derived from `indie_website`; the named
volume is reused across releases. If your existing project name is different,
adjust the workflow's `project` value to that existing name before deploying.
