---
task: web-foundation
artifact: test-report
round: 1
tested_commit: 0c3f2de
verdict: pass            # pass | fail
---

# Test report: web-foundation, round 1

## Environment

- Node.js 26.15.1, npm 11.21.3, Windows 11 Pro; Microsoft Edge, headless, with real layout and mouse input; no storage or external services

## Automated tests

- Clean install (`npm ci`) and test command: web 12 passed, api 9 passed; 0 failed, 0 skipped
- Build succeeds; lint reports nothing in both packages and changes no file

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | pass |
| T2 | yes | pass |
| T3 | yes | pass |
| T4 | yes (3 cases) | pass |
| T5 | yes | pass |
| T6 | yes | pass |
| T7 | yes (2 tests) | pass |
| T8 | yes | pass |
| T9 | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | install, build, test and lint commands | pass |
| R2 | E1 | pass |
| R3 | T1, T2, E2 | pass |
| R4 | T3, E3, E4, E5 | pass |
| R5 | T4, E2, E6 | pass |
| R6 | T5, E7 | pass |
| R7 | E8, E9 | pass |
| R8 | T6, T7, E11 | pass |
| R9 | T8, T9, E10, E11 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | the plan's R2 command (`eslint --stdin` with `var`, `let`, `==`) | three rules reported | `no-var`, `prefer-const`, `eqeqeq` reported | pass |
| E2 | 1280 px: click each link in the bar, then browser Back | page opens without a reload, only its link is active | as expected for all four links and Back | pass |
| E3 | 360 px: open the menu and pick each page, also the current one | page opens, menu closes, no reload, no horizontal scroll | as expected; page width 360 px with the menu open and closed | pass |
| E4 | 360, 839 and 840 px: open the four pages and `/missing` | nothing scrolls horizontally; menu button up to 839 px, links from 840 px | as expected; the four links and the app name fit at 840 px | pass |
| E5 | 360 px: open the menu, click outside it | menu closes | menu closes | pass |
| E6 | open `/auctions`, `/auctions/new`, `/login` directly | title and "În curând" | as expected | pass |
| E7 | open `/missing` and `/a/b/c`; on `/missing`, click Acasă in the page | "Pagina nu există"; Acasă opens | as expected, no link active in the bar | pass |
| E8 | both servers running: `curl -i http://localhost:5173/api/health` | 200 `{"status":"ok"}` | as expected | pass |
| E9 | API only on port 3001, `API_PROXY_TARGET` in `web/.env.local`, Vite restarted: same request | 200 `{"status":"ok"}` | as expected; the setting is not in `web/dist` | pass |
| E10 | API running: open Acasă | "Serverul este conectat." | as expected, no console errors | pass |
| E11 | API stopped: open Acasă with the request held, then released | loading text, then the general message | "Se verifică conexiunea cu serverul…", then "Serverul nu răspunde. Încearcă din nou mai târziu." (proxy: 502, no JSON) | pass |
| E12 | the three requests in `api/requests.http`, with curl | 200, 404, 400 with the bodies in the comments | as expected | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| If the window grows to 840 px or more with the menu open, the menu is open again when the window becomes narrow (review F1, reproduced: 360 px, open the menu, 1000 px, 360 px) | low |
| The "Meniu" button does not tell screen readers whether the menu is open (review F2, not tested here) | low |
| `npm ci` in `web/` reports 5 moderate vulnerabilities; according to the dev log, all come from `@vue/test-utils` (development only) | low |

## Decision

pass: continue with task-gitops.
