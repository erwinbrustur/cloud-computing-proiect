---
task: auctions-read
artifact: pr
branch: auctions-read
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: https://github.com/erwinbrustur/cloud-computing-proiect/pull/4          # the pull request's address, once created
---

# feat(auctions): add the list of active auctions with category filter

## Summary

Anyone can open `/auctions`, without signing in, and see the active auctions stored in Firestore, the ones ending soonest first, filter them by category and load more pages. The API gets its first two routes that read from Firestore, both public and read only. No new dependency and no new index.

## Changes

API:

- `api/src/routes/categories.js`, `api/src/storage/categories.js`: `GET /api/categories` returns all categories in Romanian alphabetical order
- `api/src/routes/auctions.js`, `api/src/storage/auctions.js`: `GET /api/auctions?categoryId=…&cursor=…` returns `{ auctions, nextCursor }`, 12 auctions per page, without the description and the seller. The cursor is the ID of the last auction shown, so auctions that end at the same moment are neither repeated nor missed
- An invalid `categoryId` or `cursor` gets 400 with a Romanian message; both are checked against an allow-list before any read. An unknown category gives an empty list
- `api/src/app.js`, `api/requests.http`: the two routers and four manual requests

Web app:

- `web/src/views/AuctionsView.vue`, `web/src/components/AuctionCard.vue`: the page with category filters, a card per auction, "Încarcă mai multe", and the loading, empty and error states
- `web/src/router/index.js`: `/auctions` shows the real page, with the category kept in the address (`/auctions?category=…`); `/auctions/:id` is a placeholder
- `web/src/services/api.js`, `web/src/utils/format.js`: the two requests, and prices (`1.234,50 RON`) and dates in Romanian format

Tests: `api/test/auctions.test.js`, `AuctionsView.spec.js` and `format.spec.js` are new; `api.spec.js` and `App.spec.js` are extended.

## How to test

Needs Java 21 for the Firestore emulator. Port 8080 must be free, so stop the development emulator before the API tests.

```bash
npm --prefix api ci
npm --prefix web ci
npm --prefix api test
npm --prefix web run test:unit -- --run
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

Expected: 20 API tests and 21 web tests pass.

Manual checks (done with Node.js 26.15.1 on Windows 11, in headless Chrome): start `npm --prefix api run emulator`, `npm --prefix api run dev` and `npm --prefix web run dev`, then open http://localhost:5173/auctions. The emulator starts empty: add documents to `categories` and `auctions` in its UI (http://127.0.0.1:4000), with the fields in `docs/ARCHITECTURE.md`, `endsAt` as a timestamp, and IDs made only of letters, digits and hyphens.

- the active auctions are shown by end date, without the ended ones; an auction without an image shows "Fără imagine"
- a click on a category changes the address and the list; a refresh and the back button keep them in agreement
- with more than 12 auctions, "Încarcă mai multe" adds the others below and disappears on the last page
- an empty database or category shows "Nu există licitații active."; a stopped API shows "Serverul nu răspunde. Încearcă din nou mai târziu."
- at 360 px nothing scrolls horizontally, not even with a title of one very long word
- a click on a card opens `/auctions/<id>`, which shows "În curând"
- the requests in `api/requests.http` give the statuses written there
- on `licitatii-live`, `GET /api/auctions?categoryId=x` gives 200 and an empty list, so the index exists

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- TD-auctions-read-1: `/auctions/:id` shows "În curând" instead of the page of one auction; removed by auction-detail
- Resolved: TD-web-foundation-1, `/auctions` shows the list of auctions

Known issues, both of low severity:

- when only the request for categories fails, the next load of auctions clears its message, and the filters stay missing until a refresh
- if the last auction shown is deleted before "Încarcă mai multe" is pressed, every new try gets a 400 until a refresh; not possible until auctions can be deleted

## Follow-ups

- auction-detail: `GET /api/auctions/:id` with its bids, newest first, and the detail page, also for ended auctions; to be done before seed-data

🤖 Generated with [Claude Code](https://claude.com/claude-code)
