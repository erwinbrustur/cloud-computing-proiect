---
task: auctions-read
artifact: dev-log
plan_version: 1
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: auctions-read

One entry per increment, in commit order. The plan gives one commit to steps 1–2 and one to steps 4–5, so each pair is one increment.

## Increment 1: plan steps "1. Storage modules" and "2. Routes"

- Commit: `ae9c1a5` feat(api): add public routes for categories and active auctions
- Changes:
  - `api/src/storage/categories.js`: `listCategories()`
  - `api/src/storage/auctions.js`: `listActiveAuctions({ categoryId, cursor })`
  - `api/src/routes/categories.js`, `api/src/routes/auctions.js`: the two GET routes; the second checks its parameters
  - `api/src/app.js`: mounts the two routers
  - `api/requests.http`: four manual requests
  - `api/test/auctions.test.js`: tests
- Decisions: the 400 message for the category is a constant too, next to `INVALID_CURSOR`
- Tests: T1 (categories, Romanian order), T2 (active only, order, whole response object), T3 (category filter, unknown category), T4 (13 auctions in two pages, equal `endsAt` across the border), T5 (repeated `categoryId`, unknown cursor, cursor with "/")
- Review focus: `isId()` runs before any read (`SEC-9`); `startAfter(last)` and the extra document that decides `nextCursor`; `toListItem()` leaves out `description`, `sellerId`, `sellerName` (`API-9`)
- Deviation from the plan: none

## Increment 2: plan step "3. API module and formatting"

- Commit: `4a45e3a` feat(web): add auction requests and price and date formatting
- Changes:
  - `web/src/services/api.js`: `getCategories()`, `getAuctions({ categoryId, cursor })`
  - `web/src/utils/format.js`: `formatPrice()`, `formatDate()`
  - `web/src/services/__tests__/api.spec.js`, `web/src/utils/__tests__/format.spec.js`: tests
- Decisions: without parameters the request is `/api/auctions?`, as in the plan; the empty query is harmless and saves a condition
- Tests: T6 (parameters sent, empty ones left out), T7 (price; date in the local time zone)
- Review focus: `bani / 100` is used only for display (`DATA-8`)
- Deviation from the plan: none

## Increment 3: plan steps "4. Card" and "5. Page and routes"

- Commit: `385f61e` feat(web): add the page with active auctions
- Changes:
  - `web/src/components/AuctionCard.vue`: one auction, the whole card is a link
  - `web/src/views/AuctionsView.vue`: filters, cards, states, "Încarcă mai multe"
  - `web/src/router/index.js`: `/auctions` is the real page (resolves TD-web-foundation-1); `/auctions/:id` is a placeholder
  - `web/src/__tests__/App.spec.js`, `web/src/views/__tests__/AuctionsView.spec.js`: tests
- Decisions:
  - the price uses `text-title-large`; Vuetify 4 no longer has `text-h6`
  - critique S2: no extra class for long words. In the CSS of Vuetify, `word-wrap: break-word` comes after `overflow-wrap: normal` in the same rule and is the same property, so long words should break; read in the CSS, not seen in a browser
  - critique S3: kept as planned. When only the categories fail, the next `loadAuctions()` clears their message, and the filters stay missing until a refresh
- Tests: T8 (loading, then the card), T9 (category from the address, click on a filter), T10 (next page), T11 (empty and error, as two tests), T12 (late answer ignored), T13 (`/auctions/a1` replaces `/auctions` in the placeholder test; the mocked API gets empty lists)
- Review focus: `lastRequest` in `AuctionsView.vue`: an old answer changes neither the list, nor the message, nor `loading`; the order of the `v-if` chain of alerts
- Deviation from the plan: none

## Commands

| Command | Result |
| --- | --- |
| test: `npm --prefix api test` | 20 passed, 0 failed |
| test: `npm --prefix web run test:unit -- --run` | 21 passed, 0 failed |
| lint: `npm --prefix api run lint`, `npm --prefix web run lint` | no problems; `--fix` changed no file |
| build: `npm --prefix web run build` | built |

Size: 246 added lines of production code in 10 files; no new dependency.

## Notes for testing

- Not done here: the browser checks and the index check on the real project listed in the plan. The page has run only in jsdom, with a fake API.
- Stop the development emulator before `npm --prefix api test` (KI-firestore-setup-2).
- The emulator starts empty: add categories and auctions first (fields in `docs/ARCHITECTURE.md`). `endsAt` must be a timestamp, not a string, and document IDs may contain only letters, digits and hyphens; otherwise the category filter or "Încarcă mai multe" gets a 400.
- Include a title with one very long word, to confirm the decision on S2.
