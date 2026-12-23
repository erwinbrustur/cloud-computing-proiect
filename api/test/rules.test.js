// Checks firestore.rules, the file that is deployed, with the client SDK on the emulator (SEC-12).
const { test, before, after } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { initializeTestEnvironment, assertFails } = require("@firebase/rules-unit-testing");

let testEnv;

before(async () => {
  const rules = fs.readFileSync(path.join(__dirname, "../../firestore.rules"), "utf8");
  // The emulator address comes from FIRESTORE_EMULATOR_HOST, set by `npm test`.
  testEnv = await initializeTestEnvironment({ projectId: "demo-rules-test", firestore: { rules } });
});

// `before` may have failed, for example without an emulator.
after(() => testEnv?.cleanup());

async function assertAllDenied(db) {
  await assertFails(db.doc("auctions/a1").get());
  await assertFails(db.collection("auctions").get());
  await assertFails(db.doc("auctions/a1").set({ title: "Ceas" }));
}

test("a signed-out client cannot get, list or write auctions", async () => {
  await assertAllDenied(testEnv.unauthenticatedContext().firestore());
});

test("a signed-in client cannot get, list or write auctions", async () => {
  await assertAllDenied(testEnv.authenticatedContext("user-1").firestore());
});
