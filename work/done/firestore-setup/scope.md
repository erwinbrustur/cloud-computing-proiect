---
task: firestore-setup
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: firestore-setup
roadmap_item: firestore-setup
---

# Scope: Firestore setup

## Goal

The API can reach Cloud Firestore, on the emulator or in the project `licitatii-live`, and the data model, security rules and indexes are in the repository. Later tasks can store and read data without more setup.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | One module in `api/src/` initializes the Admin SDK once and exports the database (`DATA-4`) | Given the emulator, when a test writes a document through the module and reads it back, then it gets the same data. |
| R2 | In development the API uses the emulator by default, and the real project when `GOOGLE_APPLICATION_CREDENTIALS` is set; `api/.env.example` lists the settings | Given no key path, when the API starts, then its log names the emulator; given a key path and no `FIRESTORE_EMULATOR_HOST`, then it names the project. |
| R3 | One command in `api/` starts the Firestore emulator for development | Given a new checkout after install, when the developer runs the command, then the emulator listens on the port set in `firebase.json`. |
| R4 | `npm --prefix api test` starts the emulator, runs all API tests and stops it (`TEST-5`) | Given no running emulator and no key, when the command runs, then all tests, old and new, pass and the emulator is stopped. |
| R5 | `firestore.rules` denies every read and write (`SEC-12`) | Given a signed-out and a signed-in client, when each reads and writes an auction on the emulator, then every request is denied. |
| R6 | `firestore.indexes.json` declares the composite index for auctions of a category ordered by end time: `categoryId`, `endsAt` (`DATA-9`) | Given the deployed index, when the query runs on the real project, then it returns without a missing-index error. |
| R7 | The rules and indexes can be deployed with one documented command | Given the user is signed in with `firebase login`, when they run it, then the Firebase console shows the rules and the index of the repository. |
| R8 | The data model below is documented in `docs/ARCHITECTURE.md`, with every copied field and what keeps it up to date (`DATA-3`) | Given the document, when a developer looks up a collection, then they find its fields, types, copies and the queries it serves. |

### Data model

| Collection | Fields (* = copy) |
| --- | --- |
| `categories/{id}` | `name` |
| `users/{uid}` | `displayName`, `createdAt` |
| `auctions/{id}` | `title`, `description`, `imageUrl` (optional), `categoryId`, `categoryName`*, `sellerId`, `sellerName`*, `startPrice`, `currentPrice`, `bidCount`, `endsAt`, `createdAt`, `updatedAt` |
| `auctions/{id}/bids/{id}` | `bidderId`, `bidderName`*, `amount`, `createdAt` |

An auction starts when it is created and has ended when `endsAt` has passed; no status is stored. A bid must only be higher than `currentPrice`. Amounts are in bani (`DATA-8`).

## Out of scope

- API routes, storage modules and pages for auctions (auctions-read), seed data (seed-data), sign-in and the Authentication emulator (authentication).
- Direct reads from the browser: the rules open only when real-time listeners need them (finishing).
- Scheduled starts, minimum increment, reserve price, "buy now", image upload.
- Indexes for queries of later tasks; any change in `web/`.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| "Ended" calculated from `endsAt` | always correct, no scheduled job | lists filter by date | chosen |
| Stored `status` | simple filter | something must change it on time | rejected |
| Bids in a subcollection | the auction stays small; bids can be ordered and paginated | one more query on the detail page | chosen |
| Bids in an array of the auction | one read | grows without a limit (`DATA-3`) | rejected |
| Emulator by default in development | no key needed, real data is safe | needs Java 21; does not report missing indexes | chosen |
| Always the real project | same as production | needs the key and Internet; uses the quota | rejected |
| `@firebase/rules-unit-testing` 5.0.2 | works on Node.js 22 | not the newest; needs `firebase` 12 | chosen |
| `@firebase/rules-unit-testing` 6.0.0 | newest | needs Node.js 24.12 or newer | rejected |

Sources:

- https://firebase.google.com/docs/emulator-suite/install_and_configure
- https://firebase.google.com/docs/firestore/security/test-rules-emulator
- https://firebase.google.com/support/release-notes/admin/node
- https://firebase.google.com/docs/firestore/manage-data/structure-data
- https://github.com/firebase/firebase-tools/issues/2027

## Constraints and assumptions

- On npm on 2026-12-23: firebase-admin 14.7.0 (Node.js 22+, can be loaded with `require`), firebase-tools 16.0.1, firebase 12.19.0 for the rules tests.
- `firebase-tools` is a development dependency of `api/`; nothing is installed globally.
- Tests need Java 21; the emulator is downloaded at the first run. `README.md` gets both.
- If both `FIRESTORE_EMULATOR_HOST` and a key path are set, the emulator is used, so tests never reach real data.
- R2 (real project), R6 and R7 need the Firestore database in `licitatii-live`, a service account key outside the repository and the user's `firebase login`. The deploy replaces the rules in the project and is run by the user.

## Impact

- Code areas touched: `api/src/` (new Firestore module, `config.js`, `server.js`), `api/package.json`, `api/.env.example`, `firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json`, API tests.
- Blast radius: medium; no route changes, but the API test command now depends on the emulator.
- Increment budget: fits; estimated 100 lines in 9 files, one new runtime dependency (`firebase-admin`).

## Split and placeholders

No split and no placeholders.

## Follow-ups

- None

## Open questions

- None
