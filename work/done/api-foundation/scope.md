---
task: api-foundation
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: api-foundation
roadmap_item: api-foundation
---

# Scope: API foundation

## Goal

A developer can install, start, lint and test the Express API in `api/`. The API answers `GET /api/health` and returns JSON, with security headers, for every response, including unknown routes and errors. Later tasks add routes to it.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | A function builds the Express app without listening; a separate entry point reads the configuration and listens (`API-7`) | Given the test suite, when a test imports the app factory and listens on port 0, then requests reach the app; `npm --prefix api run dev` listens on the configured port. |
| R2 | The port comes from `PORT` and defaults to 3000; an invalid value stops the API at startup | Given `PORT=abc`, when the API starts, then it prints a message naming `PORT` and exits with a non-zero code; without `PORT` it listens on 3000. |
| R3 | `GET /api/health` reports that the API is running | When a client calls `GET /api/health`, then it gets 200 and `{ "status": "ok" }`. |
| R4 | Unknown routes answer 404 in the standard error format (`API-4`, `API-6`) | When a client calls `GET /api/missing`, then it gets 404 and `{ "error": "Ruta GET /api/missing nu există" }`. |
| R5 | A request body that isn't valid JSON answers 400 with a Romanian message | When a client sends `{bad` with `Content-Type: application/json`, then it gets 400 and an `error` in Romanian, not the parser's English message. |
| R6 | An unexpected error answers 500 without internal details; the stack trace goes only to the server log | When a handler throws, then the client gets 500 and `{ "error": "Eroare internă a serverului" }`, and the body contains no stack trace. |
| R7 | Every request is logged in one line: method, path without the query string, status, duration in ms (own middleware, no library) | When a request finishes, then one line such as `GET /api/health 200 3ms` is written to the server log. |
| R8 | `helmet()` sets security headers on every response (`SEC-7`) | When a client calls `/api/health` or an unknown route, then the response has `X-Content-Type-Options: nosniff`. |
| R9 | The package has the `dev`, `test` and `lint` scripts from `AGENTS.md`, an ESLint configuration with the `JS-10` rules and a committed `.env.example` | When the developer runs `npm --prefix api ci`, `test` and `lint`, then the tests pass and lint reports nothing. |
| R10 | Manual requests for the endpoints are kept in the repository (`TEST-8`) | Given `api/requests.http`, when the developer runs its requests against the running API, then they get the responses from R3 and R4. |

## Out of scope

- CORS: in development the web app uses the Vite proxy (`SEC-8`); the production origin comes with deployment.
- Rate limiting (`SEC-7`): comes with the write routes (api-writes).
- Firestore, the Admin SDK and authentication (firestore-setup, authentication).
- The web app (web-foundation).
- Project documents (`README.md`, `ARCHITECTURE.md`): updated by task-doc-updates.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Own logging middleware (`res.on("finish")`) | no dependency, about 10 lines, easy to explain | text only, no redaction | chosen |
| morgan | one line of setup, readable `dev` format | uses up the dependency slot | rejected |
| pino-http | structured JSON, redaction, fast | more than the project needs, hard to read in a terminal | rejected |
| helmet in this task | `SEC-7` met from the first response | one new runtime dependency (Express is fixed by `D2`) | chosen |
| `node --watch --env-file-if-exists=.env` | built into Node.js, no dependency, runs without `.env` | doesn't reload `.env` when it changes | chosen |
| nodemon | more configurable, can watch `.env` | extra development dependency | rejected |
| ESLint 10, flat config (`eslint.config.js`) with `@eslint/js` and `globals` | current ESLint, the format create-vue also uses | none for this project | chosen |

Sources:

- https://expressjs.com/en/guide/migrating-5.html
- https://expressjs.com/en/guide/error-handling/
- https://github.com/pinojs/pino-http
- https://npm-compare.com/bunyan,express-winston,morgan,morgan-body,pino-http,winston
- https://blog.logrocket.com/exploring-native-file-watching-node-js-v22/
- https://github.com/nodejs/node/issues/54001

## Constraints and assumptions

- Node.js 22.9 or newer (for `--env-file-if-exists`), CommonJS (`D2`, `JS-6`); latest versions on npm today: Express 5.3.0, helmet 9.0.0, ESLint 10.17.0.
- Tests use `node:test` and `fetch` against the app on a free port (`TEST-1`, `TEST-2`); the plan decides how R6 is triggered in a test and how request logging stays quiet during tests.
- The error handler never sends a library's own message; errors below 500 get a Romanian message.

## Impact

- Code areas touched: new package `api/` (`package.json`, `src/`, `test/`, `eslint.config.js`, `.env.example`, `requests.http`).
- Blast radius: low; new package, nothing depends on it yet.
- Increment budget: fits; about 120 lines of production code in about 6 files, one new runtime dependency (helmet).

## Split and placeholders

Not needed.

## Follow-ups

- None

## Open questions

- None
