---
task: web-foundation
artifact: dev-log
plan_version: 2
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: web-foundation

One entry per increment, in commit order. The increments follow the commits that step 8 of the plan groups the steps into.

## Increment 1: plan step "1. Generate the package"

- Commit: `c17ee17` chore(web): generate the app with create-vue
- Changes: `web/**`: unchanged output of create-vue 3.20261210.1, without `README.md` and `src/stores/counter.js`
- Decisions: none
- Tests: only the generated `App.spec.js`, replaced in increment 4
- Review focus: nothing handwritten here; `git diff c17ee17 HEAD -- web` shows only our code
- Deviation from the plan: create-vue also writes `web/.vscode/settings.json`; the root `.gitignore` ignores it, so it is not committed. No impact.

## Increment 2: plan steps "2. Dependencies, build and test configuration", "3. ESLint", "4. Vuetify"

- Commit: `bf5424a` chore(web): add Vuetify, the API proxy and lint rules
- Changes:
  - `web/package.json`, `web/package-lock.json`: `vuetify`, `vite-plugin-vuetify`
  - `web/vite.config.js`: Vuetify plugin, `/api` proxy with the target from `API_PROXY_TARGET`
  - `web/vitest.config.js`: Vuetify inlined
  - `web/eslint.config.js`: the `JS-10` rules, last in the array
  - `web/src/plugins/vuetify.js`: light theme, SVG icons, Romanian texts
  - `web/src/main.js`: Vuetify and its styles
  - `web/.env.example`: `API_PROXY_TARGET`
- Decisions: none
- Tests: no new ones; R2 and R7 checked with the plan's commands (see Commands)
- Review focus: `vite.config.js`: only variables with the `API_` prefix are read, and none reaches the browser
- Deviation from the plan: none

## Increment 3: plan step "5. API module"

- Commit: `03bcc8b` feat(web): add the API module
- Changes:
  - `web/src/services/api.js`: `getHealth()` and the private `request()`
  - `web/src/services/__tests__/api.spec.js`: tests
- Decisions: T7 is two tests, one per behavior (`TEST-3`)
- Tests: T6 (message of an error response), T7 (general message: no connection; 502 with an empty body)
- Review focus: error handling in `request()`: the check of `response.ok` is outside `try`, so the API's message is not replaced by the general one
- Deviation from the plan: none

## Increment 4: plan steps "6. Pages and routes", "7. Layout", "8. Tests and checks"

- Commit: `c4ca6d7` feat(web): add pages, routes and layout
- Changes:
  - `web/index.html`: language and title
  - `web/src/App.vue`: bar, drawer, navigation links
  - `web/src/router/index.js`: five routes
  - `web/src/views/HomeView.vue`: state of the API
  - `web/src/views/ComingSoonView.vue`, `web/src/views/NotFoundView.vue`: placeholder and "not found" pages
  - `web/src/__tests__/App.spec.js`, `web/src/views/__tests__/HomeView.spec.js`: tests
- Decisions: the drawer has the same `aria-label` as the bar's `<nav>` (suggestion of the critique)
- Tests: T1 (app name, links), T2 (click, active link), T3 (narrow window: menu opens, a click opens the page and closes it), T4 (three placeholder pages), T5 ("not found" page), T8 (loading, then connected), T9 (error message)
- Review focus: `App.spec.js`: `afterEach` restores the window size, because the tests share one Vuetify instance and one router
- Deviation from the plan: none

## Commands

Final run, after `npm --prefix web ci`; no file changed by `--fix`.

| Command | Result |
| --- | --- |
| build: `npm --prefix web run build` | succeeds |
| test: `npm --prefix web run test:unit -- --run` | 12 passed, 0 failed |
| test: `npm --prefix api test` | 9 passed, 0 failed |
| lint: `npm --prefix web run lint` | no problems |
| R2: `npx eslint --stdin` with `var`, `let`, `==` | `no-var`, `prefer-const`, `eqeqeq` reported |
| R7: `curl -i http://localhost:5173/api/health` | 200 `{"status":"ok"}` with the default target, and with the API only on port 3001 and `web/.env.local` |
| R9: Acasă in headless Edge | connected text with the API running; general message with the API stopped (proxy: 502, empty body) |

## Notes for testing

- Start `npm --prefix api run dev` and `npm --prefix web run dev`, then open http://localhost:5173. No `.env` file is needed.
- Not checked yet: the layout in a real browser at 360 px (R4), including the drawer. At 860 px and 1280 px, screenshots of Acasă show all four links in the bar.
- The round button at the bottom of the page in development is Vue DevTools, from create-vue; it is not in the build.
- `npm audit` in `web/`: 5 moderate findings, all through `@vue/test-utils` (development only). The offered fix downgrades it to 2.4.11, so it was not applied.
