---
task: api-foundation
artifact: plan
version: 1               # +1 for every revision
scope_version: 1
answers_critique_round: 0   # the critique round this version answers; 0 for the first version
---

# Plan: API foundation

## Summary

Create the npm package `api/`: an app factory `createApp()` (`API-7`) with helmet, own request logging, JSON body parsing, `GET /api/health`, a 404 handler and one error handler (`API-6`), plus an entry point that reads `PORT` and listens. Add ESLint (`JS-10`), `node:test` tests (`TEST-1`, `TEST-2`), `.env.example` and `requests.http` (`TEST-8`).

## Context

- `docs/ARCHITECTURE.md`: `D2` (Node.js 22+, Express 5, CommonJS); no code exists yet.
- `docs/standards/api.md`: `API-4` error shape, `API-6` handler order, `API-7` factory.
- `docs/standards/security.md`: `SEC-7` helmet, `SEC-10` nothing secret in logs.
- `.gitignore`: already ignores `node_modules/` and `.env`, keeps `.env.example`.
- Local Node.js is 26.15; ESLint 10 needs Node `^22.13`, so `engines` says `>=22.13` (covers the scope's 22.9 for `--env-file-if-exists`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/package.json` | create | package, scripts `dev`, `test`, `lint`, dependencies |
| 2 | `api/package-lock.json` | create (generated) | locked versions for `npm ci` |
| 3 | `api/eslint.config.js` | create | flat config: recommended + `eqeqeq`, `prefer-const`, `no-var` |
| 4 | `api/.env.example` | create | `PORT=3000` |
| 5 | `api/src/config.js` | create | `readConfig(env)`: pure, validates `PORT` |
| 6 | `api/src/middleware/request-logger.js` | create | `createRequestLogger(log)` |
| 7 | `api/src/middleware/errors.js` | create | `notFound`, `handleError` |
| 8 | `api/src/app.js` | create | `createApp({ log })`, health route inline |
| 9 | `api/src/server.js` | create | entry point: config, listen, exit on invalid config |
| 10 | `api/requests.http` | create | manual requests (VS Code REST Client format) |
| 11 | `api/test/config.test.js` | create | T1–T3 |
| 12 | `api/test/app.test.js` | create | T4–T6, T8, T9 |
| 13 | `api/test/errors.test.js` | create | T7 |

## Steps

### Step 1. Package

Create `api/package.json`: `"name": "licitatii-live-api"`, `"private": true`, `"type": "commonjs"`, `"engines": { "node": ">=22.13" }`, scripts:

| Script | Command |
| --- | --- |
| `dev` | `node --watch --env-file-if-exists=.env src/server.js` |
| `test` | `node --test` (default patterns find `test/*.test.js`) |
| `lint` | `eslint .` |

Then `npm --prefix api install express@5.3.0 helmet@9.0.0` and `npm --prefix api install -D eslint@10.17.0 @eslint/js@10.0.1 globals@17.15.0`.

### Step 2. ESLint

`api/eslint.config.js` exports an array: `js.configs.recommended`, then one object with `files: ["**/*.js"]`, `languageOptions: { sourceType: "commonjs", globals: globals.node }` and `rules: { eqeqeq: "error", "prefer-const": "error", "no-var": "error" }`. `node_modules` is ignored by default.

### Step 3. Configuration

`readConfig(env)` is pure (`JS-8`) so it is tested without starting a process. The message is for the developer's terminal, so it stays in English.

```javascript
const DEFAULT_PORT = "3000";

function readConfig(env) {
  const value = env.PORT ?? DEFAULT_PORT;
  const port = Number(value);
  // The regex rejects "", "3.5", "-1" and " 80", which Number() would accept.
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error(`PORT must be an integer from 1 to 65535, got "${value}"`);
  }
  return { port };
}
```

### Step 4. Middleware

`request-logger.js`: `createRequestLogger(log)` returns a middleware that takes `performance.now()`, registers `res.on("finish", …)` and calls `next()`. On finish it calls `log(\`${req.method} ${path} ${res.statusCode} ${ms}ms\`)` with `path = req.originalUrl.split("?")[0]` (the query string may later carry tokens, `SEC-10`; `originalUrl` is not rewritten by mounted routers) and `ms = Math.round(...)`.

`errors.js`: the scope forbids sending a library's own message, so this deviates from the `API-6` snippet for errors below 500.

```javascript
const INTERNAL_ERROR = "Eroare internă a serverului";
const INVALID_JSON = "Corpul cererii nu este un JSON valid";
const INVALID_REQUEST = "Cererea nu este validă";

function notFound(req, res) {
  res.status(404).json({ error: `Ruta ${req.method} ${req.path} nu există` });
}

function handleError(error, req, res, next) {
  // A response already started cannot be replaced; Express closes the connection.
  if (res.headersSent) return next(error);
  const status = error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status >= 500) {
    console.error(error);
    return res.status(status).json({ error: INTERNAL_ERROR });
  }
  // Library messages are English and may reveal internals: send our own.
  const message = error.type === "entity.parse.failed" ? INVALID_JSON : INVALID_REQUEST;
  res.status(status).json({ error: message });
}
```

### Step 5. App factory

`createApp({ log = console.log } = {})` in this order: `createRequestLogger(log)` (first, so every request is timed), `helmet()` (before the parser, so 400/404/500 responses get the headers), `express.json()`, `app.get("/api/health", (req, res) => res.json({ status: "ok" }))`, `notFound`, `handleError`. Export `{ createApp }`. The `log` option keeps the test output quiet and lets T8 read the line.

### Step 6. Entry point

`server.js`: inside `try`, `config = readConfig(process.env)`; in `catch`, `console.error(error.message)` and `process.exit(1)`. Then `createApp().listen(config.port, (error) => { if (error) throw error; console.log(\`API listening on http://localhost:${config.port}\`); })`. The `throw` makes a busy port crash the process whether or not Express passes the error to the callback.

### Step 7. Developer files

`api/.env.example`: a comment line and `PORT=3000`. `api/requests.http`: `@baseUrl = http://localhost:3000`, then `###`-separated requests: `GET /api/health`, `GET /api/missing`, `POST /api/health` with `Content-Type: application/json` and body `{bad`.

### Step 8. Tests and checks

Write the tests below. Each test file starts its server as in `TEST-2`, with `createApp({ log: () => {} })`. T8 starts its own app with a `log` that resolves a promise, and awaits it, because `finish` may fire after `fetch` resolves. T7 builds a small Express app in the test: a route that throws `new Error("secret detail")`, then the real `notFound` and `handleError`; `t.mock.method(console, "error", () => {})` silences the log and records the call. Run the commands, then the manual check.

## Interfaces and data

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| GET | `/api/health` | none | 200 `{ "status": "ok" }` |
| any | unknown route | | 404 `{ "error": "Ruta <METHOD> <path> nu există" }` |
| any | any | `Content-Type: application/json`, invalid body | 400 `{ "error": "Corpul cererii nu este un JSON valid" }` |
| any | any | handler throws | 500 `{ "error": "Eroare internă a serverului" }` |

Every response carries helmet's headers. Configuration: `PORT` (integer 1–65535, default 3000). Data model: none. Dependencies: `express@5.3.0` (fixed by `D2`), `helmet@9.0.0` (new runtime); dev: `eslint@10.17.0`, `@eslint/js@10.0.1`, `globals@17.15.0`.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/config.test.js` | `readConfig({})` gives port 3000; `readConfig({ PORT: "8080" })` gives 8080 | R2 | new |
| T2 | `api/test/config.test.js` | `readConfig({ PORT: "abc" })` throws a message matching `/PORT/` | R2 | new |
| T3 | `api/test/config.test.js` | `spawnSync(process.execPath, ["src/server.js"], { cwd: api dir, env: { ...process.env, PORT: "abc" }, timeout: 5000 })`: status not 0, stderr matches `/PORT/` | R1, R2 | new |
| T4 | `api/test/app.test.js` | `GET /api/health` on the factory's app at port 0: 200, `{ status: "ok" }` | R1, R3 | new |
| T5 | `api/test/app.test.js` | `GET /api/missing`: 404, `{ error: "Ruta GET /api/missing nu există" }` | R4 | new |
| T6 | `api/test/app.test.js` | `POST /api/missing` with body `{bad` and JSON content type: 400, exactly `{ error: "Corpul cererii nu este un JSON valid" }` | R5 | new |
| T7 | `api/test/errors.test.js` | throwing route: 500, exactly `{ error: "Eroare internă a serverului" }`, body text without `secret detail`; `console.error` called once with the error | R6 | new |
| T8 | `api/test/app.test.js` | `GET /api/health?token=x` logs one line matching `/^GET \/api\/health 200 \d+ms$/` | R7 | new |
| T9 | `api/test/app.test.js` | `X-Content-Type-Options: nosniff` on `/api/health` and `/api/missing` | R8 | new |

Existing tests: none.

Commands (from `AGENTS.md`):

- `npm --prefix api ci`, then `npm --prefix api test`: all tests pass (R9).
- `npm --prefix api run lint`: no output (R9).
- Manual (R1, R10): `npm --prefix api run dev`, then run the requests in `api/requests.http`: 200 `{ "status": "ok" }`, 404 with the message from R4, 400 with the message from R5; the terminal shows one log line per request.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | | |

## Size

- Production code: about 140 changed lines in 9 files (files 1, 3–10; the lock file is generated); new runtime dependencies: helmet (Express is fixed by `D2`)
- Increment budget: fits

## Risks

- ESLint 10 needs Node `^22.13`, newer than the scope's 22.9: `engines` states `>=22.13`; the README update notes it.
- `npm` runs scripts through `cmd.exe` on Windows: the scripts use no quotes, globs or shell syntax.
- T3 could hang if validation broke and the server started listening: `spawnSync` has `timeout: 5000`, so the test fails instead.
- body-parser messages could leak to clients if `error.type` changes: T6 asserts the exact Romanian body.

## Changes since the previous version

Not applicable (version 1).
