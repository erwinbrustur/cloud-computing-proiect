---
task: firestore-setup
artifact: docs-update
pr: https://github.com/erwinbrustur/cloud-computing-proiect/pull/3
---

# Documentation update: firestore-setup

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | Firestore connection; Java 21, the Firebase project only for real data; two Firestore settings; emulator, port 8080 in tests, deploy of rules and indexes | `scope.md`, `plan.md`, `pr.md`, `dev-log.md` |
| `docs/ARCHITECTURE.md` | Firestore module, rules, indexes and Firebase configuration; decisions D17–D22; the data model was already added in development (R8) | `scope.md`, `plan.md`, `dev-log.md` |
| `docs/ROADMAP.md` | item 3 done, PR #3; no follow-ups | `scope.md`, `plan.md`, `pr.md` |
| `docs/TECH_DEBT.md` | TD-firestore-setup-F1 (error for an invalid key); no earlier item resolved | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | KI-firestore-setup-1 to 5: invalid key error, port 8080, Java warning, `npm audit` findings, deprecation warning | `test-report.md` |

## Proposed standards changes

- None

The task files move to `work/done/firestore-setup/` in the same commit.
