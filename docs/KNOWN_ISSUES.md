# Known issues

Bugs and limitations that are known but not fixed. Each item names the task in which it was found.

| ID | Description | Severity | Found in | Status |
| --- | --- | --- | --- | --- |
| KI-api-foundation-1 | A request the client aborts before the response finishes is not logged, because the request logger listens to `finish` | low | api-foundation | open |
| KI-web-foundation-1 | If the window grows to 840 px or more with the menu open, the menu is open again when the window becomes narrow (TD-web-foundation-F1) | low | web-foundation | open |
| KI-web-foundation-2 | The "Meniu" button does not tell screen readers whether the menu is open (TD-web-foundation-F2) | low | web-foundation | open |
| KI-web-foundation-3 | `npm ci` in `web/` reports 5 moderate vulnerabilities, all through `@vue/test-utils` (development only); the fix npm offers downgrades it to 2.4.11 | low | web-foundation | open |
| KI-firestore-setup-1 | If the file in `GOOGLE_APPLICATION_CREDENTIALS` is JSON but not a service account key, the API stops with an error that names neither the setting nor the path (TD-firestore-setup-F1) | low | firestore-setup | open |
| KI-firestore-setup-2 | `npm --prefix api test` fails while the development emulator runs, because both use port 8080; stop the emulator first | low | firestore-setup | open |
| KI-firestore-setup-3 | `firebase-tools` stays at version 15 until JDK 25 is installed, and prints a Java warning at every run | low | firestore-setup | open |
| KI-firestore-setup-4 | `npm ci` in `api/` reports 20 vulnerabilities (14 moderate, 6 high), none in the runtime dependencies (`npm audit --omit=dev` reports 0) | low | firestore-setup | open |
| KI-firestore-setup-5 | The first query to the real project prints a deprecation warning about the `credentials` option, which `api/src` does not set | low | firestore-setup | open |
| KI-auctions-read-1 | When only the request for categories fails, the next load of auctions clears its message, and the filters stay missing until a refresh (TD-auctions-read-F1) | low | auctions-read | open |
| KI-auctions-read-2 | If the last auction shown is deleted before "Încarcă mai multe" is pressed, every new try gets a 400 until a refresh; not possible until auctions can be deleted (TD-auctions-read-F2) | low | auctions-read | open |
