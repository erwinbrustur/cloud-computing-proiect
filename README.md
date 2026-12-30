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
| Pages that only show their title and "În curând" for now | `/auctions/new`, `/login`; `/auctions/:id` | web-foundation; auctions-read |
| "Pagina nu există", with a link to Acasă | any unknown address of the web app | web-foundation |
| Connection to Cloud Firestore, on the local emulator (default) or in the real project | API terminal: `Firestore: …` at startup | firestore-setup |
| All categories, in Romanian alphabetical order; no sign-in needed | `GET /api/categories` returns 200 `[{ id, name }]` | auctions-read |
| Active auctions, ending soonest first, 12 per page, optionally of one category; no sign-in needed | `GET /api/auctions?categoryId=…&cursor=…` returns 200 `{ auctions, nextCursor }`; `nextCursor` is the `cursor` of the next page, `null` on the last one; an invalid parameter gets 400 | auctions-read |
| Licitații: a card per active auction, category filter kept in the address, "Încarcă mai multe" | `/auctions`, `/auctions?category=<id>` | auctions-read |

## Requirements

- Node.js `^22.22.2 || ^24.15.0 || >=26` (needed by jsdom, used in the tests of the web app), npm
- Git and GitHub CLI (`gh`)
- Java 21 or newer, for the Firestore emulator (used in development and by the API tests)
- Only to use real data: access to the Firebase project `licitatii-live` and a service account key, kept outside the repository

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
| `GOOGLE_APPLICATION_CREDENTIALS` (`api/.env`) | absolute path of the service account key of the real project, outside the repository. When it is set, the API uses the real project; a missing or invalid file stops the API at startup | not set: the emulator is used |
| `FIRESTORE_EMULATOR_HOST` (`api/.env`) | address of the Firestore emulator; when it is set, the emulator is used even if there is a key path | `127.0.0.1:8080` |
| `API_PROXY_TARGET` (`web/.env.local`) | address of the API to which the Vite dev server forwards `/api`; change it together with `PORT`. Used only in development, never sent to the browser | `http://localhost:3000` |

## Run

Each command in its own terminal:

```bash
npm --prefix api run emulator
npm --prefix api run dev
npm --prefix web run dev
```

Open the web app at `http://localhost:5173`. The API listens on `http://localhost:3000` (or `PORT`), loads `api/.env` if it exists and restarts on every change in its files; it does not reload `.env` itself. At startup it logs the Firestore target: the emulator or the project.

The emulator listens on `127.0.0.1:8080`, with its UI on `http://127.0.0.1:4000`, and loses its data when it stops. It is not needed when the API uses the real project. The first run downloads it (about 130 MB).

The emulator starts empty, so `/auctions` shows "Nu există licitații active." until you add documents to `categories` and `auctions` in its UI. The fields are in `docs/ARCHITECTURE.md`; `endsAt` must be a timestamp in the future, and document IDs may contain only letters, digits and hyphens.

## Test

```bash
npm --prefix api test
npm --prefix web run test:unit -- --run
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

The API tests start the Firestore emulator themselves and stop it at the end, so stop the development emulator first: both use port 8080. The Java version warning and the two `PERMISSION_DENIED` messages in the output are expected.

Lint in `web/` runs Oxlint and ESLint with `--fix`, so it can change files; the build is written to `web/dist/`.

Manual requests are in `api/requests.http` (VS Code REST Client, or send them with curl) against the running API; each has its expected response in a comment.

## Deploy the Firestore rules and indexes

```bash
npx --prefix api firebase login          # once
npm --prefix api run deploy:firestore
```

This replaces the security rules in the project `licitatii-live` with `firestore.rules` and adds the indexes from `firestore.indexes.json`.

## Development workflow

Every change goes through the phases in `AGENTS.md`, with the skills in `.agents/skills/` (from [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow)). The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

Claude Code finds the skills through `.claude/skills`, a symbolic link to `.agents/skills`. On Windows, clone with Developer Mode on and `git config --global core.symlinks true`, so the link is created as a link.
