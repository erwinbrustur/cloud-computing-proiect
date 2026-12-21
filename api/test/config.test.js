const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { readConfig } = require("../src/config");

test("readConfig uses port 3000 without PORT and the given port otherwise", () => {
  assert.equal(readConfig({}).port, 3000);
  assert.equal(readConfig({ PORT: "8080" }).port, 8080);
});

test("readConfig rejects a PORT that is not a number, naming PORT", () => {
  assert.throws(() => readConfig({ PORT: "abc" }), /PORT/);
});

test("the API exits with an error naming PORT when PORT is invalid", () => {
  const result = spawnSync(process.execPath, ["src/server.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: "abc" },
    encoding: "utf8",
    timeout: 5000, // fails instead of hanging if the server starts anyway
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /PORT/);
});
