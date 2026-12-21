---
task: api-foundation
artifact: test-report
round: 1
tested_commit: d35519b
verdict: pass            # pass | fail
---

# Test report: api-foundation, round 1

## Environment

- Node.js 26.15.1, npm 11.21.3, Windows 11 Pro 10.0.26300 (Git Bash, curl); no storage or external services
- No code changed after the reviewed commit: `git diff a8d7fff HEAD -- . ':!work'` is empty

## Automated tests

- `npm --prefix api ci`: 0 vulnerabilities; `npm --prefix api test`: 9 passed, 0 failed, 0 skipped; `npm --prefix api run lint`: no output, exit 0
- Build: none (the API has no build step; `web/` does not exist yet)

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes, `config.test.js` | pass |
| T2 | yes, `config.test.js` | pass |
| T3 | yes, `config.test.js` | pass |
| T4 | yes, `app.test.js` | pass |
| T5 | yes, `app.test.js` | pass |
| T6 | yes, `app.test.js` | pass |
| T7 | yes, `errors.test.js` | pass |
| T8 | yes, `app.test.js` | pass |
| T9 | yes, `app.test.js` | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T3, T4, E1, E13 | pass |
| R2 | T1, T2, T3, E1, E10, E11, E13 | pass |
| R3 | T4, E1 | pass |
| R4 | T5, E2, E5, E7 | pass |
| R5 | T6, E3 | pass |
| R6 | T7 (the app has no throwing route to call by hand) | pass |
| R7 | T8, E4, server log of E1–E9 | pass |
| R8 | T9, E1–E3, E9 | pass |
| R9 | clean install, test and lint commands above | pass |
| R10 | E1–E3 (the three requests of `api/requests.http`, sent with curl) | pass |

## Exploratory checks

Against `npm --prefix api run dev` (no `.env`: prints `.env not found. Continuing without it.`, port 3000), except where noted.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `GET /api/health` | 200 `{"status":"ok"}`, helmet headers | 200 `{"status":"ok"}`, `nosniff`, CSP, HSTS, `X-Frame-Options` | pass |
| E2 | `GET /api/missing` | 404 `{"error":"Ruta GET /api/missing nu există"}` | as expected, with `nosniff` | pass |
| E3 | `POST /api/health`, `Content-Type: application/json`, body `{bad` | 400, Romanian `error` | 400 `{"error":"Corpul cererii nu este un JSON valid"}`, with `nosniff` | pass |
| E4 | `GET /api/health?token=secret` | 200; log line without the query | log `GET /api/health 200 1ms` | pass |
| E5 | `DELETE /api/auctions/1` | 404 naming method and path | `{"error":"Ruta DELETE /api/auctions/1 nu există"}` | pass |
| E6 | `POST /api/health` with valid JSON | 404 (only GET exists) | 404 `{"error":"Ruta POST /api/health nu există"}` | pass |
| E7 | `GET /` | 404 JSON, headers | 404 JSON (33 bytes), `nosniff` | pass |
| E8 | `POST /api/health` with a 200 kB JSON body | 4xx, own Romanian message | 413 `{"error":"Cererea nu este validă"}` | pass |
| E9 | `GET /api/%3Cscript%3E` | 404 JSON, `nosniff` | path echoed only inside `application/json`, `nosniff` | pass |
| E10 | `PORT=abc node src/server.js` | message naming `PORT`, non-zero exit | `PORT must be an integer from 1 to 65535, got "abc"`, exit 1 | pass |
| E11 | `PORT=70000` and `PORT=` (empty) | same error | same message, exit 1 for both | pass |
| E12 | second `node src/server.js` on the busy port 3005 | exits with an error | `EADDRINUSE`, exit 1 | pass |
| E13 | temporary `api/.env` with `PORT=3005`, `npm --prefix api run dev` | listens on 3005 | `API listening on http://localhost:3005`, health 200 | pass |
| E14 | touch `src/config.js` while `dev` runs | restarts and serves again | `Restarting 'src/server.js'`, health 200 | pass |

Every request produced exactly one log line in the format `METHOD path status Nms`. Servers stopped and the temporary `.env` and body file deleted; working tree clean.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| A request the client aborts before the response finishes is not logged, because the logger listens to `finish` (from dev-log) | low |

## Decision

Pass: continue with task-gitops.
