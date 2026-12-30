# Roadmap

Each item is one increment, developed as a task (see `AGENTS.md`). Status: planned or done. The Stage column is the stage of the assignment that the item covers; task-scoping may split an item that exceeds the increment budget.

| # | Slug | Increment | Stage | Status | Pull request |
| --- | --- | --- | --- | --- | --- |
| 1 | api-foundation | Express app built separately from the server, configuration from environment variables, request logging, `GET /api/health`, JSON responses for unknown routes and errors, lint and test setup | 1 | done | [#1](https://github.com/erwinbrustur/cloud-computing-proiect/pull/1) |
| 2 | web-foundation | Vue 3 app from create-vue (Vue Router, Pinia, Vitest, ESLint), UI library, app layout with navigation, placeholder pages, dev proxy to the API | 2 | done | [#2](https://github.com/erwinbrustur/cloud-computing-proiect/pull/2) |
| 3 | firestore-setup | Admin SDK module, data model documented, security rules (deny by default) and indexes in the repository, Firestore emulator for development and tests | 3 | done | [#3](https://github.com/erwinbrustur/cloud-computing-proiect/pull/3) |
| 4 | auctions-read | `GET /api/categories` and `GET /api/auctions` (active, by category, in pages), responsive list page with category filter | 4 | done | [#4](https://github.com/erwinbrustur/cloud-computing-proiect/pull/4) |
| 5 | auction-detail | `GET /api/auctions/:id` with its bids, newest first, and the responsive detail page, also for ended auctions; split from auctions-read, removes TD-auctions-read-1 | 4 | planned | |
| 6 | seed-data | Seed script with realistic fake users, categories, auctions and bids (Faker), for the emulator and the development project | 5 | planned | |
| 7 | authentication | Sign-up and sign-in with Firebase Authentication in the web app, `authenticate` middleware in the API, route guards | 6 | planned | |
| 8 | api-writes | Create, update and delete auctions and categories, place bids in a transaction, authorization rules | 7 | planned | |
| 9 | web-crud | Forms and Pinia stores for creating, editing and deleting auctions and for placing bids | 8 | planned | |
| 10 | validation-messages | Field messages from the API shown next to the inputs, client-side checks, error states on every page | 9 | planned | |
| 11 | finishing | Optional bonus items, each its own task: real-time listeners, multi-criteria sorting, infinite scroll, deployment | 10 | planned | |

## Follow-ups

Items found while working on other tasks, not yet scheduled.

| Slug | Description | Found in |
| --- | --- | --- |
| None | | |
