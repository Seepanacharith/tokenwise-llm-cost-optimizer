import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { start, stop } from "./fixture.mjs";
let base;
before(async () => { base = await start({ mockProvider: true }); });
after(stop);
const post = (description, headers = {}) => fetch(base + "/api/intake", {
  method: "POST", headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify({ description }),
});
test("HTTP intake validates input, origin, then routes successful provider response without exposing raw text", async () => {
  assert.equal((await post(" ")).status, 400);
  assert.equal((await post("a".repeat(4001))).status, 400);
  assert.equal((await post("workload", { origin: "https://unrelated.example" })).status, 403);
  assert.equal((await post("workload", { "Content-Type": "text/plain" })).status, 415);
  const r = await post("1000 support chats per day using GPT-6.2 Sol; sample private@example.com");
  assert.equal(r.status, 200);
  const payload = await r.json();
  assert.deepEqual(Object.keys(payload).sort(), ["inferred", "lines"]);
  assert.equal(payload.lines[0].requests, 30000);
  assert.ok(payload.inferred[0].includes("requests"));
  assert.ok(!JSON.stringify(payload).includes("private@example.com"));
});
test("HTTP intake gives explicit manual fallback and sanitizes provider errors", async () => {
  const manual = await post("fixture: manual");
  assert.equal(manual.status, 422);
  assert.match((await manual.json()).error, /manual input/);
  for (const description of ["fixture: invalid", "fixture: provider error"]) {
    const r = await post(description);
    assert.equal(r.status, 503);
    assert.equal((await r.json()).error, "AI intake failed or returned invalid fields.");
  }
});
test("HTTP per-IP rate limit rejects the 16th valid attempt; invalid input consumes no slot", async () => {
  // Four provider attempts in the preceding tests (one success, three failures).
  for (let i = 0; i < 11; i++)
    assert.equal((await post("support workload")).status, 200);
  const blocked = await post("support workload", { "x-forwarded-for": "203.0.113.12" });
  assert.equal(blocked.status, 429);
  assert.match((await blocked.json()).error, /Daily request limit/);
});
