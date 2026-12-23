---
task: firestore-setup
artifact: pr
branch: firestore-setup
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: https://github.com/erwinbrustur/cloud-computing-proiect/pull/3          # the pull request's address, once created
---

# feat(firestore): add Firestore module, emulator, rules and data model

## Summary

The API can reach Cloud Firestore, on the emulator (the default in development) or in the project `licitatii-live`. The security rules, the first index and the data model are in the repository, so later tasks can store and read data without more setup. No route changes, and `web/` does not change.

## Changes

- `api/src/firestore.js`: the only module that initializes the Admin SDK; exports `db`. A missing or invalid key file stops the API at startup, and no part of the key is logged
- `api/src/config.js`: `readFirestoreConfig` chooses the real project only when `GOOGLE_APPLICATION_CREDENTIALS` is set and `FIRESTORE_EMULATOR_HOST` is not, so tests never reach real data
- `api/src/server.js`, `api/.env.example`: the startup log names the emulator or the project; the two settings are explained
- `firebase.json`, `.firebaserc`: database location `eur3`, emulator port 8080, default project
- `firestore.rules`: every read and write from a client is denied; the Admin SDK of the API is not affected
- `firestore.indexes.json`: index `categoryId`, `endsAt` for the auctions of a category ordered by end time
- `api/package.json`, `api/package-lock.json`: `firebase-admin` 14.7.0 (the one new runtime dependency); for development, `firebase-tools` 15.40.0, `@firebase/rules-unit-testing` 5.0.2 and `firebase` 12.19.0; scripts `emulator`, `test` (now starts and stops the emulator) and `deploy:firestore`
- `api/test/`: 6 new tests, for the rules, the choice of the target and a write and read through `db`
- `docs/ARCHITECTURE.md`: the data model, with every copied field and what keeps it up to date

`firebase-tools` stays at version 15 because version 16 needs Java 25 for the emulators.

## How to test

Needs Java 21. The first run downloads the emulator (about 130 MB). Port 8080 must be free.

```bash
npm --prefix api ci
npm --prefix api test
npm --prefix api run lint
```

Expected: 15 tests pass. The two `PERMISSION_DENIED` messages come from the rules tests and are expected, like the Java warning.

Manual checks (done with Node.js 26.15.1 and Java 21 on Windows 11):

- `npm --prefix api run emulator`: the emulator answers on `http://127.0.0.1:8080`, its UI on `http://127.0.0.1:4000`
- `npm --prefix api run dev` without a key path: the log shows `Firestore: emulator 127.0.0.1:8080, project demo-licitatii-live`
- the same with the path of the real key in `api/.env`: `Firestore: project licitatii-live`
- the same with a path that does not exist: the API exits with an error that names the path
- `npm --prefix api run deploy:firestore`, after `npx --prefix api firebase login`: the Firebase console shows the rules and the index. This replaces the rules in `licitatii-live`; it was already run for this version
- the auctions query by `categoryId` and `endsAt` runs on `licitatii-live` without a missing-index error

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

Known issues, all of low severity:

- a JSON file that is not a service account key stops the API with an error that names neither `GOOGLE_APPLICATION_CREDENTIALS` nor the path
- `npm --prefix api test` fails while the development emulator runs, because both use port 8080
- `firebase-tools` 15 prints a Java warning at every run; the upgrade to 16 needs JDK 25
- `npm ci` in `api/` reports 20 vulnerabilities (14 moderate, 6 high), all in development dependencies
- the first query to the real project prints a deprecation warning about the `credentials` option, which `api/src` does not set

## Follow-ups

- None

🤖 Generated with [Claude Code](https://claude.com/claude-code)
