---
task: web-foundation
artifact: docs-update
pr: https://github.com/erwinbrustur/cloud-computing-proiect/pull/2
---

# Documentation update: web-foundation

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | four web app features; stricter Node.js range; setup, `API_PROXY_TARGET`, run, test, lint and build commands of `web/` | `scope.md`, `plan.md`, `pr.md` |
| `docs/ARCHITECTURE.md` | seven web components; flow from a page to the API; decisions D13–D16 (Vuetify, `/api` on the same origin, API module, no store yet) | `scope.md`, `plan.md` |
| `docs/ROADMAP.md` | item 2 done, PR #2; no follow-ups (the placeholders are replaced by items 4, 6 and 8) | `scope.md`, `plan.md`, `pr.md` |
| `docs/TECH_DEBT.md` | TD-web-foundation-1 to 3 (placeholder pages), F1 and F2 (navigation menu) | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | KI-web-foundation-1 to 3: menu state after a resize, menu button and screen readers, `npm audit` findings | `test-report.md` |

## Proposed standards changes

- None

The task files move to `work/done/web-foundation/` in the same commit.
