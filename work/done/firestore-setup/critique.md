---
task: firestore-setup
artifact: critique
round: 1
plan_version: 1
verdict: approved   # approved | changes-requested
---

# Plan critique: firestore-setup, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1: T6; R2: T3–T5 and three checks; R3, R4, R6, R7: checks; R5: T1, T2; R8: Step 3 |
| One logical increment; existing behavior keeps working | pass | no route changes; the three existing test files stay as they are and run inside the emulator script |
| Within the increment budget (files, lines, dependencies) | pass | own estimate: 9 production files, 100–120 lines, one runtime dependency |
| Testable: essential tests mapped to requirements, commands given | pass | T5 and the assertion in T6 protect real data; checks that need the user's key or login are named |
| Concise: under about 200 lines, snippets only for critical parts | pass | 214 lines; the longer snippets are the code that chooses between emulator and real project |
| Follows `docs/standards/` (rule IDs) | pass | `DATA-3`, `DATA-4`, `DATA-8`, `DATA-9`, `SEC-6`, `SEC-10`, `SEC-12`, `TEST-4`, `TEST-5` |
| Consistent with `docs/ARCHITECTURE.md` | pass | D4 (`eur3`), D5, D7; the "Data model" section is edited here because it is the deliverable of R8 |
| No over-engineering | pass | one module, one pure function, no unused options |
| Placeholders recorded, with what removes them | pass | none needed |
| Snippets correct and secure | pass | read against the published packages, see below; not executed |
| Risks identified | pass | Java version, first download, port 8080, start time, user's credentials |

Claims checked by reading the published packages:

| Claim | Result |
| --- | --- |
| firebase-tools 15.40.0 accepts Java 21 with a warning, 16.0.1 stops below 25; Java 21 is installed | confirmed |
| `emulators:exec` sets both variables, runs the script in the current directory and returns its exit code | confirmed |
| `firebase.json` is found from `api/`; `location` and `singleProjectMode` are valid settings | confirmed |
| `deploy` creates a missing database, in `nam5` without `location` | confirmed |
| `FIRESTORE_EMULATOR_HOST` wins over the client's settings | confirmed |
| `cert()` checks the key at once; `initializeApp({ projectId })` needs no key for the emulator | confirmed |
| `@firebase/rules-unit-testing` 5.0.2 needs `firebase` 12 and loads with `require` | confirmed |

The change from firebase-tools 16.0.1 (scope) to 15.40.0 is justified: the scope also asks for Java 21, and 16.0.1 does not run the emulators on it.

## Required changes

None.

## Suggestions

- R6 check: `node --env-file=.env -e "…"` takes the key path from `api/.env`, so it does not have to be set in the shell.
- `connect()`: when the key file is not valid JSON, the message of `JSON.parse` can quote a few characters of the file. An error that names only the path keeps them out of the log (`SEC-10`).
- `readFirestoreConfig`: add a short comment that `GCLOUD_PROJECT` is set by `emulators:exec` and by T6; it is not in `.env.example`, so a reader will ask where it comes from.

## Decision

Approved: development can start. The suggestions can be applied during task-development.
