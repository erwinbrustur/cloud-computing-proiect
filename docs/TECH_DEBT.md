# Tech debt

Open shortcuts and placeholders. Each item comes from the `tech-debt.md` of a task or from a finding its code review accepted as debt; placeholders carry the same ID in a `TODO(<id>)` comment.

| ID | Location | Description | Removed by | Status |
| --- | --- | --- | --- | --- |
| TD-web-foundation-1 | `web/src/router/index.js` | `/auctions` shows "În curând" instead of the list of auctions | auctions-read | open |
| TD-web-foundation-2 | `web/src/router/index.js` | `/auctions/new` shows "În curând" instead of the form that adds an auction | web-crud | open |
| TD-web-foundation-3 | `web/src/router/index.js` | `/login` shows "În curând" instead of the sign-in form | authentication | open |
| TD-web-foundation-F1 | `web/src/App.vue` | `menuOpen` stays `true` when the window grows past 840 px with the menu open (KI-web-foundation-1); fix: set it to `false` when `mdAndUp` changes | not scheduled | open |
| TD-web-foundation-F2 | `web/src/App.vue` | the "Meniu" button has no `aria-expanded` (KI-web-foundation-2); fix: `:aria-expanded="menuOpen"` | not scheduled | open |
| TD-firestore-setup-F1 | `api/src/firestore.js` | when the key file is JSON but not a valid service account key, the error of `cert()` does not say which setting or file is wrong (KI-firestore-setup-1); fix: name `GOOGLE_APPLICATION_CREDENTIALS` and the path in this case too | not scheduled | open |
