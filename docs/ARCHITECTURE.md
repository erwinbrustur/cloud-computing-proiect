# Architecture

## Overview

A single-page web app for live auctions. The Vue 3 app in `web/` calls the REST API in `api/` (Node.js 22 or newer, Express 5, CommonJS) over HTTP with JSON; the API reads and writes Cloud Firestore through the Firebase Admin SDK. Users sign in with Firebase Authentication, and the web app sends their ID token with every request that needs it. The components appear with the increments in `docs/ROADMAP.md`.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| API app factory | `api/src/app.js` | `createApp({ log })` builds the Express app without listening: request logger, helmet, `express.json()`, routes, then the 404 and error handlers (api-foundation) |
| API entry point | `api/src/server.js` | reads the configuration, exits with code 1 if it is invalid, listens on `PORT`, logs the Firestore target (api-foundation, firestore-setup) |
| Configuration | `api/src/config.js` | `readConfig(env)`: pure function, validates `PORT` (default 3000) (api-foundation); `readFirestoreConfig(env)`: chooses the emulator or the real project (firestore-setup) |
| Routes | `api/src/routes/` | one Express router per resource: `categories.js`, `auctions.js`; check the parameters and choose the status (auctions-read) |
| Storage modules | `api/src/storage/` | the only code that queries Firestore (`DATA-1`): `listCategories()`, `listActiveAuctions({ categoryId, cursor })`; return plain objects, with dates in ISO 8601 (auctions-read) |
| Firestore module | `api/src/firestore.js` | the only module that initializes the Admin SDK (`DATA-4`); exports `db`, for the storage modules, and `target`, for the startup log (firestore-setup) |
| Security rules | `firestore.rules` | deny every read and write from a client; the Admin SDK bypasses them (firestore-setup) |
| Indexes | `firestore.indexes.json` | composite index `categoryId`, `endsAt` of `auctions` (firestore-setup) |
| Firebase configuration | `firebase.json`, `.firebaserc` | database location, emulator port, default project of the deploy (firestore-setup) |
| Request logger | `api/src/middleware/request-logger.js` | one line per finished request: method, path without the query, status, duration (api-foundation) |
| Error handling | `api/src/middleware/errors.js` | `notFound` (404) and `handleError`: fixed Romanian messages, never a library's message; 500 details only in the server log (api-foundation) |
| Web entry point | `web/src/main.js` | creates the Vue app with Pinia, the router and Vuetify (web-foundation) |
| Vuetify instance | `web/src/plugins/vuetify.js` | light theme, SVG icons, Romanian component texts; also used by the tests (web-foundation) |
| Layout | `web/src/App.vue` | app name and navigation links: in the bar from 840 px, in a drawer below that (web-foundation) |
| Router | `web/src/router/index.js` | Acasă, Licitații, three placeholder pages and the "not found" page; passes the category from the address to the page as a prop (web-foundation, auctions-read) |
| Pages | `web/src/views/` | `HomeView` (state of the API), `ComingSoonView` (shared placeholder, title from the route), `NotFoundView` (web-foundation); `AuctionsView` (filters, cards, next page) (auctions-read) |
| Auction card | `web/src/components/AuctionCard.vue` | one auction of the list; the whole card is a link to `/auctions/:id` (auctions-read) |
| Formatting | `web/src/utils/format.js` | prices from bani to RON and dates in the browser's time zone, both in Romanian format (auctions-read) |
| API module | `web/src/services/api.js` | the only place that calls `fetch`; every failure becomes an `Error` with a Romanian message (web-foundation) |
| Dev proxy | `web/vite.config.js` | in development, forwards `/api` to `API_PROXY_TARGET` (default `http://localhost:3000`) (web-foundation) |

## Data model

Cloud Firestore, modelled for the queries of the app (`DATA-3`). A field is a `string` unless a type is given; `endsAt`, `createdAt` and `updatedAt` are `Timestamp`; prices and amounts are integers in bani (`DATA-8`).

| Collection | Fields | Queries it serves |
| --- | --- | --- |
| `categories/{id}` | `name` | all; the API orders them by `name` (D25) |
| `users/{uid}`, where `uid` is the Firebase Authentication ID | `displayName`, `createdAt` | one, by ID |
| `auctions/{id}` | `title`, `description`, `imageUrl` (optional), `categoryId`, `categoryName`, `sellerId`, `sellerName`, `startPrice`, `currentPrice`, `bidCount` (integer), `endsAt`, `createdAt`, `updatedAt` | one, by ID; not ended, ordered by `endsAt`; the same in one category (composite index `categoryId`, `endsAt`) |
| `auctions/{id}/bids/{id}` | `bidderId`, `bidderName`, `amount`, `createdAt` | bids of an auction, newest first |

Fields that are copied or calculated, and what keeps them up to date:

| Field | Source | Kept up to date by |
| --- | --- | --- |
| `auctions.categoryName` | `categories.name` | written with the auction; the API operation that renames a category also updates its auctions (api-writes) |
| `auctions.sellerName`, `bids.bidderName` | `users.displayName` | written once, with the auction or the bid; no planned task changes `displayName`, and one that does must update the copies |
| `auctions.currentPrice`, `auctions.bidCount` | `bids` | the transaction that places a bid (`DATA-5`, api-writes); at creation, `startPrice` and 0 |

Rules of the model:

- An auction starts when it is created and has ended when `endsAt` has passed; no status is stored.
- A bid must be higher than `currentPrice`.
- Amounts are in bani: 1 RON = 100.
- Document IDs that appear in requests contain only letters, digits and hyphens, at most 128 (Firestore's automatic IDs do); the API answers 400 to any other (D26).

## Main flow

A page calls a function of the API module, which requests `/api/…` on the web app's own address; in development, Vite forwards it to the API. The module returns the JSON body or throws an error with the API's message, or a general one when there is no connection or the response is not JSON. The page shows the loading, success or error state.

A request to the API passes, in order: the request logger, helmet, the JSON parser, the routes, `notFound` and `handleError`. The logger writes its line when the response finishes.

A route checks its parameters, then calls a storage module, which queries Firestore and returns plain objects; a failed query reaches `handleError` and gives a 500.

On `/auctions`, the category is in the address: a click on a filter changes the address, the router gives the page the new category, and the page loads its first 12 auctions. "Încarcă mai multe" sends `nextCursor` back as `cursor` and adds the next page below. An answer that is not for the last request is ignored.

## Decisions

| ID | Decision | Reason | Task |
| --- | --- | --- | --- |
| D1 | One repository with two npm packages: `api/` and `web/` | the assignment asks for one project with a separate frontend and API; separate packages keep their dependencies and tools apart | before the first task |
| D2 | API: Node.js 22 or newer, Express 5, CommonJS modules | the stack of the course; Express 5 sends rejected promises from async routes to the error handler | before the first task |
| D3 | Web app: Vue 3 from create-vue, with Vue Router and Pinia | required by the assignment | before the first task |
| D4 | Data in Cloud Firestore (Firebase project `licitatii-live`, Spark plan, region `eur3`), reached from the API through the Admin SDK | required by the assignment; the Spark plan needs no card | before the first task |
| D5 | Every write goes through the API; the browser never writes to Firestore | required by the assignment (`SEC-11`) | before the first task |
| D6 | Authentication with Firebase Authentication (e-mail and password); the API verifies ID tokens with the Admin SDK | no passwords in our code (`SEC-1`); the same sign-in allows direct reads under security rules if a task needs them; alternatives: JWT with bcrypt in the API, sessions | before the first task |
| D7 | Tests: `node:test` for the API, Vitest for the web app; Firestore tests on the emulator | required by the workflow (`TEST-1`, `TEST-5`) | before the first task |
| D8 | The app is built by a factory, separate from the entry point that listens | tests start the app on port 0 without a process (`API-7`) | api-foundation |
| D9 | Own request-logging middleware on `res.on("finish")` instead of morgan or pino-http | about 10 lines, no dependency, easy to explain; the query string is dropped so tokens never reach the log (`SEC-10`) | api-foundation |
| D10 | helmet on every response from the first task | `SEC-7`; the one new runtime dependency of api-foundation | api-foundation |
| D11 | `node --watch --env-file-if-exists=.env` for development instead of nodemon | built into Node.js, runs without `.env`; it does not reload `.env` | api-foundation |
| D12 | ESLint 10 flat config with `@eslint/js` and `globals`; Node.js 22.13 or newer | current ESLint, the format create-vue also uses; ESLint 10 needs Node `^22.13` | api-foundation |
| D13 | Vuetify 4 as the UI library, with its built-in SVG icons | MIT; responsive bar, drawer, forms with error messages and Romanian texts included; alternatives: Bootstrap 5 and Tailwind 4 with daisyUI (more of our own code), PrimeVue 5 (no longer MIT) | web-foundation |
| D14 | The browser requests `/api` on the web app's address; Vite forwards it in development | same origin, so the API needs no CORS (`SEC-8`); the address of the API stays out of the browser code | web-foundation |
| D15 | One API module turns every failure into an `Error` with a Romanian message | pages show `error.message` and do not handle HTTP details (`WEB-4`) | web-foundation |
| D16 | Pinia is installed, but there is no store yet | nothing is shared between components (`WEB-3`) | web-foundation |
| D17 | The API uses the Firestore emulator unless a key path is set; if the emulator address is set too, the emulator wins | development needs no key, and tests never reach real data; the emulator does not report missing indexes, so those are checked on the real project | firestore-setup |
| D18 | The key file is read at startup and passed to `cert()` | a missing or invalid key stops the API at once, not at the first query; when the file is not JSON, the error names only its path (`SEC-10`) | firestore-setup |
| D19 | Rules and indexes are in the repository and deployed with one command; the rules deny everything | `DATA-9`, `SEC-12`; the browser does not read directly from Firestore yet, and a task that needs it opens only those reads | firestore-setup |
| D20 | "Ended" is calculated from `endsAt`, not stored as a status | always correct, without a scheduled job | firestore-setup |
| D21 | Bids are a subcollection of the auction, not an array in it | the auction stays small, and bids can be ordered and paginated (`DATA-3`) | firestore-setup |
| D22 | `firebase-tools` 15 and `@firebase/rules-unit-testing` 5, not the newest major versions | `firebase-tools` 16 needs Java 25 for the emulators; `rules-unit-testing` 6 needs Node.js 24.12 or newer | firestore-setup |
| D23 | The list comes in pages with a Firestore cursor: the ID of the last auction shown, given to `startAfter` as a snapshot | reads only what is shown (`DATA-9`), and auctions that end at the same moment are neither repeated nor skipped; alternatives: `offset` (bills the skipped documents), only the first 50 | auctions-read |
| D24 | The category filter is kept only in the address and reaches the page as a prop | survives a refresh and can be shared; no store needed (`WEB-3`) | auctions-read |
| D25 | Categories are sorted in the API, with `localeCompare` in Romanian, not by Firestore | Firestore compares bytes and would put "Îmbrăcăminte" after "Mobilă" | auctions-read |
| D26 | IDs in requests are checked against an allow-list before any read | a "/" would lead to another collection, and Firestore rejects IDs like `__x__` (`SEC-9`) | auctions-read |
| D27 | Reading categories and the auction list needs no sign-in | anyone can browse; the list leaves out the description and the seller (`API-9`) | auctions-read |
