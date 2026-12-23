const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { readConfig, readFirestoreConfig } = require("../src/config");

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

test("readFirestoreConfig uses the emulator at the default address without settings", () => {
  assert.deepEqual(readFirestoreConfig({}), {
    emulatorHost: "127.0.0.1:8080",
    projectId: "demo-licitatii-live",
  });
});

test("readFirestoreConfig uses the real project when only a key path is set", () => {
  assert.deepEqual(readFirestoreConfig({ GOOGLE_APPLICATION_CREDENTIALS: "C:/keys/api.json" }), {
    keyPath: "C:/keys/api.json",
  });
});

test("readFirestoreConfig uses the emulator when both are set, so tests never reach real data", () => {
  const config = readFirestoreConfig({
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:9090",
    GOOGLE_APPLICATION_CREDENTIALS: "C:/keys/api.json",
  });

  assert.equal(config.emulatorHost, "127.0.0.1:9090");
  assert.equal(config.keyPath, undefined);
});
