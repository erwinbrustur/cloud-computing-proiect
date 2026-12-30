---
task: auctions-read
artifact: critique
round: 1
plan_version: 1
verdict: approved   # approved | changes-requested
---

# Plan critique: auctions-read, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R5: steps 1–2, T1–T5; R6–R9: steps 3–5, T6–T12. The 360 px layout is a manual check |
| One logical increment; existing behavior keeps working | pass | `app.test.js` needs no change: loading `firestore.js` opens no connection. `App.spec.js` changes with its requirement (`TEST-7`) |
| Within the increment budget (files, lines, dependencies) | pass | own estimate: 250–290 lines, 10 files, no dependency; no room for an 11th file |
| Testable: essential tests mapped to requirements, commands given | pass | 12 new tests, one changed; T4 covers equal `endsAt` across the page border, T5 the ID allow-list |
| Concise: under about 200 lines, snippets only for critical parts | pass | about 245 lines, mostly tables; snippets only for the query, the parameter check, the route and the loading |
| Follows `docs/standards/` (rule IDs) | pass | `DATA-1`, `DATA-2`, `DATA-9`, `API-4`, `API-8`, `API-9`, `SEC-5`, `SEC-9`, `WEB-4`, `WEB-6`, `TEST-4`, `TEST-5` checked |
| Consistent with `docs/ARCHITECTURE.md` | pass | existing fields and index; "ended" comes from `endsAt` (D20) |
| No over-engineering | pass | no store, composable or placeholder component; the request counter is needed for R7 |
| Placeholders recorded, with what removes them | pass | TD-auctions-read-1, removed by auction-detail |
| Snippets correct and secure | pass | read, not run. Checked in the installed packages: `Intl` output, `ro` sorting, `VChip` with `exact`, `VImg` without `src`, `doc()` with "/" |
| Risks identified | pass | the index is checked on the real project, because the emulator does not report a missing one (D17) |

## Required changes

None.

## Suggestions

- S1, Context: `doc("__x__")` does not throw; `doc()` accepts it and only the read can fail. The allow-list is still right, and so is the comment in the snippet.
- S2, step 4: `.v-card-title` has `overflow-wrap: normal`, so `text-wrap` does not break one very long word; it is cut at the edge of the card. If the browser check shows it, let the title break inside words.
- S3, step 5: when only the categories fail, the next `loadAuctions()` clears their error and the chips stay missing until a refresh. Acceptable here; if it is kept, record it in `dev-log.md`.
- S4, for task-doc-updates: `docs/ARCHITECTURE.md` lists the query of `categories` as "ordered by `name`"; the order now comes from the API, not from Firestore.

## Decision

Approved: development can start.
