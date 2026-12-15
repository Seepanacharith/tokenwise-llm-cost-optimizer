import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { start, stop } from "./fixture.mjs";
let base;
before(async () => {
  base = await start();
});
after(stop);
let id;
const line = {
  model: "gpt-6.3-astra",
  requests: 100000,
  input: 6000,
  output: 500,
  task: "chat",
  quality: "good enough is fine",
  prefix: 80,
  batch: 30,
};
const post = (path, data) =>
  fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
test("landing and client script served with security headers", async () => {
  const r = await fetch(base);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /TokenWise/);
  assert.ok(r.headers.get("content-security-policy"));
  assert.equal((await fetch(base + "/app.js")).status, 200);
});
test("report endpoint validates and creates sanitized snapshot", async () => {
  const bad = await post("/api/reports", { lines: [{ ...line, input: -1 }] });
  assert.equal(bad.status, 400);
  const r = await post("/api/reports", {
    lines: [{ ...line, email: "secret@example.com" }],
  });
  assert.equal(r.status, 201);
  id = (await r.json()).id;
  const got = await fetch(base + "/api/reports/" + id);
  const txt = await got.text();
  assert.equal(got.status, 200);
  assert.ok(!txt.includes("secret@example.com"));
  assert.ok(JSON.parse(txt).before > 0);
});
test("public report embeds metadata and generates PNG", async () => {
  assert.ok(id);
  const r = await fetch(base + "/r/" + id);
  assert.match(await r.text(), /og:image/);
  const png = await fetch(base + "/og/" + id + ".png");
  assert.equal(png.headers.get("content-type"), "image/png");
  const bytes = Buffer.from(await png.arrayBuffer());
  assert.deepEqual(
    [...bytes.subarray(0, 8)],
    [137, 80, 78, 71, 13, 10, 26, 10],
  );
  assert.equal(bytes.readUInt32BE(16), 1200);
  assert.equal(bytes.readUInt32BE(20), 630);
});
test("private lead data remains absent from public report; email disabled is explicit", async () => {
  const r = await post("/api/leads", {
    id,
    email: "private@example.com",
    company: "SecretCo",
    consent: "on",
  });
  assert.equal(r.status, 200);
  assert.match((await r.json()).message, /not configured/);
  const txt = await (await fetch(base + "/api/reports/" + id)).text();
  assert.ok(!txt.includes("private@example.com"));
  assert.ok(!txt.includes("SecretCo"));
});
test("AI disabled gracefully; missing consent rejected", async () => {
  assert.equal(
    (await post("/api/intake", { description: "example" })).status,
    503,
  );
  assert.equal(
    (await post("/api/leads", { id, email: "a@b.com" })).status,
    400,
  );
});
test("unknown asset or report rejected", async () => {
  assert.equal((await fetch(base + "/.env")).status, 404);
  assert.equal((await fetch(base + "/api/reports/not-real")).status, 404);
});
