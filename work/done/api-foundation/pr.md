---
task: api-foundation
artifact: pr
branch: api-foundation
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: https://github.com/erwinbrustur/cloud-computing-proiect/pull/1   # the pull request's address, once created
---

# feat(api): add Express API foundation with health route

## Summary

Adds the `api/` package: an Express 5 REST API that a developer can install, start, lint and test. It answers `GET /api/health` and returns JSON with security headers (helmet) on every response, including unknown routes and errors. Later tasks add their routes to it.

## Changes

- `api/package.json`, `api/package-lock.json`: CommonJS package, Node `>=22.13`, scripts `dev` (`node --watch --env-file-if-exists=.env`), `test` (`node --test`), `lint` (`eslint .`); dependencies express 5.3.0 and helmet 9.0.0 (the one new runtime dependency)
- `api/eslint.config.js`: ESLint 10 flat config, recommended rules plus `eqeqeq`, `prefer-const`, `no-var`, Node globals
- `api/src/config.js`: `readConfig(env)` reads `PORT` (default 3000) and rejects anything that is not an integer from 1 to 65535
- `api/src/app.js`: `createApp({ log })` builds the app without listening: request logger, `helmet()`, `express.json()`, `GET /api/health`, then the 404 and error handlers
- `api/src/middleware/request-logger.js`: one log line per request (`GET /api/health 200 3ms`), path without the query string, no logging library
- `api/src/middleware/errors.js`: 404 `{ "error": "Ruta <METHOD> <path> nu există" }`; invalid JSON 400 with a Romanian message; other 4xx a fixed Romanian message; 500 `Eroare internă a serverului`, with the stack trace only in the server log
- `api/src/server.js`: entry point; an invalid `PORT` prints a message naming `PORT` and exits with code 1; a busy port ends with `EADDRINUSE`
- `api/.env.example`, `api/requests.http`: environment example and manual requests for the endpoints
- `api/test/`: 9 tests with `node:test` and `fetch` against the app on port 0

## How to test

```bash
npm --prefix api ci
npm --prefix api test
npm --prefix api run lint
```

Manual checks (Node.js 26.15.1, Windows 11): start `npm --prefix api run dev` (port 3000, or `PORT` from `api/.env`) and send the requests in `api/requests.http`:

- `GET /api/health`: 200 `{"status":"ok"}`, with `X-Content-Type-Options: nosniff` and the other helmet headers
- `GET /api/missing`: 404 `{"error":"Ruta GET /api/missing nu există"}`
- `POST /api/health` with body `{bad` and `Content-Type: application/json`: 400 `{"error":"Corpul cererii nu este un JSON valid"}`
- `GET /api/health?token=secret` logs `GET /api/health 200 1ms`, without the query
- a 200 kB JSON body: 413 `{"error":"Cererea nu este validă"}`
- `PORT=abc`, `PORT=70000` or an empty `PORT`: message naming `PORT`, exit code 1; a second instance on a busy port: `EADDRINUSE`, exit code 1
- `PORT=3005` in `api/.env` is picked up by `dev`, and a change in `src/` restarts the server

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

Known limitation: a request the client aborts before the response finishes is not logged, because the logger listens to `finish`.

## Follow-ups

- None
