---
task: web-foundation
artifact: review
round: 1
plan_version: 2
reviewed_commit: e3e130f
verdict: approved   # approved | changes-requested
---

# Code review: web-foundation, round 1

## Reviewed

- `git diff main...e3e130f`: 30 files, +6579 / -0 lines (without `package-lock.json`: 29 files, +984); handwritten production code: +164 lines in 10 files, within the budget
- build: succeeds; test: 21 passed (web 12, api 9), 0 failed; lint: no problems in both packages, no file changed by `--fix`

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `c17ee17` | 1. Generate the package | conforms: identical to a fresh create-vue 3.20261210.1 run, except the lock file, the two deleted files and `.vscode/settings.json` (deviation justified) |
| 2 | `bf5424a` | 2. Dependencies, build and test configuration; 3. ESLint; 4. Vuetify | conforms; the R2 command reports `no-var`, `prefer-const` and `eqeqeq`; `API_PROXY_TARGET` is read only in `vite.config.js` and does not reach the browser |
| 3 | `03bcc8b` | 5. API module | conforms; the `response.ok` check is outside `try`, so the API's message is kept |
| 4 | `c4ca6d7` | 6. Pages and routes; 7. Layout; 8. Tests and checks | conforms, see F1 and F2; `afterEach` restores the window size, so the tests do not depend on their order |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | nit | `web/src/App.vue:13` | `menuOpen` stays `true` when the window grows past 840 px with the menu open (`v-if` removes the drawer), so the menu is open again when the window becomes narrow, for example after rotating a tablet twice. Found by reading the code, not reproduced. | - | None now; if fixed, set `menuOpen` to `false` when `mdAndUp` changes. |
| F2 | nit | `web/src/App.vue:24` | The "Meniu" button does not tell screen readers whether the menu is open. | - | None now; if fixed, add `:aria-expanded="menuOpen"`. |

## Previous findings

None (first round).

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (TD-web-foundation-1 to 3)
- Accepted as debt in this review: F1, F2

## Decision

approved: continue with task-testing. Not checked here: the layout in a real browser at 360 px and just above 840 px (R4), and R7 and R9 with both servers running, for which the dev log has results.
