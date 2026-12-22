---
task: web-foundation
artifact: plan
version: 2               # +1 for every revision
scope_version: 1
answers_critique_round: 1   # the critique round this version answers; 0 for the first version
---

# Plan: Web foundation

## Summary

Generate `web/` with create-vue (no example code) and add Vuetify 4. `App.vue` holds the layout: links in the bar from 840 px, in a drawer below. The router serves Acasă, three placeholder pages that share one component, and a "not found" page. `src/services/api.js` is the only place that calls `fetch` (`WEB-4`); Acasă uses it to show the state of `GET /api/health`, through the Vite proxy (`SEC-8`).

## Context

- `api/src/app.js`: `GET /api/health` answers 200 `{ "status": "ok" }`; errors are `{ "error": "…" }` (`API-4`). `api/` does not change.
- `.gitignore`: ignores `.env.*`, keeps `.env.example`; the generated `web/.gitignore` covers `dist`, `.eslintcache`, `*.local`.
- Checked in the sources of the published packages:

| Package | Fact | Effect |
| --- | --- | --- |
| create-vue 3.20261210.1 | `--bare` leaves `routes: []`, a one-line `App.vue`, `src/__tests__/App.spec.js` and `src/stores/counter.js` | the last one is deleted |
| create-vue | `vitest.config.js` calls `mergeConfig(viteConfig, …)`, which needs an object | `vite.config.js` stays an object, not a function |
| Vuetify 4.4.1 | default theme is `system`; default icons need the MDI font | set `light` and the `mdi-svg` set |
| Vuetify | breakpoint `md` is 840 px; `useDisplay()` asks `window.matchMedia` when it exists, `innerWidth` only without it, and again on every `resize` | the narrow test replaces `matchMedia` |
| jsdom 31.3.0 | has `matchMedia`, always for a 1024 px screen; setting `innerWidth` does not change it | tests see the wide layout unless `matchMedia` is replaced |
| Vuetify | the layout uses `ResizeObserver` only if it exists | the stub expected by the scope is not needed |
| Vuetify | `.js` files import `.css`, which Node.js cannot load | `server.deps.inline: ['vuetify']` in Vitest |
| Vue Router 5.7.6 | a link is active when its route record is matched, not by path prefix | Licitații is not active on `/auctions/new`; no `exact` |
| Vite 8.4.5 | when the API is stopped, the proxy answers 502 with an empty text body | `response.json()` fails, so the general message is shown |

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `web/**` | create (generated) | create-vue output; not counted where left unchanged |
| 2 | `web/index.html` | modify | `lang="ro"`, title "Licitații live" |
| 3 | `web/vite.config.js` | modify | Vuetify plugin, `/api` proxy |
| 4 | `web/src/main.js` | modify | Vuetify and its styles |
| 5 | `web/src/plugins/vuetify.js` | create | Vuetify instance: theme, icons, Romanian texts |
| 6 | `web/src/App.vue` | replace | layout and navigation |
| 7 | `web/src/router/index.js` | modify | five routes |
| 8 | `web/src/services/api.js` | create | API module |
| 9 | `web/src/views/HomeView.vue` | create | Acasă, state of the API |
| 10 | `web/src/views/ComingSoonView.vue` | create | shared placeholder page |
| 11 | `web/src/views/NotFoundView.vue` | create | unknown address |
| 12 | `web/eslint.config.js`, `web/vitest.config.js` | modify | `JS-10` rules; inline Vuetify |
| 13 | `web/.env.example` | create | `API_PROXY_TARGET=` |
| 14 | `web/package.json`, `web/package-lock.json` | modified by npm | dependencies |
| 15 | `App.spec.js`, `services/__tests__/api.spec.js`, `views/__tests__/HomeView.spec.js` | create | T1–T9; the first, in `web/src/__tests__/`, replaces the generated one |
| 16 | `web/src/stores/counter.js`, `web/README.md` | delete | example content; the project has one README |

## Steps

### Step 1. Generate the package

From the repository root (`npx`, because PowerShell drops the `--` that `npm create` needs):

```bash
npx --yes create-vue@3.20261210.1 web --bare --router --pinia --vitest --eslint
npm --prefix web install
```

Delete the files of row 16. Commit `chore(web): generate the app with create-vue`, so the generated code stays apart from ours in the history.

### Step 2. Dependencies, build and test configuration

`npm --prefix web install vuetify@4.4.1`, then `npm --prefix web install -D vite-plugin-vuetify@2.1.3`.

`vite.config.js`: add `vuetify()` (from `vite-plugin-vuetify`) after `vue()`; it imports each `<v-…>` component where it is used. Add the proxy:

```javascript
// Read only by the dev server, so it has no VITE_ prefix and never reaches the browser.
// .env.local is loaded in every mode; the proxy exists only in development.
const root = fileURLToPath(new URL('.', import.meta.url))
const env = loadEnv('development', root, 'API_')
// `||`, not `??`: the line copied from .env.example is an empty string.
const apiTarget = env.API_PROXY_TARGET || 'http://localhost:3000'
// in defineConfig: server: { proxy: { '/api': apiTarget } }
```

`vitest.config.js`: in `test`, add `server: { deps: { inline: ['vuetify'] } }`, with a comment that says why (CSS imports). `.env.example`: a comment with the meaning and the default, then `API_PROXY_TARGET=` (`WEB-9`: no value).

### Step 3. ESLint

In `eslint.config.js`, as the last item of the array, so nothing before it can turn the rules off: `{ name: 'app/js-10', rules: { eqeqeq: 'error', 'prefer-const': 'error', 'no-var': 'error' } }`.

### Step 4. Vuetify

`src/plugins/vuetify.js` exports by default `createVuetify({ … })`, used by `main.js` and by the tests, with `theme: { defaultTheme: 'light' }`, `icons: { defaultSet: 'mdi', aliases, sets: { mdi } }` (`aliases`, `mdi` from `vuetify/iconsets/mdi-svg`) and `locale: { locale: 'ro', messages: { ro } }` (`ro` from `vuetify/locale`).

`main.js`: `import 'vuetify/styles'` as the first import, `app.use(vuetify)` after the router; Pinia stays installed.

### Step 5. API module

```javascript
const GENERAL_ERROR = 'Serverul nu răspunde. Încearcă din nou mai târziu.'

async function request(path) {
  let response
  let body
  try {
    response = await fetch(`/api${path}`)
    body = await response.json()
  } catch {
    // No connection, or a body that is not JSON, such as the proxy's answer when the API is stopped.
    throw new Error(GENERAL_ERROR)
  }
  if (!response.ok) throw new Error(body?.error ?? GENERAL_ERROR)
  return body
}

export function getHealth() {
  return request('/health')
}
```

### Step 6. Pages and routes

- `ComingSoonView.vue`: required String prop `title`; `<v-container>` with `<h1>{{ title }}</h1>` and `<p>În curând</p>`.
- `NotFoundView.vue`: `<h1>Pagina nu există</h1>` and `<v-btn to="/">Acasă</v-btn>`.
- `HomeView.vue`: `<h1>Licitații live</h1>` and one `<v-alert>` per state. `state` is a ref (`'loading'`, `'connected'`, `'error'`), `errorMessage` a ref; `onMounted` awaits `getHealth()` in `try`/`catch` and sets them (`WEB-6`; there is no list, so no empty state). Texts: "Se verifică conexiunea cu serverul…" (`info`), "Serverul este conectat." (`success`), `errorMessage` (`error`).
- `router/index.js`, with static imports:

| Path | Name | Component, props | Marker above the route |
| --- | --- | --- | --- |
| `/` | `home` | `HomeView` | |
| `/auctions` | `auctions` | `ComingSoonView`, `{ title: 'Licitații' }` | `TODO(TD-web-foundation-1)` |
| `/auctions/new` | `auction-new` | `ComingSoonView`, `{ title: 'Adaugă licitație' }` | `TODO(TD-web-foundation-2)` |
| `/login` | `login` | `ComingSoonView`, `{ title: 'Autentificare' }` | `TODO(TD-web-foundation-3)` |
| `/:pathMatch(.*)*` | `not-found` | `NotFoundView` | |

### Step 7. Layout

`App.vue`; `NAV_LINKS` is an array of `{ title, to }` in the script, in the order of R3. `useDisplay` comes from `vuetify`, `menuOpen` is `ref(false)`.

```html
<v-app>
  <v-app-bar title="Licitații live">
    <template #append>
      <nav v-if="mdAndUp" aria-label="Navigare principală">
        <v-btn v-for="link in NAV_LINKS" :key="link.to" :to="link.to">{{ link.title }}</v-btn>
      </nav>
      <v-app-bar-nav-icon v-else aria-label="Meniu" @click="menuOpen = !menuOpen" />
    </template>
  </v-app-bar>
  <v-navigation-drawer v-if="!mdAndUp" v-model="menuOpen" temporary location="end">
    <v-list>
      <!-- The drawer closes by itself only when the route changes; the click also covers the current page. -->
      <v-list-item v-for="link in NAV_LINKS" :key="link.to" :to="link.to" :title="link.title" @click="menuOpen = false" />
    </v-list>
  </v-navigation-drawer>
  <v-main><RouterView /></v-main>
</v-app>
```

Vuetify renders `to` as a router link and sets `aria-current="page"` on the active one.

### Step 8. Tests and checks

Write the tests below, then run the commands. `App.spec.js` and `HomeView.spec.js` replace the API module with `vi.mock('@/services/api')` (`TEST-5`); `App.spec.js` mounts `App` with the real router and Vuetify plugins and calls `await router.push(…)` before each mount. The narrow test makes every breakpoint query fail, so Vuetify sees its smallest size:

```javascript
// jsdom always answers for a 1024 px screen; Vuetify asks again on every resize.
vi.stubGlobal('matchMedia', () => ({ matches: false }))
window.dispatchEvent(new Event('resize'))
```

`afterEach` unmounts, calls `vi.unstubAllGlobals()` and dispatches `resize` again, because the tests share one Vuetify instance (`TEST-4`).

Commits after step 1, each with passing tests and lint: `chore(web): add Vuetify, the API proxy and lint rules` (2–4), `feat(web): add the API module` (5, T6, T7), `feat(web): add pages, routes and layout` (6, 7, the other tests).

## Interfaces and data

- Screens: the routes in step 6. Data model: none.
- `src/services/api.js`: `getHealth()` resolves to the response body or rejects with an `Error` whose `message` is in Romanian.
- Configuration: `API_PROXY_TARGET` in `web/.env.local`, default `http://localhost:3000`; a change needs a restart of the dev server.
- Dependencies: `vuetify@4.4.1` (new runtime); Vue, Vue Router and Pinia are fixed by `D3`; dev: `vite-plugin-vuetify@2.1.3` and the create-vue tools.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `App.spec.js` | on `/`, the bar shows "Licitații live" and the four links with their addresses | R3 | new |
| T2 | `App.spec.js` | a click on Licitații shows that page; only its link has `aria-current="page"` | R3 | new |
| T3 | `App.spec.js` | in a narrow window (stub from step 8) there are no links in the bar; "Meniu" opens the drawer (`v-navigation-drawer--active`), a click on a link opens the page and closes the drawer | R4 | new |
| T4 | `App.spec.js` | `/auctions`, `/auctions/new`, `/login` (`it.each`) show their title and "În curând" | R5 | new |
| T5 | `App.spec.js` | `/missing` shows "Pagina nu există" and a link to `/` in the page | R6 | new |
| T6 | `api.spec.js` | `fetch` stub answers 404 `{ "error": "Ruta nu există" }`: `getHealth()` rejects with that message | R8 | new |
| T7 | `api.spec.js` | `fetch` rejects, or answers 502 with an empty body: the general message | R8 | new |
| T8 | `HomeView.spec.js` | loading text first, the connected text after `getHealth` resolves | R9 | new |
| T9 | `HomeView.spec.js` | `getHealth` rejects: its message is shown | R9 | new |

Existing tests to run again: `npm --prefix api test`.

Commands (after the install, the others are independent and can run at the same time):

- `npm --prefix web ci`, then `npm --prefix web run build`, `npm --prefix web run test:unit -- --run`, `npm --prefix web run lint`: all succeed, lint reports nothing and `git status` shows no file changed by `--fix` (R1).
- R2, in Git Bash; without `--fix`, so nothing is written. Expected: `no-var`, `prefer-const` and `eqeqeq` are reported:
  `(cd web && printf 'var a = 1\nlet b = 2\nexport const c = a == b\n' | npx eslint --stdin --stdin-filename src/check.js)`
- R7, both dev servers running: `curl -i http://localhost:5173/api/health` gives 200 `{"status":"ok"}`. Then the API with `PORT=3001`, `API_PROXY_TARGET=http://localhost:3001` in `web/.env.local` and Vite restarted: same result; delete the file afterwards if the check created it.
- R9, in the browser: Acasă shows the connected text; with the API stopped and the page reloaded, the general message.
- R4, in the browser at 360 px (task-testing): the menu works and nothing scrolls horizontally on any page.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| `TD-web-foundation-1`: `/auctions` shows "În curând" | no auctions to read yet | auctions-read |
| `TD-web-foundation-2`: `/auctions/new` shows "În curând" | needs sign-in and write routes | web-crud |
| `TD-web-foundation-3`: `/login` shows "În curând" | needs Firebase Authentication | authentication |

## Size

- Production code: about 210 changed lines in 10 files (rows 2–11); new runtime dependencies: vuetify
- Not in that count: about 15 lines of lint, test and example configuration (rows 12, 13), and generated files
- Increment budget: fits, at the limit of 10 files

## Risks

- jsdom 31 asks for Node.js `^22.22.2 || ^24.15.0 || >=26`, stricter than the 22.18 of create-vue: npm only warns; the README update states the stricter range.
- `npm run lint` rewrites files (`--fix`): run it before `git add`, and check `git status` after it.
- T3 replaces `matchMedia`, so it checks the switch between bar and drawer, not the 840 px limit or the real width: the browser check at 360 px covers that.
- The four links may not fit just above 840 px: check that width in the browser too.

## Changes since the previous version

| Critique | Change |
| --- | --- |
| C1 | Context: the `useDisplay()` row corrected, a row for jsdom 31.3.0 added. Step 8 and T3: the narrow test replaces `matchMedia` instead of setting `innerWidth`, and `afterEach` restores it. Risks: what T3 does not cover. |
