# Architecture

## Overview

A single-page web app for live auctions. The Vue 3 app in `web/` calls the REST API in `api/` (Node.js 22 or newer, Express 5, CommonJS) over HTTP with JSON; the API reads and writes Cloud Firestore through the Firebase Admin SDK. Users sign in with Firebase Authentication, and the web app sends their ID token with every request that needs it. The components appear with the increments in `docs/ROADMAP.md`.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| API app factory | `api/src/app.js` | `createApp({ log })` builds the Express app without listening: request logger, helmet, `express.json()`, routes, then the 404 and error handlers (api-foundation) |
| API entry point | `api/src/server.js` | reads the configuration, exits with code 1 if it is invalid, listens on `PORT` (api-foundation) |
| Configuration | `api/src/config.js` | `readConfig(env)`: pure function, validates `PORT` (default 3000) (api-foundation) |
| Request logger | `api/src/middleware/request-logger.js` | one line per finished request: method, path without the query, status, duration (api-foundation) |
| Error handling | `api/src/middleware/errors.js` | `notFound` (404) and `handleError`: fixed Romanian messages, never a library's message; 500 details only in the server log (api-foundation) |
| Web entry point | `web/src/main.js` | creates the Vue app with Pinia, the router and Vuetify (web-foundation) |
| Vuetify instance | `web/src/plugins/vuetify.js` | light theme, SVG icons, Romanian component texts; also used by the tests (web-foundation) |
| Layout | `web/src/App.vue` | app name and navigation links: in the bar from 840 px, in a drawer below that (web-foundation) |
| Router | `web/src/router/index.js` | Acasă, three placeholder pages and the "not found" page (web-foundation) |
| Pages | `web/src/views/` | `HomeView` (state of the API), `ComingSoonView` (shared placeholder, title from the route), `NotFoundView` (web-foundation) |
| API module | `web/src/services/api.js` | the only place that calls `fetch`; every failure becomes an `Error` with a Romanian message (web-foundation) |
| Dev proxy | `web/vite.config.js` | in development, forwards `/api` to `API_PROXY_TARGET` (default `http://localhost:3000`) (web-foundation) |

## Data model

| Entity | Fields | Stored in |
| --- | --- | --- |
| None yet | | |

## Main flow

A page calls a function of the API module, which requests `/api/…` on the web app's own address; in development, Vite forwards it to the API. The module returns the JSON body or throws an error with the API's message, or a general one when there is no connection or the response is not JSON. The page shows the loading, success or error state.

A request to the API passes, in order: the request logger, helmet, the JSON parser, the routes, `notFound` and `handleError`. The logger writes its line when the response finishes. Data flows are described by the Firestore increments.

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
