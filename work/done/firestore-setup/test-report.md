---
task: firestore-setup
artifact: test-report
round: 1
tested_commit: 2b7f2cf
verdict: pass            # pass | fail
---

# Test report: firestore-setup, round 1

## Environment

- Node.js 26.15.1, npm 11.21.3, OpenJDK 21.0.13.1, Windows 11 Pro 10.0.26300
- Firestore emulator (firebase-tools 15); the real project `licitatii-live`, read only, with the user's key from `api/.env`
- No code changed after the reviewed commit: `git diff 27287aa HEAD -- . ':!work'` is empty

## Automated tests

- Clean install (`npm ci`) and test command: api 15 passed, web 12 passed; 0 failed, 0 skipped
- Lint reports nothing in both packages and changes no file; the web build succeeds

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes, `rules.test.js` | pass |
| T2 | yes, `rules.test.js` | pass |
| T3 | yes, `config.test.js` | pass |
| T4 | yes, `config.test.js` | pass |
| T5 | yes, `config.test.js` | pass |
| T6 | yes, `firestore.test.js` | pass |
| T7 | yes, the 9 existing tests | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T6, E8 | pass |
| R2 | T3, T4, T5, E1–E5; `api/.env.example` lists both settings | pass |
| R3 | E7 | pass |
| R4 | test command without an emulator or a key in the environment; E11 | pass |
| R5 | T1, T2, E9 | pass |
| R6 | E12 | pass |
| R7 | E13, checked by the user; E12 confirms the index | pass |
| R8 | "Data model" in `docs/ARCHITECTURE.md` compared with the scope: all fields, types, copies and queries are there | pass |

## Exploratory checks

E1–E4 and E6 start `node src/server.js` without `api/.env`; no output contained key material.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | start without settings; the same with an empty key path | log names the emulator | `Firestore: emulator 127.0.0.1:8080, project demo-licitatii-live`, both times | pass |
| E2 | start with a generated key of a made-up project | log names that project | `Firestore: project fake-project` | pass |
| E3 | the same key and `FIRESTORE_EMULATOR_HOST` | the emulator wins | log names the emulator | pass |
| E4 | key file missing; key file not JSON | exit, error names the path, content not quoted | exit 1, path named, the marker text in the file is not shown | pass |
| E5 | `npm --prefix api run dev` with the real key in `api/.env` | log names the project | `Firestore: project licitatii-live` | pass |
| E6 | key file with `{}` | exit with an error | exit 1; the error names neither the setting nor the path (review F1) | pass |
| E7 | `npm --prefix api run emulator` after the clean install | listens on the port in `firebase.json` | 200 on port 8080, UI 200 on port 4000 | pass |
| E8 | write auctions and a bid through `db`; run the category query in a second process | not ended auctions of the category, by `endsAt` | the two expected auctions in order, `endsAt` is a `Timestamp` | pass |
| E9 | REST requests to the emulator, signed out and signed in: read auctions, a bid, a user, categories; update an auction, write a user, delete an auction | all denied | 403 for all 16; as a control, none of the same requests is denied to the admin | pass |
| E10 | the three requests of `api/requests.http` | 200, 404, 400 with the bodies in the comments | as expected, with the emulator and with the real project as target | pass |
| E11 | port 8080 after `npm test`; `npm test` while the development emulator runs | closed; clear error | connection refused; exit 1, `Port 8080 is not open on 127.0.0.1`, the development emulator keeps running | pass |
| E12 | the plan's R6 query on `licitatii-live` | no missing-index error | `ok` | pass |
| E13 | the user: `npm --prefix api run deploy:firestore`, then the Firebase console | rules and index of the repository | the user confirmed that both are shown | pass |

Servers and emulator stopped, temporary files deleted; nothing was written to the real project.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| A JSON file that is not a service account key stops the API with an error that names neither `GOOGLE_APPLICATION_CREDENTIALS` nor the path (review F1, reproduced in E6) | low |
| `npm --prefix api test` fails while the development emulator runs, because both use port 8080 | low |
| `firebase-tools` stays at 15 until JDK 25 is installed, and prints a Java warning at every run | low |
| `npm ci` in `api/` reports 20 vulnerabilities (14 moderate, 6 high); according to the dev log and the review, none is in the runtime dependencies | low |
| The first query to the real project prints a deprecation warning about the `credentials` option; `api/src` does not set that option | low |

## Decision

pass: continue with task-gitops.
