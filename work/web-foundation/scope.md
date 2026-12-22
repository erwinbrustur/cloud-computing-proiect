---
task: web-foundation
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: web-foundation
roadmap_item: web-foundation
---

# Scope: Web foundation

## Goal

A user can open the web app, move between its main pages on a phone or a desktop and see on the home page whether the API answers. Later tasks fill the pages with data and forms.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | `web/` is a Vue 3 app from create-vue (JavaScript, Vue Router, Pinia, Vitest, ESLint), without its example content | Given a new checkout, when the developer runs the `web` commands from `AGENTS.md` (install, build, test, lint), then all succeed and lint reports nothing. |
| R2 | ESLint also enforces the `JS-10` rules | Given a file in `web/src/` with `==`, `var` or a `let` that never changes, when lint runs, then the rule is reported or fixed. |
| R3 | Every page has the same layout, with the app name "Licitații live" and links to Acasă, Licitații, Adaugă licitație and Autentificare | Given any page, when the user clicks a link in the navigation, then that page opens without a full page reload and its link is marked as active. |
| R4 | The layout works from 360 px up (`WEB-8`): links in the bar on wide screens, in a menu opened by a button on narrow ones | Given a window 360 px wide, when the user opens the menu and picks a page, then the page opens, the menu closes and nothing scrolls horizontally. |
| R5 | Placeholder pages for `/auctions`, `/auctions/new` and `/login` | When the user opens one of these addresses, directly or from the navigation, then the page shows its Romanian title and "În curând". |
| R6 | An unknown address shows a "not found" page | When the user opens `/missing`, then the app shows "Pagina nu există" and a link to Acasă. |
| R7 | In development, Vite forwards `/api` to the API (`SEC-8`); the target defaults to `http://localhost:3000` and can be changed in `web/.env.local` (listed in `web/.env.example`) | Given both dev servers running, when the browser requests `/api/health` on the Vite address, then it gets the API's response. |
| R8 | One API module in `src/services/` sends the requests and turns error responses into errors with a Romanian message (`WEB-4`) | Given a 404 with `{ "error": "…" }`, then the error carries that message; given no connection or a response that is not JSON, then it carries a general Romanian message. |
| R9 | Acasă shows the state of the API from `GET /api/health`: loading, connected or error (`WEB-6`) | Given the API is running, when Acasă opens, then it shows that the API is connected; given it is stopped, then it shows an error message in Romanian. |

## Out of scope

- Real content of the placeholder pages, and the pages for auction detail, editing and sign-up (their own tasks).
- Firebase SDK, sending the ID token, route guards, showing links by sign-in state (authentication).
- Pinia stores: Pinia is installed, but nothing is shared between components yet (`WEB-3`).
- Field messages in API errors (validation-messages), dark theme, end-to-end tests, deployment.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Vuetify 4 | MIT; responsive bar, drawer, grid, forms with error messages; Romanian texts and basic SVG icons included | Material look; needs Vitest setup (inlining, `ResizeObserver` stub) | chosen |
| Bootstrap 5, CSS only | well known, easy to explain | menu, dialogs and field errors need our own code | rejected |
| Tailwind 4 with daisyUI 5 | freest design, CSS only at build time | long class lists; behavior written by hand | rejected |
| PrimeVue 5 | largest component set | no longer MIT; needs a license key renewed every year | rejected |
| API status on Acasă | proves the proxy, starts the API module | small piece of UI that may be removed later | chosen |
| Proxy only | less code | no visible or tested link to the API | rejected |

Sources:

- https://vuetifyjs.com/en/getting-started/unit-testing/
- https://www.mintlify.com/vuetifyjs/vuetify/migration/upgrading-to-v4
- https://unpkg.com/primevue/LICENSE.md
- https://vite.dev/config/server-options
- https://dev.to/ansonch/best-vuejs-ui-libraries-for-2026-top-5-picks-bonus-1gb7

## Constraints and assumptions

- Latest on npm on 2026-12-22: create-vue 3.20261210.1, Vue 3.5.48, Vue Router 5.7.6, Pinia 4.1.1, Vite 8.4.5, Vitest 5.1.2, Vuetify 4.4.1, vite-plugin-vuetify 2.1.3.
- create-vue needs Node.js 22.18+ (or 24.12+), more than the 22.13 in `README.md`; task-doc-updates changes it.
- create-vue's lint runs Oxlint and ESLint with `--fix`, so it can change files.
- Icons come from Vuetify's built-in SVG set; no icon package.
- jsdom has no layout: R4 at 360 px is checked in a browser by task-testing.

## Impact

- Code areas touched: new package `web/`; `api/` does not change.
- Blast radius: low; new package, nothing depends on it yet.
- Increment budget: fits; estimated 200 lines of production code in 9 files, if the three placeholder pages share one component. One new runtime dependency, Vuetify; Vue, Vue Router and Pinia are fixed by `D3`, vite-plugin-vuetify is a build tool.

## Split and placeholders

No split. The pages `/auctions`, `/auctions/new` and `/login` are placeholders, marked `TODO(TD-web-foundation-<n>)`; they are replaced by auctions-read, web-crud and authentication.

## Follow-ups

- None

## Open questions

- None
