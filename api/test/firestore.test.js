const { test, after } = require("node:test");
const assert = require("node:assert/strict");

// Before the module is loaded: without the emulator, a key in the environment
// would make this test write to the real project (TEST-4).
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "run the tests with `npm test`, which starts the emulator");
process.env.GCLOUD_PROJECT = "demo-firestore-test";

const { db } = require("../src/firestore");

// Closes the connection, so that the test process can end.
after(() => db.terminate());

test("a document written through db is read back unchanged", async () => {
  const category = { name: "Ceasuri și bijuterii" };
  const ref = db.doc("categories/watches");

  await ref.set(category);
  const snapshot = await ref.get();

  assert.deepEqual(snapshot.data(), category);
});
