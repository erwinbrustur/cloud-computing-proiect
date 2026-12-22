# Known issues

Bugs and limitations that are known but not fixed. Each item names the task in which it was found.

| ID | Description | Severity | Found in | Status |
| --- | --- | --- | --- | --- |
| KI-api-foundation-1 | A request the client aborts before the response finishes is not logged, because the request logger listens to `finish` | low | api-foundation | open |
| KI-web-foundation-1 | If the window grows to 840 px or more with the menu open, the menu is open again when the window becomes narrow (TD-web-foundation-F1) | low | web-foundation | open |
| KI-web-foundation-2 | The "Meniu" button does not tell screen readers whether the menu is open (TD-web-foundation-F2) | low | web-foundation | open |
| KI-web-foundation-3 | `npm ci` in `web/` reports 5 moderate vulnerabilities, all through `@vue/test-utils` (development only); the fix npm offers downgrades it to 2.4.11 | low | web-foundation | open |
