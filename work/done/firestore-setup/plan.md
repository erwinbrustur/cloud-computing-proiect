---
task: firestore-setup
artifact: plan
version: 1               # +1 for every revision
scope_version: 1
answers_critique_round: 0   # the critique round this version answers; 0 for the first version
---

# Plan: Firestore setup

## Summary

`api/src/firestore.js` initializes the Admin SDK once and exports `db`. It uses the emulator unless a key path is set and no emulator address is. `firebase.json`, the rules and the index are at the root of the repository (`DATA-9`); `firebase-tools`, in `api/`, runs the emulator, wraps `node --test` and deploys. The data model goes into `docs/ARCHITECTURE.md`. No route changes.

## Context

- `api/src/config.js`: pure functions that read `env`; the Firestore settings follow the same pattern.
- `api/test/config.test.js`: starts `server.js` with a 5 s limit; from now on that also loads the Admin SDK.
- `.gitignore`: already covers `.env`, key files, `.firebase/` and the emulator's `*.log` files.

Checked in the sources of the published packages:

| Package | Fact | Effect |
| --- | --- | --- |
| firebase-tools | 16.0.1, named in the scope, needs Java 25 for the emulators; 15.40.0 accepts Java 21, with a warning | **15.40.0 is used**: the scope asks for Java 21, which is installed |
| firebase-tools | looks for `firebase.json` in the parent directories, and runs the `emulators:exec` script in the current directory | scripts in `api/package.json` find the root files, and `node --test` still runs in `api/` |
| firebase-tools | `deploy` creates a missing database, in `nam5` if `firebase.json` has no `location` | set `location: "eur3"` (D4); a location cannot be changed later |
| firebase-tools | `emulators:exec` sets `FIRESTORE_EMULATOR_HOST` and `GCLOUD_PROJECT` | tests always reach the emulator |
| firebase-tools | project IDs that start with `demo-` never reach production services and need no login | the emulator uses `demo-licitatii-live` |
| firebase-tools | the emulator warns about any other project ID, unless `singleProjectMode` is `false` | set to `false`: each test file has its own ID (`TEST-4`) |
| Firestore client 9.4.1 | takes the emulator address from `process.env.FIRESTORE_EMULATOR_HOST`, which wins over any setting | the module sets the variable when it uses the default address |
| firebase-admin 14.7.0 | `cert()` checks the key at once; the default credential only at the first query | use `cert()`, so a bad key stops the API at startup |

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `firebase.json` | create | rules, indexes, location, emulator port |
| 2 | `.firebaserc` | create | default project `licitatii-live`, used by the deploy |
| 3 | `firestore.rules` | create | denies everything |
| 4 | `firestore.indexes.json` | create | index `categoryId`, `endsAt` |
| 5 | `api/package.json`, `api/package-lock.json` | modify | dependencies; scripts `emulator`, `test`, `deploy:firestore` |
| 6 | `api/src/config.js` | modify | `readFirestoreConfig(env)` |
| 7 | `api/src/firestore.js` | create | Admin SDK, `db`, `target` |
| 8 | `api/src/server.js` | modify | logs `target` |
| 9 | `api/.env.example` | modify | the two Firestore settings |
| 10 | `api/test/rules.test.js`, `api/test/firestore.test.js` | create | T1, T2, T6 |
| 11 | `api/test/config.test.js` | modify | T3–T5 added |
| 12 | `docs/ARCHITECTURE.md` | modify | "Data model" section |

## Steps

### Step 1. Emulator, rules and index

```bash
npm --prefix api install -D firebase-tools@15.40.0 @firebase/rules-unit-testing@5.0.2 firebase@12.19.0
```

`firebase.json`:

```json
{
  "firestore": {
    "database": "(default)", "location": "eur3",
    "rules": "firestore.rules", "indexes": "firestore.indexes.json"
  },
  "emulators": {
    "firestore": { "host": "127.0.0.1", "port": 8080 },
    "singleProjectMode": false
  }
}
```

- `.firebaserc`: `{ "projects": { "default": "licitatii-live" } }`.
- `firestore.rules`: `rules_version = '2';`, `service cloud.firestore`, `match /databases/{database}/documents`, and in it only the block from `SEC-12`. A comment says that the API is not affected, because the Admin SDK bypasses the rules (`SEC-11`).
- `firestore.indexes.json`: one index, `collectionGroup` `auctions`, `queryScope` `COLLECTION`, fields `categoryId` and `endsAt`, both `ASCENDING`; `fieldOverrides` empty.
- Scripts in `api/package.json`:

```json
"emulator": "firebase emulators:start --only firestore --project demo-licitatii-live",
"test": "firebase emulators:exec --only firestore --project demo-licitatii-live \"node --test\"",
"deploy:firestore": "firebase deploy --only firestore"
```

`api/test/rules.test.js` (T1, T2): `initializeTestEnvironment({ projectId: "demo-rules-test", firestore: { rules } })`, with `rules` read from `../../firestore.rules`, so the test checks the file that is deployed. Requests go through `context.firestore()`, with the chained API (`.doc("auctions/a1").get()`). `testEnv.cleanup()` in `after`.

Commit: `feat(firestore): add emulator, deny-all rules and auctions index`.

### Step 2. Firestore module

`npm --prefix api install firebase-admin@14.7.0`

`config.js`, exported next to `readConfig`:

```javascript
const DEFAULT_EMULATOR_HOST = "127.0.0.1:8080"; // the address in firebase.json
const EMULATOR_PROJECT_ID = "demo-licitatii-live"; // "demo-": never a real project

// Chooses between the emulator and the real project.
// The emulator wins when both are set, so tests never reach real data.
function readFirestoreConfig(env) {
  // `||`, not `??`: a line without a value in .env is an empty string.
  if (env.FIRESTORE_EMULATOR_HOST || !env.GOOGLE_APPLICATION_CREDENTIALS) {
    return {
      emulatorHost: env.FIRESTORE_EMULATOR_HOST || DEFAULT_EMULATOR_HOST,
      projectId: env.GCLOUD_PROJECT || EMULATOR_PROJECT_ID,
    };
  }
  return { keyPath: env.GOOGLE_APPLICATION_CREDENTIALS };
}
```

`firestore.js` (`initializeApp` and `cert` from `firebase-admin/app`, `getFirestore` from `firebase-admin/firestore`):

```javascript
// Initializes the Admin SDK and returns the name of the target, for the startup log.
function connect({ emulatorHost, projectId, keyPath }) {
  if (emulatorHost) {
    // The Firestore client takes the emulator address from this variable.
    process.env.FIRESTORE_EMULATOR_HOST = emulatorHost;
    initializeApp({ projectId });
    return `emulator ${emulatorHost}, project ${projectId}`;
  }
  // Read now, so that a wrong path stops the API at startup, not at the first query.
  const key = JSON.parse(fs.readFileSync(keyPath, "utf8"));
  initializeApp({ credential: cert(key) });
  return `project ${key.project_id}`;
}

const target = connect(readFirestoreConfig(process.env));
module.exports = { db: getFirestore(), target };
```

- `server.js`: requires `target` and logs `Firestore: ${target}` after the "API listening" line. Only the project ID is logged, never the key (`SEC-10`).
- `.env.example`: `GOOGLE_APPLICATION_CREDENTIALS` and `FIRESTORE_EMULATOR_HOST`, both commented out, each with one line of explanation: without a key path the emulator is used; the path is absolute and outside the repository; the emulator wins if both are set.
- `api/test/firestore.test.js` (T6): before it requires the module, it asserts that `FIRESTORE_EMULATOR_HOST` is set, so that a direct `node --test` with a key in the environment cannot write to the real project, and sets `process.env.GCLOUD_PROJECT = "demo-firestore-test"` (`TEST-4`). `db.terminate()` in `after`, so the process can end.

Commit: `feat(api): add firestore module with emulator by default`.

### Step 3. Data model document

Replace the "Data model" section of `docs/ARCHITECTURE.md` with the two tables below. This is done here, not in task-doc-updates, because the document is the deliverable of R8 and task-testing checks it before task-doc-updates runs. The rest of the document, `README.md` and the decisions stay for task-doc-updates.

Commit: `docs(firestore): document the data model`.

## Interfaces and data

| Command | Effect |
| --- | --- |
| `npm --prefix api run emulator` | Firestore emulator on `127.0.0.1:8080`, with its UI on port 4000, until Ctrl+C; data is lost at exit |
| `npm --prefix api test` | starts the emulator, runs all tests, stops it; needs port 8080 free |
| `npm --prefix api run deploy:firestore` | replaces the rules and adds the index in `licitatii-live`; run by the user after `npx --prefix api firebase login` |

Data model (Step 3). `string` unless a type is given; `endsAt`, `createdAt` and `updatedAt` are `Timestamp`; amounts are integers in bani (`DATA-8`):

| Collection | Fields | Queries it serves |
| --- | --- | --- |
| `categories/{id}` | `name` | all, ordered by `name` |
| `users/{uid}`, where `uid` is the Firebase Authentication ID | `displayName`, `createdAt` | one, by ID |
| `auctions/{id}` | `title`, `description`, `imageUrl` (optional), `categoryId`, `categoryName`, `sellerId`, `sellerName`, `startPrice`, `currentPrice`, `bidCount` (integer), `endsAt`, `createdAt`, `updatedAt` | one, by ID; not ended, ordered by `endsAt`; the same in one category (composite index `categoryId`, `endsAt`) |
| `auctions/{id}/bids/{id}` | `bidderId`, `bidderName`, `amount`, `createdAt` | bids of an auction, newest first |

| Copied or calculated field | Source | Kept up to date by |
| --- | --- | --- |
| `auctions.categoryName` | `categories.name` | written with the auction; the API operation that renames a category also updates its auctions (api-writes) |
| `auctions.sellerName`, `bids.bidderName` | `users.displayName` | written once, with the auction or the bid; no planned task changes `displayName`, and one that does must update the copies |
| `auctions.currentPrice`, `auctions.bidCount` | `bids` | the transaction that places a bid (`DATA-5`, api-writes); at creation, `startPrice` and 0 |

Below the tables, the three rules of the scope: an auction has ended when `endsAt` has passed and no status is stored; a bid must be higher than `currentPrice`; amounts are in bani.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/rules.test.js` | a signed-out client is denied: get, list and write of `auctions` | R5 | new |
| T2 | `api/test/rules.test.js` | a signed-in client is denied the same | R5 | new |
| T3 | `api/test/config.test.js` | no settings: emulator at the default address | R2 | new |
| T4 | `api/test/config.test.js` | only a key path: the key path, no emulator | R2 | new |
| T5 | `api/test/config.test.js` | both set: the emulator (protects real data) | R2 | new |
| T6 | `api/test/firestore.test.js` | a document written through `db` is read back unchanged | R1 | new |
| T7 | `app.test.js`, `config.test.js`, `errors.test.js` | unchanged tests still pass | R4 | existing |

Commands: `npm --prefix api test`, `npm --prefix api run lint`. `web/` does not change. Checks without a test:

| Req. | Check | Expected |
| --- | --- | --- |
| R2 | `npm --prefix api run dev` without `.env` | `Firestore: emulator 127.0.0.1:8080, project demo-licitatii-live` |
| R2 | the same with the real key path in `api/.env` (user's key) | `Firestore: project licitatii-live` |
| R2 | the same with a path that does not exist | the API exits with an error that names the path |
| R3, R4 | `curl http://127.0.0.1:8080` while `npm --prefix api run emulator` runs, and after `npm test` ends | an answer; connection refused |
| R7 | the user runs `npm --prefix api run deploy:firestore` | the console shows the rules and the index |
| R6 | with the key path set, after the index is built, run the command below in `api/` | `ok`; before the deploy, a missing-index error |

```bash
node -e "const {db}=require('./src/firestore');db.collection('auctions').where('categoryId','==','x').where('endsAt','>',new Date()).orderBy('endsAt').get().then(()=>console.log('ok'))"
```

## Placeholders and tech debt

None.

## Size

- Production code: about 110 changed lines in 9 files; new runtime dependencies: `firebase-admin` 14.7.0
- Increment budget: fits

## Risks

- `firebase-tools` 15 is not the newest major version, and its Java 21 warning appears at every test run: the range `^15.40.0` keeps `npm install` from moving to 16. To upgrade later, install JDK 25 first.
- The first test run downloads the emulator (about 130 MB) and needs Internet: run `npm --prefix api run emulator` once before the tests.
- Tests fail while the development emulator runs, because port 8080 is taken: stop it first; task-doc-updates notes this in `README.md`.
- A deployed API without a key path would look for an emulator and fail on every query: the startup log names the target; the deployment task (finishing) sets the key.
- Loading the Admin SDK slows the start of `server.js`: if the existing invalid `PORT` test comes near its 5 s limit, record the measured time in `dev-log.md` before changing the limit.
- R2 (real project), R6 and R7 need the user's key and login: without them task-testing marks them `not verified`.
