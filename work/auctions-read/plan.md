---
task: auctions-read
artifact: plan
version: 1               # +1 for every revision
scope_version: 1
answers_critique_round: 0   # the critique round this version answers; 0 for the first version
---

# Plan: Browse auctions

## Summary

Two storage modules and two routers add `GET /api/categories` and `GET /api/auctions` (active only, by `endsAt`, 12 per page, cursor = ID of the last auction shown). `/auctions` becomes a real page: category links on top, a grid of cards, "Încarcă mai multe". The category lives only in the address; the router passes it to the page as a prop. Both reads are public (`SEC-5`, allowed by the scope).

## Context

- `api/src/firestore.js` exports `db`; the index `categoryId`, `endsAt` exists. `handleError` already turns a failed query into a 500 without details.
- `api/test/app.test.js` loads `createApp`, so it now also loads Firestore; it makes no query and `npm test` sets the emulator, so it stays unchanged.
- `web/src/services/api.js`: `request(path)` already gives Romanian errors (`WEB-4`).
- `App.spec.js` expects "În curând" at `/auctions`: changes with the requirement (`TEST-7`).
- Checked in the installed packages, on a temporary emulator or with a one-line command:

| Fact | Effect |
| --- | --- |
| `startAfter(snapshot)` orders by `endsAt`, then by document ID | two auctions that end together are neither repeated nor skipped |
| `startAfter` on an auction that has ended meanwhile returns the active ones | no special case |
| `doc("a/b")` and `doc("__x__")` throw; `doc("a/bids/b")` reads a bid | IDs are checked before use (`SEC-9`) |
| Firestore orders names by bytes, so "Îmbrăcăminte" would come after "Mobilă" | categories are sorted with `localeCompare(…, "ro")` |
| `Intl.NumberFormat("ro-RO")` gives `1.234,50 RON` with a non-breaking space (`\u00a0`) | tests write `\u00a0` |
| `<v-chip :to exact>` is an `<a>`, with `aria-current="page"` only when path and query match | the filter is a list of links, without a click handler |
| `<v-img>` without `src` renders only its box and default slot | no separate placeholder component |

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/src/storage/categories.js` | create | `listCategories()` |
| 2 | `api/src/storage/auctions.js` | create | `listActiveAuctions({ categoryId, cursor })` |
| 3 | `api/src/routes/categories.js` | create | `GET /` |
| 4 | `api/src/routes/auctions.js` | create | `GET /`, checks the parameters |
| 5 | `api/src/app.js` | modify | mounts the two routers |
| 6 | `web/src/services/api.js` | modify | `getCategories()`, `getAuctions()` |
| 7 | `web/src/utils/format.js` | create | `formatPrice()`, `formatDate()` |
| 8 | `web/src/components/AuctionCard.vue` | create | one auction |
| 9 | `web/src/views/AuctionsView.vue` | create | the page |
| 10 | `web/src/router/index.js` | modify | `/auctions` real, `/auctions/:id` placeholder |
| 11 | `api/requests.http` | modify | manual requests (`TEST-8`) |
| 12 | `api/test/auctions.test.js`; in `web/src/`: `utils/__tests__/format.spec.js`, `views/__tests__/AuctionsView.spec.js` | create | T1–T5, T7–T12 |
| 13 | `web/src/services/__tests__/api.spec.js`, `web/src/__tests__/App.spec.js` | modify | T6, T13 |

## Steps

### Step 1. Storage modules (`DATA-1`, `DATA-2`)

`categories.js`: read the whole collection, map to `{ id, name }`, sort with `a.name.localeCompare(b.name, "ro")` (comment: why not `orderBy`).

`auctions.js`, with `const PAGE_SIZE = 12`:

```javascript
// One page of auctions that have not ended, or null when no auction has the ID `cursor`.
async function listActiveAuctions({ categoryId, cursor }) {
  let query = auctions.where("endsAt", ">", new Date()).orderBy("endsAt");
  if (categoryId) query = query.where("categoryId", "==", categoryId);
  if (cursor) {
    const last = await auctions.doc(cursor).get();
    if (!last.exists) return null;
    // The snapshot, not only endsAt: two auctions can end at the same moment.
    query = query.startAfter(last);
  }
  // One more than a page: it shows whether there is a next page.
  const { docs } = await query.limit(PAGE_SIZE + 1).get();
  const page = docs.slice(0, PAGE_SIZE);
  const nextCursor = docs.length > PAGE_SIZE ? page.at(-1).id : null;
  return { auctions: page.map(toListItem), nextCursor };
}
```

`auctions` is `db.collection("auctions")`. `toListItem(snapshot)` names each field of the response (see Interfaces), with `imageUrl ?? null` and `endsAt.toDate().toISOString()` (`API-8`); `description` and `sellerId` are left out because the list does not need them (`API-9`).

### Step 2. Routes

Each file exports an `express.Router()`. `routes/categories.js` answers with `listCategories()`. `routes/auctions.js`:

```javascript
// Allow-list (SEC-9): a "/" would lead to another collection, and Firestore rejects IDs like "__x__".
// A repeated parameter is an array, not a string.
function isId(value) {
  return typeof value === "string" && /^[A-Za-z0-9-]{1,128}$/.test(value);
}

router.get("/", async (req, res) => {
  const { categoryId, cursor } = req.query;
  if (categoryId !== undefined && !isId(categoryId)) {
    return res.status(400).json({ error: "Categoria nu este validă" });
  }
  if (cursor !== undefined && !isId(cursor)) {
    return res.status(400).json({ error: INVALID_CURSOR });
  }
  const page = await listActiveAuctions({ categoryId, cursor });
  if (!page) return res.status(400).json({ error: INVALID_CURSOR });
  res.json(page);
});
```

`INVALID_CURSOR` is "Pagina cerută nu există". In `app.js`, after the health route: `app.use("/api/categories", categoriesRouter)` and `app.use("/api/auctions", auctionsRouter)`.

`requests.http`: categories, auctions, auctions of a category, and an invalid cursor (400), each with its expected response.

Write T1–T5. Commit `feat(api): add public routes for categories and active auctions`.

### Step 3. API module and formatting

- `getCategories()` requests `/categories`. `getAuctions({ categoryId, cursor })` builds the query with `URLSearchParams`, adding only the parameters that are not empty, and requests `/auctions?…`.
- `format.js`: two `Intl` formatters created once. `formatPrice(bani)` formats `bani / 100` with `ro-RO`, currency `RON`. `formatDate(iso)` formats `new Date(iso)` with `dateStyle: 'long'`, `timeStyle: 'short'`, in the browser's time zone.

Write T6, T7. Commit `feat(web): add auction requests and price and date formatting`.

### Step 4. Card

`AuctionCard.vue`, required Object prop `auction`; the whole card is a link:

- `<v-card :to="`/auctions/${auction.id}`" class="h-100">`
- `<v-img :src="auction.imageUrl ?? undefined" height="200" cover color="grey-lighten-3" alt="">`, with "Fără imagine" in its default slot when `imageUrl` is `null`. A broken image leaves the grey box. `alt` is empty because the title follows.
- `<v-card-title class="text-wrap">` (the default cuts long titles), `<v-card-subtitle>` with `categoryName`, then `<v-card-text>` with the price, "Oferte: 3" (no plural forms needed) and "Se încheie: 15 ianuarie 2027 la 18:30".

### Step 5. Page and routes

Router:

```javascript
{
  path: '/auctions',
  name: 'auctions',
  component: AuctionsView,
  // A missing or repeated ?category= means all categories.
  props: ({ query }) => ({ categoryId: typeof query.category === 'string' ? query.category : '' }),
},
```

`/auctions/:id` (name `auction-detail`) shows `ComingSoonView` with title "Licitație", under `TODO(TD-auctions-read-1)`; `/auctions/new` keeps priority, because Vue Router ranks fixed paths higher. Remove the comment of TD-web-foundation-1.

`AuctionsView.vue`: prop `categoryId` (String, default `''`); refs `categories`, `auctions`, `nextCursor`, `loading`, `errorMessage`. A prop and not `useRoute()`: a watcher on the route would also run when the user leaves the page.

```javascript
let lastRequest = 0

async function loadAuctions(cursor) {
  const request = ++lastRequest
  loading.value = true
  errorMessage.value = ''
  try {
    const page = await getAuctions({ categoryId: props.categoryId, cursor })
    if (request !== lastRequest) return // the category changed while this answer was on its way
    auctions.value.push(...page.auctions)
    nextCursor.value = page.nextCursor
  } catch (error) {
    if (request !== lastRequest) return
    errorMessage.value = error.message
  }
  loading.value = false
}

watch(() => props.categoryId, () => {
  auctions.value = []
  nextCursor.value = null
  loadAuctions()
}, { immediate: true })
```

`onMounted` loads the categories; a failure sets the same `errorMessage`, so a stopped API gives one alert, not two.

Template, inside `<v-container>`:

| Part | Shown when |
| --- | --- |
| `<h1>Licitații</h1>` | always |
| `<nav aria-label="Categorii">` (`d-flex flex-wrap ga-2`) with a `<v-chip size="large" color="primary" exact>` per filter: `to` is `{ path: '/auctions', query: id ? { category: id } : {} }`, `variant` is `flat` for the current one and `tonal` for the others. Filters are computed: `{ id: '', name: 'Toate' }`, then the categories | always |
| `<v-row>` with a `<v-col cols="12" sm="6" md="4">` and an `<AuctionCard>` per auction | always (may be empty) |
| `<v-alert type="error">` with `errorMessage` | `errorMessage` |
| `<v-alert type="info">` "Se încarcă licitațiile…" | `loading` and no auctions |
| `<v-alert type="info">` "Nu există licitații active." | no auctions, not `loading`, no `errorMessage` |
| `<v-btn :loading="loading" @click="loadAuctions(nextCursor)">` "Încarcă mai multe" | `nextCursor`; it stays after an error, to try again |

Write T8–T13. Commit `feat(web): add the page with active auctions`.

## Interfaces and data

| Request | Response |
| --- | --- |
| `GET /api/categories` | 200 `[{ id, name }]` |
| `GET /api/auctions?categoryId=&cursor=` (both optional) | 200 `{ auctions: [{ id, title, imageUrl, categoryId, categoryName, currentPrice, bidCount, endsAt }], nextCursor }`; 400 `{ error }` |

- Data model: no new field. New rule for task-doc-updates: document IDs that appear in requests contain only letters, digits and hyphens (Firestore's automatic IDs do); seed-data and api-writes must respect it.
- Screens: `/auctions?category=<id>`, `/auctions/:id` (placeholder). Configuration, indexes, dependencies: none.

## Tests

T1–T5 set `GCLOUD_PROJECT = "demo-auctions-test"` and check `FIRESTORE_EMULATOR_HOST` before loading the app, as `firestore.test.js` does (`TEST-4`); `after` closes the server and calls `db.terminate()`. Data, written once in `before`, with `endsAt` relative to now: category `ceasuri` with 13 active auctions, the 12th and 13th ending at the same moment; category `carti` with one active auction, the first of all to end, and one ended.

T8–T12 mount `RouterView` with the real router and Vuetify, and `vi.mock('@/services/api')` (`TEST-5`).

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `auctions.test.js` | categories without a token: 200, `Ceasuri`, `Îmbrăcăminte`, `Mobilă` in this order | R1 | new |
| T2 | `auctions.test.js` | the list: first item equals the whole expected object (ISO `endsAt`, `imageUrl: null`), `endsAt` ascending, the ended auction is missing | R2 | new |
| T3 | `auctions.test.js` | `categoryId=carti`: only its active auction; an unknown category: empty list, `nextCursor` null | R3 | new |
| T4 | `auctions.test.js` | `ceasuri`: 12, then 1 at `nextCursor`, 13 different IDs, last `nextCursor` null | R4 | new |
| T5 | `auctions.test.js` | repeated `categoryId`, unknown `cursor`, `cursor=a/bids/b`: 400 and the Romanian message | R5 | new |
| T6 | `api.spec.js` | `getAuctions` requests `/api/auctions?categoryId=ceasuri&cursor=a12`; empty values are not sent | R3, R4 | new |
| T7 | `format.spec.js` | 123450 gives `1.234,50\u00a0RON`; a date built from local parts gives "15 ianuarie 2027 la 18:30" | R6 | new |
| T8 | `AuctionsView.spec.js` | loading text first; then a card with title, category, price, bids, end date, "Fără imagine" and a link to `/auctions/a1` | R6, R9 | new |
| T9 | `AuctionsView.spec.js` | `/auctions?category=ceasuri` requests that category and marks its chip (`aria-current`); a click on another chip changes the address and the request | R7 | new |
| T10 | `AuctionsView.spec.js` | "Încarcă mai multe" adds the second page below the first; the button disappears on the last page | R8 | new |
| T11 | `AuctionsView.spec.js` | no auctions: the empty text; a rejected request: its message, without the empty text | R9 | new |
| T12 | `AuctionsView.spec.js` | an answer for the previous category that arrives late is ignored | R7 | new |
| T13 | `App.spec.js` | in the placeholder test, `/auctions/a1` with "Licitație" replaces `/auctions`; a `beforeEach` gives the mocked API an empty list | split | changed |

Run all other existing tests again. Commands, independent, can run at the same time (first stop the development emulator, KI-firestore-setup-2):

- `npm --prefix api test`; `npm --prefix web run test:unit -- --run`; `npm --prefix web run build`; `npm --prefix api run lint`; `npm --prefix web run lint` (then `git status`: no file changed by `--fix`).

Checks without a test, for task-testing:

- Browser, with temporary auctions in the emulator (R6–R9): real, missing and broken image; a long title; refresh with a category; stopped API; at 360 px nothing scrolls horizontally.
- Index, on the real project, read only: API with the key, `GET /api/auctions?categoryId=x` gives 200 with an empty list. The emulator does not report a missing index (D17).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| `TD-auctions-read-1`: `/auctions/:id` shows "În curând" | the detail page does not fit in this increment | auction-detail |

Resolved here: TD-web-foundation-1.

## Size

- Production code: about 250 changed lines in 10 files (rows 1–10); new runtime dependencies: none
- Increment budget: fits, at the limit of 10 files

## Risks

- An auction ends while the page is open: its card stays until the page loads again (accepted in the scope).
- If the emulator is stopped while the API runs, the Firestore client retries before it fails, so the page shows the loading text for a while: start the emulator first, as the README says.
- Many categories make several rows of chips on a phone: they wrap, so nothing scrolls horizontally; seed-data should keep to about ten.
