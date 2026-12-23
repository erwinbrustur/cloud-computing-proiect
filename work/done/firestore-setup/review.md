---
task: firestore-setup
artifact: review
round: 1
plan_version: 1
reviewed_commit: 27287aa    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: firestore-setup, round 1

## Reviewed

- `git diff main...27287aa`: 19 files, +10727 / -1047 lines; without `package-lock.json`, 18 files, +642 / -6
- Production code: 103 added lines in 9 files, one runtime dependency (`firebase-admin`): within the budget
- build: web passes, the API has none; test: API 15 passed, 0 failed, web 12 passed, 0 failed; lint: no problems in both

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `a3508e6` | 1. Emulator, rules and index | conforms; `rules.test.js` loads the root `firestore.rules`, and get, list and write are denied for both kinds of client |
| 2 | `889e8fe` | 2. Firestore module | conforms; both critique suggestions for the code are applied; see F1 |
| 3 | `57e64fa` | 3. Data model document | conforms; every copied or calculated field names what keeps it up to date (`DATA-3`) |

Checked by starting `src/server.js`, besides the tests:

| Settings | Result |
| --- | --- |
| none | logs the emulator at `127.0.0.1:8080`, project `demo-licitatii-live` |
| key path and `FIRESTORE_EMULATOR_HOST` | logs the emulator; the key file is not read |
| key file missing, or not JSON | exits with 1; the error names the path |
| JSON file that is not a valid key (`{}`, or a wrong `private_key`) | exits with 1; the error does not name the path (F1) |

No output contained the marker text placed in the key files (`SEC-10`). After `npm test`, port 8080 is closed. The lock file keeps all 143 earlier package versions, and every package comes from the npm registry. `npm audit --omit=dev`: 0 vulnerabilities.

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | nit | `api/src/firestore.js:27` | when the file is JSON but not a valid service account key, the error of `cert()` names neither `GOOGLE_APPLICATION_CREDENTIALS` nor the path, unlike the other two key errors | none | none required; optionally, name the variable and the path in this case too |

## Previous findings

First round.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes, there are no placeholders
- Accepted as debt in this review: F1

## Decision

Approved: continue with task-testing. R2 with the real project, R6 and R7 were not checked here: they need the user's key and `firebase login`.
