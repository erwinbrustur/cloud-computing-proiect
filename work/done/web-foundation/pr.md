---
task: web-foundation
artifact: pr
branch: web-foundation
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: https://github.com/erwinbrustur/cloud-computing-proiect/pull/2         # the pull request's address, once created
---

# feat(web): add Vue web app foundation with layout and API status

## Summary

Adds the `web/` package: a Vue 3 app (create-vue, Vue Router, Pinia) with Vuetify 4. A user can move between the main pages on a phone or a desktop and see on the home page whether the API answers. Later tasks fill the pages with data and forms.

## Changes

- `web/**`: generated with create-vue 3.20261210.1 in its own commit (`c17ee17`), without example content; `git diff c17ee17 HEAD -- web` shows only the changes made after it
- `web/package.json`, `web/package-lock.json`: vuetify 4.4.1 (the one new runtime dependency) and vite-plugin-vuetify 2.1.3 (build tool)
- `web/vite.config.js`, `web/.env.example`: the dev server forwards `/api` to `API_PROXY_TARGET` (default `http://localhost:3000`, changed in `web/.env.local`); the value never reaches the browser
- `web/eslint.config.js`, `web/vitest.config.js`: rules `eqeqeq`, `prefer-const`, `no-var`; Vuetify inlined in tests
- `web/src/plugins/vuetify.js`, `web/src/main.js`: light theme, SVG icons, Romanian component texts
- `web/src/services/api.js`: the only place that calls `fetch`; errors carry the API's Romanian message, or a general one when there is no connection or the response is not JSON
- `web/src/App.vue`: layout with the app name and four links, in the bar from 840 px and in a menu below that
- `web/src/router/index.js`, `web/src/views/`: Acasă with the state of `GET /api/health` (loading, connected, error), one shared "În curând" page for `/auctions`, `/auctions/new` and `/login`, and a "Pagina nu există" page
- `web/index.html`: language `ro` and title
- `web/src/**/__tests__/`: 12 tests with Vitest

`api/` does not change.

## How to test

Needs Node.js `^22.22.2 || ^24.15.0 || >=26`, the range required by jsdom.

```bash
npm --prefix api ci
npm --prefix web ci
npm --prefix web run build
npm --prefix web run test:unit -- --run
npm --prefix web run lint
npm --prefix api test
```

Manual checks (done with Node.js 26.15.1 on Windows 11, in headless Microsoft Edge): start `npm --prefix api run dev` and `npm --prefix web run dev`, then open http://localhost:5173; no `.env` file is needed.

- Acasă shows "Serverul este conectat."; with the API stopped and the page reloaded, "Serverul nu răspunde. Încearcă din nou mai târziu."
- at 1280 px, each link in the bar opens its page without a reload and is the only one marked as active
- at 360 px, the menu button opens the menu, a click on a link opens the page and closes the menu, and nothing scrolls horizontally
- at 839 px the menu button is shown, at 840 px the four links fit in the bar
- `/auctions`, `/auctions/new` and `/login`, opened directly, show their title and "În curând"; `/missing` shows "Pagina nu există" and a link to Acasă
- `curl -i http://localhost:5173/api/health`: 200 `{"status":"ok"}`, also with the API on port 3001 and `API_PROXY_TARGET=http://localhost:3001` in `web/.env.local`

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 2 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- TD-web-foundation-1: `/auctions` shows "În curând" instead of the list of auctions; removed by auctions-read
- TD-web-foundation-2: `/auctions/new` shows "În curând" instead of the form that adds an auction; removed by web-crud
- TD-web-foundation-3: `/login` shows "În curând" instead of the sign-in form; removed by authentication

Known issues, all of low severity:

- if the window grows to 840 px or more with the menu open, the menu is open again when the window becomes narrow
- the "Meniu" button does not tell screen readers whether the menu is open
- `npm ci` in `web/` reports 5 moderate vulnerabilities, all through `@vue/test-utils` (development only)

## Follow-ups

- None
