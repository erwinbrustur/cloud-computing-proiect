const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const express = require("express");
const { notFound, handleError } = require("../src/middleware/errors");

const thrownError = new Error("secret detail");
let server;
let baseUrl;

before(async () => {
  // A small app with a failing route, in front of the real error handlers.
  const app = express();
  app.get("/api/boom", () => {
    throw thrownError;
  });
  app.use(notFound);
  app.use(handleError);
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test("an unexpected error returns 500 without internal details and logs the error", async (t) => {
  const consoleError = t.mock.method(console, "error", () => {});

  const response = await fetch(`${baseUrl}/api/boom`);
  const text = await response.text();

  assert.equal(response.status, 500);
  assert.deepEqual(JSON.parse(text), { error: "Eroare internă a serverului" });
  assert.ok(!text.includes("secret detail"));
  assert.equal(consoleError.mock.callCount(), 1);
  assert.equal(consoleError.mock.calls[0].arguments[0], thrownError);
});
