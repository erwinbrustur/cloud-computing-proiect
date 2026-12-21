---
task: api-foundation
artifact: dev-log
plan_version: 1
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: api-foundation

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: plan steps "1. Package" and "2. ESLint"

- Commit: `accf316` chore(api): create package with lint and test scripts
- Changes: `api/package.json`: package, `engines` `>=22.13`, scripts `dev`, `test`, `lint`, dependencies; `api/package-lock.json`: generated; `api/eslint.config.js`: flat config, recommended + `eqeqeq`, `prefer-const`, `no-var`, CommonJS, Node globals
- Decisions: `version` `0.1.0`, `main` `src/server.js`; npm saved caret ranges, and the lock file pins the exact versions
- Tests: none. `node --test` with no test files exits 0. The ESLint rules were checked on a temporary file (not committed) with `var` and `==`, which reported `no-var` and `eqeqeq`
- Review focus: the scripts contain no quotes or shell syntax, because `npm` uses `cmd.exe` on Windows
- Deviation from the plan: steps 1 and 2 share one commit, because ESLint 10 fails without a configuration file and lint must pass after every commit (`GIT-3`); no impact

## Increment 2: plan step "3. Configuration"

- Commit: `c80bdff` feat(api): read and validate the port from the environment
- Changes: `api/src/config.js`: `readConfig(env)`, as in the plan's snippet; `api/test/config.test.js`: T1, T2
- Decisions: none
- Tests: T1 default port 3000 and `PORT=8080`; T2 `PORT=abc` throws a message matching `/PORT/`
- Review focus: the regex plus the range check (`""`, `"3.5"`, `"0"`, `"70000"` are rejected)
- Deviation from the plan: tests are written with the step they test, not all in step 8 (as the development skill requires); no impact

## Increment 3: plan step "4. Middleware"

- Commit: `7d74e11` feat(api): add request logging and error handling middleware
- Changes: `api/src/middleware/request-logger.js`: `createRequestLogger(log)`, logs on `finish` with the path from `originalUrl` without the query string; `api/src/middleware/errors.js`: `notFound`, `handleError`, as in the plan's snippet; `api/test/errors.test.js`: T7
- Decisions: T7 keeps a reference to the thrown error and checks that `console.error` received that exact object
- Tests: T7 a throwing route returns 500 with exactly `{ error: "Eroare internă a serverului" }`, the body does not contain `secret detail`, `console.error` is called once with the error
- Review focus: `handleError` never sends `error.message`; the 4xx branch picks one of two fixed Romanian messages; the status is kept only within 400–599
- Deviation from the plan: none

## Increment 4: plan step "5. App factory"

- Commit: `b72c33f` feat(api): add app factory with health route and security headers
- Changes: `api/src/app.js`: `createApp({ log })` with the order logger, helmet, `express.json()`, health route, `notFound`, `handleError`; `api/test/app.test.js`: T4, T5, T6, T8, T9
- Decisions: `app.test.js` has a small `start(app)` helper (listen on port 0, wait for `listening`), because T8 starts a second app with its own `log`
- Tests: T4 health 200 `{ status: "ok" }`; T5 unknown route 404 with the exact message; T6 `{bad` gives 400 with exactly the Romanian message; T8 `GET /api/health?token=x` logs a line matching `/^GET \/api\/health 200 \d+ms$/`, awaited through a promise resolved by `log`; T9 `nosniff` on `/api/health` and `/api/missing`
- Review focus: the middleware order (helmet before the parser, so 400 responses carry the headers); T6 goes through `createApp`, which proves that `handleError` is wired in
- Deviation from the plan: none

## Increment 5: plan step "6. Entry point"

- Commit: `ca97df0` feat(api): add server entry point that exits on invalid configuration
- Changes: `api/src/server.js`: `readConfig` in `try`, `process.exit(1)` with the message on failure, `listen` with an error-first callback; `api/test/config.test.js`: T3
- Decisions: none
- Tests: T3 `node src/server.js` with `PORT=abc` exits with a status other than 0 and stderr matches `/PORT/`; `spawnSync` has a 5 s timeout
- Review focus: `if (error) throw error` in the `listen` callback: Express 5.3 passes `error` events to it (checked manually: a busy port ends with `EADDRINUSE` and exit code 1)
- Deviation from the plan: none

## Increment 6: plan step "7. Developer files"

- Commit: `5200223` chore(api): add environment example and manual requests
- Changes: `api/.env.example`: comment and `PORT=3000`; `api/requests.http`: health, unknown route, invalid JSON, each with its expected response in a comment
- Decisions: none
- Tests: manual (step 8): every request in `requests.http` sent with curl to `npm --prefix api run dev`
- Review focus: `.env.example` is tracked (`!.env.example` in `.gitignore`)
- Deviation from the plan: none

## Commands

| Command | Result |
| --- | --- |
| install: `npm --prefix api ci` | 0 vulnerabilities |
| test: `npm --prefix api test` | 9 passed, 0 failed |
| lint: `npm --prefix api run lint` | no problems |
| manual: `npm --prefix api run dev` + the requests in `api/requests.http` | 200 `{"status":"ok"}` with `X-Content-Type-Options: nosniff`; 404 `{"error":"Ruta GET /api/missing nu există"}`; 400 `{"error":"Corpul cererii nu este un JSON valid"}`; one log line per request, `?token=secret` not logged |
| manual: second instance on the busy port 3000 | `EADDRINUSE`, exit code 1 |
| manual: `PORT=3001 node src/server.js` | `API listening on http://localhost:3001` |

Size: 160 production lines in 9 files (lock file excluded), above the plan's estimate of about 140 because of the comments; within the budget.

## Notes for testing

- Setup: `npm --prefix api ci`; optionally copy `api/.env.example` to `api/.env`. Without `.env`, `dev` prints `.env not found. Continuing without it.` and uses port 3000.
- Start: `npm --prefix api run dev`; the manual requests are in `api/requests.http` (VS Code REST Client), or use curl.
- Limitation: a request the client aborts before the response finishes is not logged, because the logger listens to `finish` (critique suggestion).
- The `PORT` error message is in English, because only the developer sees it in the terminal; API error messages are in Romanian.
