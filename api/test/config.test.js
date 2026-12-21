const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readConfig } = require("../src/config");

test("readConfig uses port 3000 without PORT and the given port otherwise", () => {
  assert.equal(readConfig({}).port, 3000);
  assert.equal(readConfig({ PORT: "8080" }).port, 8080);
});

test("readConfig rejects a PORT that is not a number, naming PORT", () => {
  assert.throws(() => readConfig({ PORT: "abc" }), /PORT/);
});
