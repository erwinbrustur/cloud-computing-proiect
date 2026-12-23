---
task: firestore-setup
artifact: dev-log
plan_version: 1
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: firestore-setup

One entry per increment, in commit order.

## Increment 1: plan step "1. Emulator, rules and index"

- Commit: `a3508e6` feat(firestore): add emulator, deny-all rules and auctions index
- Changes:
  - `firebase.json`, `.firebaserc`: database, location `eur3`, emulator port, default project
  - `firestore.rules`: denies everything
  - `firestore.indexes.json`: index `categoryId`, `endsAt` of `auctions`
  - `api/package.json`, `api/package-lock.json`: three development dependencies; scripts `emulator`, `test`, `deploy:firestore`
  - `api/test/rules.test.js`: tests
- Decisions: get, list and write are checked by one helper, `assertAllDenied`, called once per kind of client
- Tests: T1 (signed-out client denied), T2 (signed-in client denied)
- Review focus: `rules.test.js` reads the root `firestore.rules`, the file that is deployed
- Deviation from the plan: none

## Increment 2: plan step "2. Firestore module"

- Commit: `889e8fe` feat(api): add firestore module with emulator by default
- Changes:
  - `api/src/config.js`: `readFirestoreConfig(env)`
  - `api/src/firestore.js`: Admin SDK, `db`, `target`
  - `api/src/server.js`: logs `target` at startup
  - `api/.env.example`: the two Firestore settings, commented out
  - `api/package.json`, `api/package-lock.json`: `firebase-admin`
  - `api/test/config.test.js`, `api/test/firestore.test.js`: tests
- Decisions: two suggestions of the critique applied: `readKey()` replaces the error of `JSON.parse`, which can quote the key file, with one that names only the path (`SEC-10`); a comment says where `GCLOUD_PROJECT` comes from
- Tests: T3 (no settings: emulator), T4 (only a key path: real project), T5 (both: emulator), T6 (write and read back through `db`)
- Review focus: the emulator must win whenever its address is set (`readFirestoreConfig`, and the assertion at the top of `firestore.test.js`); no part of the key may reach the log (`firestore.js`)
- Deviation from the plan: none

## Increment 3: plan step "3. Data model document"

- Commit: `57e64fa` docs(firestore): document the data model
- Changes: `docs/ARCHITECTURE.md`: the "Data model" section
- Decisions: none
- Tests: none; compared with the tables of the plan
- Review focus: every copied field has something that keeps it up to date (`DATA-3`)
- Deviation from the plan: none

## Commands

| Command | Result |
| --- | --- |
| test: `npm --prefix api test` | 15 passed, 0 failed; about 6 s; port 8080 free afterwards |
| lint: `npm --prefix api run lint` | no problems |
| R2: `node src/server.js` without settings | `Firestore: emulator 127.0.0.1:8080, project demo-licitatii-live` |
| R2: with a generated key of a made-up project | `Firestore: project fake-project` |
| R2: with that key and `FIRESTORE_EMULATOR_HOST` | names the emulator |
| R2: with a missing key file; with a file that is not JSON | exits; the error names the path and does not quote the file |
| T6 without the emulator, with a key: `node --test test/firestore.test.js` | stops at the assertion, before the module is loaded |
| R3: `npm --prefix api run emulator` | 200 on port 8080, UI on port 4000 |
| `npm --prefix api audit --omit=dev` | 0 vulnerabilities |

## Notes for testing

- Java 21 is needed. The first run downloads the emulator (about 130 MB); the first `npm run emulator` also downloads its UI. Both are already on this machine.
- Stop the development emulator before `npm --prefix api test`: both use port 8080.
- Not checked, they need the user's key and `firebase login`: R2 with the real project, R6 and R7. For R6, `node --env-file=.env -e "…"` in `api/` takes the key path from `api/.env`.
- The two `PERMISSION_DENIED` messages in the test output come from the client SDK in T1 and T2, and are expected. So is the Java 25 warning.
- The invalid `PORT` test now takes about 0.6 s, far from its 5 s limit.
- `npm audit` with development dependencies: 20 vulnerabilities (14 moderate, 6 high). None is in the runtime dependencies.
- npm warns that a dependency of `firebase-tools` does not list Node.js 26, the version on this machine; the emulator works with it.
