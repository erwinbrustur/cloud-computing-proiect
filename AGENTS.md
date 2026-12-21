# AGENTS.md

Instructions for the coding agent working in this repository, for example Claude Code (skills reached through `.claude/skills`, a link to `.agents/skills`) or Antigravity CLI (`agy`).

## Project

Live auctions: a single-page web app where users browse auctions by category, place bids and list their own items for auction. A Vue 3 app in `web/` (create-vue, Vue Router, Pinia) talks to a REST API in `api/` (Node.js, Express 5), which stores data in Cloud Firestore through the Firebase Admin SDK; users sign in with Firebase Authentication. Individual assignment for the TIC course. Read `README.md` and `docs/ARCHITECTURE.md` first.

All code, comments, documents and commit messages are in English. Text shown to users (UI labels, messages, API error messages) is in Romanian, with diacritics.

## Commands

The workflow skills use these commands by name. `api/` and `web/` are separate npm packages, so most commands run once per package; run both unless the task touches only one. Run install first in a new checkout and whenever the dependencies change. Roadmap items 1 and 2 create the packages with these scripts; until a package exists, its commands are skipped.

| Name | Command | Notes |
| --- | --- | --- |
| install | `npm --prefix api ci` and `npm --prefix web ci` | installs the versions in each `package-lock.json`; `npm --prefix <package> install <name>@<version>` adds a dependency |
| build | `npm --prefix web run build` | Vite build of the web app; the API has no build step |
| test | `npm --prefix api test` and `npm --prefix web run test:unit -- --run` | `node:test` for the API, Vitest for the web app; both exit when done |
| lint | `npm --prefix api run lint` and `npm --prefix web run lint` | ESLint; must report nothing |
| start | `npm --prefix api run dev` and `npm --prefix web run dev` | API with `.env` loaded and a restart on every change; Vite dev server of the web app |

Configuration comes from environment variables, in development from `api/.env` and `web/.env.local`; each package keeps a committed `.env.example`. The Firebase service account key stays outside the repository, and its path is given in `GOOGLE_APPLICATION_CREDENTIALS`. Never commit `.env` files, keys or `node_modules`.

## Git

- Base branch: `main`. The skills call it `<base>`.
- Remote: `origin` on GitHub; pull requests are opened with GitHub CLI (`gh`).
- Code commits follow `docs/standards/`. Task files are committed as `docs(<slug>): …`.

## Project documents

| Document | Content | Written by |
| --- | --- | --- |
| `README.md` | what the software does, how to install, run and test it | task-doc-updates |
| `docs/ARCHITECTURE.md` | components, data model, decisions | task-doc-updates |
| `docs/ROADMAP.md` | planned and finished increments | task-doc-updates |
| `docs/TECH_DEBT.md` | open shortcuts and placeholders | task-doc-updates |
| `docs/KNOWN_ISSUES.md` | known bugs and limitations | task-doc-updates |
| `docs/standards/*.md` | coding standards, with rule IDs | humans only |

## Workflow

Every change is a task. task-scoping chooses its slug (kebab-case, for example `auction-bids`) and creates a branch with the same name and the directory `work/<slug>/`. When the task is finished, task-doc-updates moves the directory to `work/done/<slug>/`.

A task goes through eight phases. Each phase is a skill in `.agents/skills/` and runs in a new agent session (in Claude Code: `/clear`, then the skill, for example `/task-planning`).

| # | Skill | Reads | Writes | Continue when |
| --- | --- | --- | --- | --- |
| 1 | task-scoping | the user, project documents, the web | `scope.md` | the user confirms the scope |
| 2 | task-planning | `scope.md`, `critique.md`, documents, code | `plan.md` | always |
| 3 | task-plan-critique | `plan.md`, `scope.md`, documents, code | `critique.md` | verdict `approved` |
| 4 | task-development | approved `plan.md`, findings | code, tests, `dev-log.md`, `tech-debt.md` | tests pass |
| 5 | task-code-review | diff, `plan.md`, `dev-log.md`, `tech-debt.md` | `review.md` | verdict `approved` |
| 6 | task-testing | `scope.md`, `plan.md`, the running software | `test-report.md` | verdict `pass` |
| 7 | task-gitops | all task files, git | `pr.md`, pushed branch, pull request | branch pushed |
| 8 | task-doc-updates | all task files, project documents | project documents, `docs-update.md`; moves the task to `work/done/` | the user merges |

Loops: critique `changes-requested` goes back to task-planning; review `changes-requested` or test `fail` goes back to task-development, then to task-code-review again.

## Rules for every phase

1. One phase per session. Read this file, then the skill, then only the inputs the skill lists.
2. After task-scoping, every phase works on the task of the current branch: the slug is the branch name and the task files are in `work/<slug>/`. On `<base>`, or when that directory does not exist, stop and ask the user to switch to the task's branch. If only `work/done/<slug>/` exists, the task is closed: to change it, move the directory back (`git mv work/done/<slug> work/<slug>`), commit, and run the phase the change needs, usually task-development.
3. Write task files from the skill's template, in `assets/`. Keep the frontmatter; never edit a file that belongs to another phase.
4. Check the preconditions first. If one fails, stop and say what is missing.
5. When information is missing, ask the user; do not invent requirements.
6. Commit your phase's output on the task branch, adding each file explicitly (`git add <file>`). Only task-gitops and task-doc-updates push.
7. Keep task files short and precise: tables instead of prose, no text copied from other files (except in `pr.md`, which must stand alone). `scope.md` fits on about one page; `plan.md` stays under about 200 lines.
8. Check in proportion to the change: do not rerun a passing check without a change in between; no mutation testing and no prototypes of the planned code.
9. End with the next step, in the form `Next: <skill>`.

## Increment budget

A task is one logical increment: testable on its own, and every existing test still passes.

- At most about 300 changed lines of production code and 10 files; tests, documents and generated files such as lock files, and files written by a project generator (create-vue) and left unchanged, do not count.
- At most one new runtime dependency; development tools, such as a linter, do not count.
- Tests are essential, not exhaustive: one test for the success path of each requirement, plus one for each error case that protects security or data. A requirement usually needs one to three tests.

Larger work is split. A part that is not implemented yet is replaced by an explicit placeholder (a stub, a fake adapter, seeded dummy data, a monkey patch in tests), marked in code with `TODO(TD-<slug>-<n>)` and recorded in `work/<slug>/tech-debt.md`.

## Assignment constraints

These come from the assignment and are never traded for convenience; a plan or review that breaks one fails.

- The web app never writes to Firestore and never contains the service account key; it reads directly from Firestore only with Firebase Authentication and security rules that allow just the reads it needs (`SEC-11`, `SEC-12`).
- Every write operation requires authentication (`SEC-5`).
- Firestore is modelled for its queries, not like SQL tables (`DATA-3`).
- The user must be able to explain every line at the presentation: prefer the simplest code that meets the requirement.
