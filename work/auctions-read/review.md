---
task: auctions-read
artifact: review
round: 1
plan_version: 1
reviewed_commit: 42a10c7    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: auctions-read, round 1

## Reviewed

- `git diff main...42a10c7`: 21 files, +1017 / -5 lines
- Production code: 246 added lines in 10 files, no new dependency: within the budget
- build: web passes, the API has none; test: API 20 passed, 0 failed, web 21 passed, 0 failed; lint: no problems in both, no file changed by `--fix`

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `ae9c1a5` | 1. Storage modules, 2. Routes | conforms; both parameters are checked before any read (`SEC-9`), snapshots and `Timestamp` stay in the storage module (`DATA-2`), the response has only the fields of the plan (`API-9`), pages use `startAfter` and the existing index (`DATA-9`) |
| 2 | `4a45e3a` | 3. API module and formatting | conforms; the request `/api/auctions?` without parameters is harmless |
| 3 | `385f61e` | 4. Card, 5. Page and routes | conforms; an answer that is not for the last request changes nothing, and the last request always ends `loading`; see F1, F2 |

Every plan step has an increment; no deviations. T1–T13 exist and check their requirements. The only changed test case is the one the plan names (`TEST-7`).

Checked by reading the built CSS and the installed Vuetify, not in a browser:

| Point | Result |
| --- | --- |
| Critique S2, long words in a title | in the built CSS, `word-wrap: break-word` still comes after `overflow-wrap: normal`, so long words should break; task-testing confirms it |
| Classes `text-title-large`, `bg-grey-lighten-3`, `text-wrap`, `h-100` | present in the built CSS |
| "Încarcă mai multe" pressed twice | the loading button ignores the mouse; a second request from the keyboard makes the first one ignored, so no card is repeated |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | nit | `web/src/views/AuctionsView.vue:49` | when only the categories fail, the next `loadAuctions()` clears their message and the filters stay missing until a refresh (critique S3, recorded in `dev-log.md`) | `WEB-6` | none required; optionally, a separate message for the categories |
| F2 | nit | `web/src/views/AuctionsView.vue:86` | if the last auction shown is deleted before "Încarcă mai multe" is pressed, the API answers 400 (as R5 asks) and every new try fails until a refresh; not possible in the app until auctions can be deleted | none | none required; to be considered in the task that adds deletion |

## Previous findings

First round.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (TD-auctions-read-1); the comment of TD-web-foundation-1 is removed
- Accepted as debt in this review: F1, F2

## Decision

Approved: continue with task-testing. Not checked here: the page in a browser (R6–R9, 360 px) and the index on the real project, both listed in the plan for task-testing.
