# Architecture

## Overview

A single-page web app for live auctions. The Vue 3 app in `web/` calls the REST API in `api/` (Node.js 22 or newer, Express 5, CommonJS) over HTTP with JSON; the API reads and writes Cloud Firestore through the Firebase Admin SDK. Users sign in with Firebase Authentication, and the web app sends their ID token with every request that needs it. No code exists yet; the components appear with the increments in `docs/ROADMAP.md`.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| None yet | | |

## Data model

| Entity | Fields | Stored in |
| --- | --- | --- |
| None yet | | |

## Main flow

To be described by the first increments.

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
