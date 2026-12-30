---
task: auctions-read
artifact: test-report
round: 1
tested_commit: 52ba656
verdict: pass            # pass | fail
---

# Test report: auctions-read, round 1

## Environment

- Node.js 26.15.1, Java 21.0.13, Windows 11 Pro; Firestore emulator (`firebase-tools` 15) with temporary data; the real project `licitatii-live` only for E12, read only
- Browser: the installed Chrome, headless with a temporary profile, controlled by a temporary script (the Claude extension was not connected); widths 1280 and 360 px

## Automated tests

- Clean install and test command: API 20 passed, 0 failed, 0 skipped; web 21 passed, 0 failed, 0 skipped
- Build of the web app: passes; lint: no problems in both packages, no file changed by `--fix`

| Plan test | Exists | Result |
| --- | --- | --- |
| T1–T5 (`auctions.test.js`) | yes | pass |
| T6 (`api.spec.js`) | yes | pass |
| T7 (`format.spec.js`) | yes | pass |
| T8–T12 (`AuctionsView.spec.js`; T11 is two tests) | yes | pass |
| T13 (`App.spec.js`) | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, E1 | pass |
| R2 | T2, E2 | pass |
| R3 | T3, T6, E3, E12 | pass |
| R4 | T4, T6, E4 | pass |
| R5 | T5, E5 | pass |
| R6 | T7, T8, E6 | pass |
| R7 | T9, T12, E7 | pass |
| R8 | T10, E8 | pass |
| R9 | T8 (loading state), T11, E9, E10, E11 | pass |

## Exploratory checks

Temporary data: 5 categories; 17 active auctions (13 in `ceasuri`, the last two ending at the same moment; 4 in `carti`) and one ended. All requests without a token.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `GET /api/categories` | 200, Romanian order | Cărți, Ceasuri, Îmbrăcăminte, Mobilă, Tablouri | pass |
| E2 | `GET /api/auctions` | 200, active only, by `endsAt`, ISO dates, no description or seller | 12 auctions in order, the ended one missing, only the 8 planned fields | pass |
| E3 | `categoryId=carti`; an unknown category | only its active auctions; empty list | as expected, both 200 | pass |
| E4 | `categoryId=ceasuri`, then the page at `nextCursor` | 12, then 1, then `null` | first page ends at `ceas-12`; the second has only `ceas-13`, `nextCursor` null | pass |
| E5 | `categoryId` repeated or empty; `cursor` repeated, `missing`, `carte-1/bids/b1`, `__x__`, `..` | 400 `{ error }` in Romanian | 400, "Categoria nu este validă" or "Pagina cerută nu există" | pass |
| E6 | Open `/auctions`: auctions with an image, a broken image, no image, HTML in the title, a title of one 160-letter word; click a card | card complete, `1.234,50 RON`, Romanian date; HTML shown as text; the link opens the placeholder | as expected; a broken image leaves a grey box; the long word breaks inside the card (critique S2 confirmed); `/auctions/carte-1` shows "În curând" | pass |
| E7 | Click "Cărți", refresh, go back; open `?category=ceasuri` directly; unknown, invalid (`a/b`) and repeated `category` | address, selected filter and list agree | as expected; unknown: "Nu există licitații active."; invalid: "Categoria nu este validă"; repeated: all auctions | pass |
| E8 | "Încarcă mai multe" with 17 auctions | the other 5 below, button gone | 17 different cards in order, no button | pass |
| E9 | `/auctions` with an empty database, and a category without auctions | Romanian message | "Nu există licitații active." | pass |
| E10 | `/auctions` with the API stopped, at 1280 and 360 px | one Romanian error message | "Serverul nu răspunde. Încearcă din nou mai târziu.", one alert | pass |
| E11 | 360 px: all auctions, and the category with the long title | nothing scrolls horizontally | page width 360, no element wider, filters wrap on two rows | pass |
| E12 | API on the real project: `GET /api/auctions?categoryId=x` | 200, empty list (the index exists) | 200 `{ "auctions": [], "nextCursor": null }` | pass |
| E13 | The other requests of `api/requests.http`: health, unknown route, invalid JSON | 200, 404, 400 | as expected | pass |

No error or warning in the browser console in any check.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

Both come from the code review (F1, F2), accepted there as debt; not reproduced here.

| Description | Severity |
| --- | --- |
| When only the request for categories fails, the next load of auctions clears its message, and the filters stay missing until a refresh (F1) | low |
| If the last auction shown is deleted before "Încarcă mai multe" is pressed, every new try gets a 400 until a refresh; not possible until auctions can be deleted (F2) | low |

## Decision

Pass: continue with task-gitops.
