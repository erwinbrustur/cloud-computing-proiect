# Testing standards

Scope: automated and manual tests, in `api/` and `web/`. Rule IDs (`TEST-<n>`) are cited in plans, critiques and reviews. The rules come from the PWCC course: [Express](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/express) ("Testarea API-ului") and [REST APIs](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/api-rest) ("Testarea unui API din terminal"), adapted to this project.

## TEST-1. node:test for the API, Vitest for the web app

API tests use the built-in `node:test`, `node:assert/strict` and `fetch`, in `api/test/*.test.js`; `npm --prefix api test` runs `node --test`. Web tests use Vitest and Vue Test Utils, as create-vue sets them up, next to the code they test (`*.spec.js`). No other test framework.

## TEST-2. HTTP tests start the app on a free port

```javascript
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

let server;
let baseUrl;

before(async () => {
  server = createApp(/* test configuration */).listen(0); // port 0: the system picks a free port
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());
```

## TEST-3. Essential tests only

For each requirement: the success path, and the error cases that protect security or data (401, 403, 409, invalid input that would corrupt data). No exhaustive input matrices; one test per behavior.

## TEST-4. Independent tests

Every test file uses its own data (a separate emulator project id, cleared before the tests) and does not depend on the order of the tests. Test data never touches development or production data.

## TEST-5. No real external services

Firestore tests run on the Firestore emulator (`FIRESTORE_EMULATOR_HOST`); token verification in API tests is replaced by a fake in the test setup or runs on the Authentication emulator. Web tests replace the API with a fake. Tests do not call services on the Internet.

## TEST-6. Test names describe behavior

`"POST /api/auctions/:id/bids below the minimum returns 409"`, not `"test 3"`.

## TEST-7. Existing tests keep passing

A task never deletes or weakens an existing test to make the suite pass. A test changes only when its requirement changed, and the plan says so.

## TEST-8. Manual tests are repeatable

Manual requests for an endpoint are kept in the repository, as curl commands in `README.md` or in an API collection (for example `api/requests.http` or Postman), so that anyone can run them again.
