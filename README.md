# Live auctions

A single-page web app for online auctions: users browse auctions by category, place bids and list their own items for auction. Vue 3 web app, Express REST API, Cloud Firestore and Firebase Authentication. Individual assignment for the TIC course.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Health check of the API | `GET /api/health` returns 200 `{ "status": "ok" }` | api-foundation |
| JSON errors in Romanian, with security headers (helmet) on every response | unknown route 404, invalid JSON body 400, unexpected error 500 (`{ "error": "…" }`) | api-foundation |
| One log line per request (`GET /api/health 200 3ms`, without the query string) | API terminal | api-foundation |
| Layout with navigation, from 360 px up: links in the bar from 840 px, in a menu below that | every page of the web app | web-foundation |
| Acasă, with the state of the API (loading, connected, error) | `/` | web-foundation |
| Pages that only show their title and "În curând" for now | `/auctions`, `/auctions/new`, `/login` | web-foundation |
| "Pagina nu există", with a link to Acasă | any unknown address of the web app | web-foundation |

## Requirements

- Node.js `^22.22.2 || ^24.15.0 || >=26` (needed by jsdom, used in the tests of the web app), npm
- Git and GitHub CLI (`gh`)
- A Firebase project with Firestore and Authentication (e-mail and password)

## Setup

```bash
npm --prefix api ci
npm --prefix web ci
cp api/.env.example api/.env         # optional: without it the API uses the defaults
cp web/.env.example web/.env.local   # optional: without it the web app uses the defaults
```

## Configuration

| Setting | Meaning | Default |
| --- | --- | --- |
| `PORT` (`api/.env`) | port of the API, an integer from 1 to 65535; an invalid value stops the API at startup with a message naming `PORT` | 3000 |
| `API_PROXY_TARGET` (`web/.env.local`) | address of the API to which the Vite dev server forwards `/api`; change it together with `PORT`. Used only in development, never sent to the browser | `http://localhost:3000` |

## Run

Each command in its own terminal:

```bash
npm --prefix api run dev
npm --prefix web run dev
```

Open the web app at `http://localhost:5173`. The API listens on `http://localhost:3000` (or `PORT`), loads `api/.env` if it exists and restarts on every change in its files; it does not reload `.env` itself.

## Test

```bash
npm --prefix api test
npm --prefix web run test:unit -- --run
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

Lint in `web/` runs Oxlint and ESLint with `--fix`, so it can change files; the build is written to `web/dist/`.

Manual requests are in `api/requests.http` (VS Code REST Client, or send them with curl) against the running API; each has its expected response in a comment.

## Development workflow

Every change goes through the phases in `AGENTS.md`, with the skills in `.agents/skills/` (from [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow)). The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

Claude Code finds the skills through `.claude/skills`, a symbolic link to `.agents/skills`. On Windows, clone with Developer Mode on and `git config --global core.symlinks true`, so the link is created as a link.
