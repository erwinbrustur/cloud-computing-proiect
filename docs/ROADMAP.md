# Roadmap

Each item is one increment, developed as a task (see `AGENTS.md`). Status: planned or done. The Stage column is the stage of the assignment that the item covers; task-scoping may split an item that exceeds the increment budget.

| # | Slug | Increment | Stage | Status | Pull request |
| --- | --- | --- | --- | --- | --- |
| 1 | api-foundation | Express app built separately from the server, configuration from environment variables, request logging, `GET /api/health`, JSON responses for unknown routes and errors, lint and test setup | 1 | done | [#1](https://github.com/erwinbrustur/cloud-computing-proiect/pull/1) |
| 2 | web-foundation | Vue 3 app from create-vue (Vue Router, Pinia, Vitest, ESLint), UI library, app layout with navigation, placeholder pages, dev proxy to the API | 2 | done | [#2](https://github.com/erwinbrustur/cloud-computing-proiect/pull/2) |
| 3 | firestore-setup | Admin SDK module, data model documented, security rules (deny by default) and indexes in the repository, Firestore emulator for development and tests | 3 | done | [#3](https://github.com/erwinbrustur/cloud-computing-proiect/pull/3) |
| 4 | auctions-read | GET routes for categories and auctions (list, detail with bids), responsive list and detail pages | 4 | planned | |
| 5 | seed-data | Seed script with realistic fake users, categories, auctions and bids (Faker), for the emulator and the development project | 5 | planned | |
| 6 | authentication | Sign-up and sign-in with Firebase Authentication in the web app, `authenticate` middleware in the API, route guards | 6 | planned | |
| 7 | api-writes | Create, update and delete auctions and categories, place bids in a transaction, authorization rules | 7 | planned | |
| 8 | web-crud | Forms and Pinia stores for creating, editing and deleting auctions and for placing bids | 8 | planned | |
| 9 | validation-messages | Field messages from the API shown next to the inputs, client-side checks, error states on every page | 9 | planned | |
| 10 | finishing | Optional bonus items, each its own task: real-time listeners, multi-criteria sorting, infinite scroll, deployment | 10 | planned | |

## Follow-ups

Items found while working on other tasks, not yet scheduled.

| Slug | Description | Found in |
| --- | --- | --- |
| None | | |
