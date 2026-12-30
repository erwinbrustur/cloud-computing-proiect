const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

// Before the app is loaded: without the emulator, a key in the environment
// would make these tests write to the real project (TEST-4).
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "run the tests with `npm test`, which starts the emulator");
process.env.GCLOUD_PROJECT = "demo-auctions-test";

const { createApp } = require("../src/app");
const { db } = require("../src/firestore");

const HOUR = 60 * 60 * 1000;
const now = Date.now();

function auction(categoryId, categoryName, endsAt) {
  return {
    title: "Ceas de buzunar",
    description: "Din 1920",
    categoryId,
    categoryName,
    sellerId: "user-1",
    sellerName: "Ana",
    startPrice: 100000,
    currentPrice: 123450,
    bidCount: 3,
    endsAt,
  };
}

const bookEndsAt = new Date(now + HOUR);

let server;
let baseUrl;

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() };
}

before(async () => {
  const batch = db.batch();
  batch.set(db.doc("categories/mobila"), { name: "Mobilă" });
  batch.set(db.doc("categories/imbracaminte"), { name: "Îmbrăcăminte" });
  batch.set(db.doc("categories/ceasuri"), { name: "Ceasuri" });

  batch.set(db.doc("auctions/carte-activa"), auction("carti", "Cărți", bookEndsAt));
  batch.set(db.doc("auctions/carte-incheiata"), auction("carti", "Cărți", new Date(now - HOUR)));
  for (let i = 1; i <= 13; i++) {
    // The 12th and the 13th end at the same moment, on both sides of the page border.
    const endsAt = new Date(now + (1 + Math.min(i, 12)) * HOUR);
    batch.set(db.doc(`auctions/ceas-${i}`), auction("ceasuri", "Ceasuri", endsAt));
  }
  await batch.commit();

  server = createApp({ log: () => {} }).listen(0); // port 0: the system picks a free port
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(async () => {
  server?.close(); // `before` may have failed
  // Closes the connection, so that the test process can end.
  await db.terminate();
});

test("GET /api/categories without a token returns the categories in Romanian alphabetical order", async () => {
  const { status, body } = await getJson("/api/categories");

  assert.equal(status, 200);
  assert.deepEqual(body, [
    { id: "ceasuri", name: "Ceasuri" },
    { id: "imbracaminte", name: "Îmbrăcăminte" },
    { id: "mobila", name: "Mobilă" },
  ]);
});

test("GET /api/auctions without a token returns only active auctions, ending soonest first", async () => {
  const { status, body } = await getJson("/api/auctions");

  assert.equal(status, 200);
  assert.deepEqual(body.auctions[0], {
    id: "carte-activa",
    title: "Ceas de buzunar",
    imageUrl: null,
    categoryId: "carti",
    categoryName: "Cărți",
    currentPrice: 123450,
    bidCount: 3,
    endsAt: bookEndsAt.toISOString(),
  });
  const endDates = body.auctions.map((item) => item.endsAt);
  assert.deepEqual(endDates, endDates.toSorted()); // ISO dates sort as text
  assert.ok(!body.auctions.some((item) => item.id === "carte-incheiata"));
});

test("GET /api/auctions?categoryId= returns only the active auctions of that category", async () => {
  const books = await getJson("/api/auctions?categoryId=carti");
  assert.equal(books.status, 200);
  assert.deepEqual(books.body.auctions.map((item) => item.id), ["carte-activa"]);

  const unknown = await getJson("/api/auctions?categoryId=necunoscuta");
  assert.equal(unknown.status, 200);
  assert.deepEqual(unknown.body, { auctions: [], nextCursor: null });
});

test("GET /api/auctions returns pages of 12, with no auction repeated or missing", async () => {
  const first = (await getJson("/api/auctions?categoryId=ceasuri")).body;
  const second = (await getJson(`/api/auctions?categoryId=ceasuri&cursor=${first.nextCursor}`)).body;

  assert.equal(first.auctions.length, 12);
  assert.equal(second.auctions.length, 1);
  const ids = [...first.auctions, ...second.auctions].map((item) => item.id);
  assert.equal(new Set(ids).size, 13);
  assert.equal(second.nextCursor, null);
});

test("GET /api/auctions with an invalid category or cursor returns 400 with a Romanian message", async () => {
  const repeated = await getJson("/api/auctions?categoryId=carti&categoryId=ceasuri");
  assert.equal(repeated.status, 400);
  assert.deepEqual(repeated.body, { error: "Categoria nu este validă" });

  // An unknown auction, and a path that would lead to a bid.
  for (const cursor of ["necunoscuta", "a/bids/b"]) {
    const { status, body } = await getJson(`/api/auctions?cursor=${cursor}`);
    assert.equal(status, 400, cursor);
    assert.deepEqual(body, { error: "Pagina cerută nu există" }, cursor);
  }
});
