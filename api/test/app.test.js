const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createApp } = require("../src/app");

async function start(app) {
  const server = app.listen(0); // port 0: the system picks a free port
  await once(server, "listening");
  return { server, baseUrl: `http://localhost:${server.address().port}` };
}

let server;
let baseUrl;

before(async () => {
  ({ server, baseUrl } = await start(createApp({ log: () => {} })));
});

after(() => server.close());

test("GET /api/health returns 200 and status ok", async () => {
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("GET on an unknown route returns 404 in the standard error format", async () => {
  const response = await fetch(`${baseUrl}/api/missing`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Ruta GET /api/missing nu există" });
});

test("a body that is not valid JSON returns 400 with a Romanian message", async () => {
  const response = await fetch(`${baseUrl}/api/missing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{bad",
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Corpul cererii nu este un JSON valid" });
});

test("every request is logged in one line without the query string", async () => {
  // The line is written on "finish", which may come after fetch resolves.
  let resolveLine;
  const logged = new Promise((resolve) => {
    resolveLine = resolve;
  });
  const own = await start(createApp({ log: (line) => resolveLine(line) }));

  try {
    await fetch(`${own.baseUrl}/api/health?token=x`);
    assert.match(await logged, /^GET \/api\/health 200 \d+ms$/);
  } finally {
    own.server.close();
  }
});

test("responses carry security headers, also for unknown routes", async () => {
  for (const path of ["/api/health", "/api/missing"]) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff", path);
  }
});
