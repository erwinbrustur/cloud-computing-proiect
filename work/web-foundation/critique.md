---
task: web-foundation
artifact: critique
round: 1
plan_version: 1
verdict: changes-requested   # approved | changes-requested
---

# Plan critique: web-foundation, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R9 each have a step and a test or a command |
| One logical increment; existing behavior keeps working | pass | new package; `api/` does not change |
| Within the increment budget (files, lines, dependencies) | pass | own estimate: 10 files, about 210 lines, one new runtime dependency (Vuetify) |
| Testable: essential tests mapped to requirements, commands given | fail | T3 cannot pass as described (C1); the other tests and the commands are sound |
| Concise: under about 200 lines, snippets only for critical parts | pass | snippets only for the proxy, the API module and the layout |
| Follows `docs/standards/` (rule IDs) | pass | `WEB-4`, `WEB-6`, `SEC-8`, `JS-10`, `TEST-3`, `TEST-5`; `API_PROXY_TARGET` has no `VITE_` prefix (`WEB-9`), with a valid reason: only the dev server reads it |
| Consistent with `docs/ARCHITECTURE.md` | pass | D1, D3, D7 |
| No over-engineering | pass | one shared placeholder page, no store, no wrapper around Vuetify |
| Placeholders recorded, with what removes them | pass | three, each with its roadmap item |
| Snippets correct and secure | pass | read against the sources of the pinned packages |
| Risks identified | fail | the behavior of jsdom behind C1 is missing |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| C1 | Context (row "`useDisplay()` reads `window.innerWidth`"), step 8, T3 | Vuetify takes the breakpoint from `window.matchMedia` when it exists and uses `innerWidth` only without it. create-vue asks for jsdom `^31.0.1`, which now installs 31.3.0; that version has `matchMedia`, fixed to a 1024 px screen. Checked in jsdom 31.3.0: after `innerWidth = 360` and `resize`, `(min-width: 840px)` still matches. `mdAndUp` stays true, "Meniu" is never rendered and T3 fails, so R4 has no working test. | Correct the row in Context. In the narrow test, replace `matchMedia` before `resize` is dispatched, for example `vi.stubGlobal('matchMedia', () => ({ matches: false }))`; Vuetify calls it again on every `resize`. In `afterEach`, call `vi.unstubAllGlobals()` and dispatch `resize`, so the shared Vuetify instance is wide again for the next test (`TEST-4`). Setting `innerWidth` is then not needed. |

## Suggestions

- None

## Decision

changes-requested: run task-planning again. Only C1 is open; the rest of the plan can stay as it is.
