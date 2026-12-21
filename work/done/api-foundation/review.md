---
task: api-foundation
artifact: review
round: 1
plan_version: 1
reviewed_commit: a8d7fff    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: api-foundation, round 1

## Reviewed

- `git diff main...a8d7fff`: 18 files, +2537 / -0 lines (13 in `api/`, 1854 of them the lock file; 160 production lines in 9 files)
- build: none (the API has no build step; `web/` does not exist yet); test: 9 passed, 0 failed; lint: no problems
- `npm --prefix api ci`: 0 vulnerabilities; the lock file pins express 5.3.0, helmet 9.0.0, eslint 10.17.0, @eslint/js 10.0.1, globals 17.15.0, as planned

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `accf316` | 1. Package, 2. ESLint | conforms; scripts have no quotes or shell syntax; merging the two steps is justified (`GIT-3`: lint must pass after each commit) |
| 2 | `c80bdff` | 3. Configuration | conforms; `readConfig` matches the snippet, pure (`JS-8`); T1, T2 |
| 3 | `7d74e11` | 4. Middleware | conforms; `handleError` never sends `error.message`; status clamped to 400–599; logger uses `originalUrl` without the query (`SEC-10`); T7 checks the exact body and the logged object |
| 4 | `b72c33f` | 5. App factory | conforms; order logger → helmet → `express.json()` → route → `notFound` → `handleError` (`API-6`, `API-7`, `SEC-7`); T4–T6, T8, T9 |
| 5 | `ca97df0` | 6. Entry point | conforms; invalid config exits 1 with the message; `listen` error rethrown; T3 with timeout |
| 6 | `5200223` | 7. Developer files | conforms; `.env.example` tracked through `!.env.example`; `requests.http` covers R3–R5 (`TEST-8`) |

Writing the tests together with each step (dev-log, increment 2) is a justified deviation from step 8.

Extra probes on the running app: a 200 kB JSON body gives 413 `{"error":"Cererea nu este validă"}`, an unsupported charset gives 415 with the same message, `GET /api/%3Cscript%3E` gives 404 with the path echoed inside JSON; all with `nosniff`. No library message reaches the client.

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| None | | | | | |

## Previous findings

Not applicable (round 1).

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (no placeholders; no `TODO` in `api/`)
- Accepted as debt in this review: none

## Decision

Approved: continue with task-testing. The limitation that aborted requests are not logged (`finish` does not fire) is in the dev-log's notes for testing; task-doc-updates can carry it to `docs/KNOWN_ISSUES.md`.
