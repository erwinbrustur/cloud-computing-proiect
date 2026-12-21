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

## Data model

| Entity | Fields | Stored in |
| --- | --- | --- |
| None yet | | |

## Main flow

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
