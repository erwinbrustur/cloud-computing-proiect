---
task: auctions-read
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: auctions-read
roadmap_item: auctions-read
---

# Scope: Browse auctions

## Goal

Anyone can open `/auctions`, see the active auctions stored in Firestore, the ones ending soonest first, and filter them by category.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | `GET /api/categories` returns all categories, ordered by name | Given stored categories, when a client without a token requests them, then it gets 200 and each `id` and `name`, in order. |
| R2 | `GET /api/auctions` returns the active auctions, ending soonest first | Given active and ended auctions, when a client without a token requests the list, then it gets 200 with only the active ones, ordered by `endsAt`, with dates in ISO 8601 (`API-8`). |
| R3 | `GET /api/auctions?categoryId=…` returns only the active auctions of that category | Given auctions in two categories, when one is requested, then only its auctions are returned; an unknown category returns an empty list. |
| R4 | The list comes in pages of 12, with a `nextCursor` that is `null` on the last page | Given 13 active auctions, when the client requests the first page and then the one at `nextCursor`, then it gets 12 and 1, with none repeated or missing. |
| R5 | An invalid `categoryId` or `cursor` is rejected | Given a repeated parameter or a cursor that matches no auction, when the list is requested, then the answer is 400 in the standard error format, in Romanian. |
| R6 | `/auctions` shows a card per auction: image (or a placeholder), title, category, current price, number of bids, end date | Given an auction of 123450 bani, when the page opens, then its card shows `1.234,50 RON` and the end date in Romanian format. |
| R7 | A category filter on the page is kept in the address (`/auctions?category=…`) | Given a chosen category, when the page is refreshed or its link is opened, then the same category is selected and only its auctions are shown. |
| R8 | "Încarcă mai multe" adds the next page below the current one | Given more than 12 auctions, when the user presses it, then the next ones are added; on the last page the button is not shown. |
| R9 | The page has loading, empty and error states (`WEB-6`) and works from 360 px (`WEB-8`) | Given no auctions, or a stopped API, when the page opens, then it shows a Romanian message for that case; at 360 px nothing scrolls horizontally. |

## Out of scope

- The detail page, `GET /api/auctions/:id` and bids (auction-detail).
- A list of ended auctions; search, other sort orders, infinite scroll (finishing).
- Seed data (seed-data); any write, sign-in, direct reads from the browser.
- Live updates: prices and ended auctions change on the page only when it loads again.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| List now, detail in the next task | fits the budget; visible result | stage 4 takes two tasks | chosen |
| List and detail together | the roadmap item as written | about 390 lines in 11 files | rejected |
| Pages with a Firestore cursor | reads only what is shown (`DATA-9`) | no jump to page N | chosen |
| Pages with `offset` | simple page numbers | every skipped document is billed | rejected |
| First 50, no pages | least code | later auctions cannot be reached | rejected |
| Filter in the address | survives refresh, can be shared | the page follows the route | chosen |
| Filter only in the component | slightly less code | lost on refresh | rejected |

Sources:

- https://firebase.google.com/docs/firestore/query-data/query-cursors
- https://firebase.google.com/docs/firestore/pricing
- https://router.vuejs.org/guide/advanced/data-fetching
- https://router.vuejs.org/guide/advanced/composition-api

## Constraints and assumptions

- Both reads are public (`SEC-5` allows this only when the scope says so: it does here).
- The data model and the index `categoryId`, `endsAt` exist; no new index and no new dependency are expected (Express 5, firebase-admin 14, Vuetify 4, already installed).
- Two auctions can end at the same moment, so the cursor must identify the auction, not only its `endsAt` (R4).
- The development database is empty until seed-data: automated tests write their own auctions to the emulator, and task-testing adds temporary ones for the manual checks.

## Impact

- Code areas touched: `api/src/` (storage modules and routes for categories and auctions, `app.js`), `api/requests.http`; `web/src/` (API module, router, list page, auction card, formatting of prices and dates).
- Blast radius: low; only new read routes, and one placeholder page replaced. The API app now needs Firestore, so its tests load it on the emulator.
- Increment budget: fits, at the file limit; estimated 250 lines in 10 files, no new runtime dependency.

## Split and placeholders

This task covers the list; auction-detail covers the detail page and the bids. Until then a card links to `/auctions/:id`, which shows "În curând" (`TODO(TD-auctions-read-1)`). TD-web-foundation-1 is resolved here.

## Follow-ups

- auction-detail: `GET /api/auctions/:id` with its bids, newest first, and the detail page, also for ended auctions; to be done before seed-data.

## Open questions

- None
