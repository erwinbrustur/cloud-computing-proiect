# Tech debt

Open shortcuts and placeholders. Each item comes from the `tech-debt.md` of a task or from a finding its code review accepted as debt; placeholders carry the same ID in a `TODO(<id>)` comment.

| ID | Location | Description | Removed by | Status |
| --- | --- | --- | --- | --- |
| TD-web-foundation-1 | `web/src/router/index.js` | `/auctions` shows "În curând" instead of the list of auctions | auctions-read | resolved |
| TD-web-foundation-2 | `web/src/router/index.js` | `/auctions/new` shows "În curând" instead of the form that adds an auction | web-crud | open |
| TD-web-foundation-3 | `web/src/router/index.js` | `/login` shows "În curând" instead of the sign-in form | authentication | open |
| TD-web-foundation-F1 | `web/src/App.vue` | `menuOpen` stays `true` when the window grows past 840 px with the menu open (KI-web-foundation-1); fix: set it to `false` when `mdAndUp` changes | not scheduled | open |
| TD-web-foundation-F2 | `web/src/App.vue` | the "Meniu" button has no `aria-expanded` (KI-web-foundation-2); fix: `:aria-expanded="menuOpen"` | not scheduled | open |
| TD-firestore-setup-F1 | `api/src/firestore.js` | when the key file is JSON but not a valid service account key, the error of `cert()` does not say which setting or file is wrong (KI-firestore-setup-1); fix: name `GOOGLE_APPLICATION_CREDENTIALS` and the path in this case too | not scheduled | open |
| TD-auctions-read-1 | `web/src/router/index.js` | `/auctions/:id` shows "În curând" instead of the page of one auction | auction-detail | open |
| TD-auctions-read-F1 | `web/src/views/AuctionsView.vue` | the categories and the auctions share one error message, so the next `loadAuctions()` clears the error of the categories (KI-auctions-read-1); fix: a separate message for the categories | not scheduled | open |
| TD-auctions-read-F2 | `web/src/views/AuctionsView.vue` | "Încarcă mai multe" cannot continue when the auction used as cursor was deleted (KI-auctions-read-2); to be considered when auctions can be deleted | api-writes | open |
