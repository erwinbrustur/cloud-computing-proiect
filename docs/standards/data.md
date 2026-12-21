# Data standards

Scope: persistence in Cloud Firestore, in `api/src/` and in the Firestore files at the root of the repository (security rules, indexes). Rule IDs (`DATA-<n>`) are cited in plans, critiques and reviews. The rules come from the PWCC course: [Google Cloud Firestore](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/firebase/cloud-firestore) and [CRUD operations](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/firebase/operatii-crud), and from the TIC course page [NoSQL Databases](https://mihai-gheorghe.gitbook.io/tic/firebase/nosql-databases), adapted to this project.

## DATA-1. All persistence goes through the storage modules

Routes and business logic call storage functions; they never call Firestore directly. One storage module per collection, so a change in how a collection is stored does not change the routes.

## DATA-2. Storage functions are asynchronous and return plain objects

Every storage function returns a promise. Records are plain objects with a string `id`; Firestore snapshots and `Timestamp` values do not leave the storage module.

## DATA-3. Model for the queries, not like SQL tables

Firestore has no joins. A document holds what its screens display: small copies of related data (for example a category's name next to its id) are stored with it, instead of an id that needs another read for every item. Children that grow without a limit go in a subcollection, not in an array of the parent. Every copy is named in `docs/ARCHITECTURE.md`, with the place that keeps it up to date.

## DATA-4. Firestore through one module

One module initializes the Admin SDK once and exports the database; the rest of the API imports it. Credentials come from `GOOGLE_APPLICATION_CREDENTIALS`; the emulator is selected with `FIRESTORE_EMULATOR_HOST`.

## DATA-5. Check-then-write runs as one operation

A rule like "a bid must be higher than the current price" is checked and written in the same Firestore transaction. Otherwise two simultaneous requests can both pass the check.

## DATA-6. Updates change only the given fields

A partial update changes the fields received and keeps the others; updating a document that does not exist is an error (404 in the API).

## DATA-7. Seed and test data are separate from real data

Generated data (seed scripts, test fixtures) goes to the emulator or to a project meant for it, never mixed with real data. The seed script says which project it writes to before it writes.

## DATA-8. Money is an integer, timestamps come from the server

Amounts are integers in the smallest unit (bani: 1 RON = 100), so no rounding errors appear. Creation and update times are set with `FieldValue.serverTimestamp()`, never taken from the client.

## DATA-9. Queries, indexes and rules live in the repository

Every composite index a query needs is declared in `firestore.indexes.json`, and the security rules are in `firestore.rules`; both are deployed from the repository with the Firebase CLI. Lists are paginated with cursors (`startAfter`), not with `offset`, which reads and bills the skipped documents.
