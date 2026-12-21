# Live auctions

A single-page web app for online auctions: users browse auctions by category, place bids and list their own items for auction. Vue 3 web app, Express REST API, Cloud Firestore and Firebase Authentication. Individual assignment for the TIC course.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Health check of the API | `GET /api/health` returns 200 `{ "status": "ok" }` | api-foundation |
| JSON errors in Romanian, with security headers (helmet) on every response | unknown route 404, invalid JSON body 400, unexpected error 500 (`{ "error": "…" }`) | api-foundation |
| One log line per request (`GET /api/health 200 3ms`, without the query string) | API terminal | api-foundation |

## Requirements

- Node.js 22.13 or newer (ESLint 10 needs it), npm
- Git and GitHub CLI (`gh`)
- A Firebase project with Firestore and Authentication (e-mail and password)

## Setup

```bash
npm --prefix api ci
cp api/.env.example api/.env   # optional: without .env the API uses the defaults
```

The web app (`web/`) comes with the web-foundation item; see `AGENTS.md` for all commands.

## Configuration

| Setting | Meaning | Default |
| --- | --- | --- |
| `PORT` (`api/.env`) | port of the API, an integer from 1 to 65535; an invalid value stops the API at startup with a message naming `PORT` | 3000 |

## Run

```bash
npm --prefix api run dev
```

The API listens on `http://localhost:3000` (or `PORT`), loads `api/.env` if it exists and restarts on every change in its files; it does not reload `.env` itself.

## Test

```bash
npm --prefix api test
npm --prefix api run lint
```

Manual requests are in `api/requests.http` (VS Code REST Client, or send them with curl) against the running API; each has its expected response in a comment.

## Development workflow

Every change goes through the phases in `AGENTS.md`, with the skills in `.agents/skills/` (from [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow)). The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

Claude Code finds the skills through `.claude/skills`, a symbolic link to `.agents/skills`. On Windows, clone with Developer Mode on and `git config --global core.symlinks true`, so the link is created as a link.
