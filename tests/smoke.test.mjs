import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { start, stop } from "./fixture.mjs";

test("read-only smoke validates local deployment and public report", async (t) => {
  const base = await start();
  t.after(stop);
  const check = (...args) => spawnSync(process.execPath, ["scripts/smoke.mjs", ...args], { encoding: "utf8" });
  const ok = check(base + "/");
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /smoke checks passed/);
  const line = { model:"gpt-6.3-astra",requests:1000,input:6000,output:500,task:"chat",quality:"good enough is fine",prefix:0,batch:0 };
  const created = await fetch(base + "/api/reports", { method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lines:[line]}) });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const report = check(base + "/", id);
  assert.equal(report.status, 0, report.stderr);
  assert.match(report.stdout, /social preview: PASS/);
  const bad = check(base + "/", "bad-id");
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Invalid report ID/);
});
test("smoke refuses insecure public origins and missing URL", () => {
  const run = (...args) => spawnSync(process.execPath, ["scripts/smoke.mjs", ...args], { encoding:"utf8",env:{...process.env,APP_BASE_URL:""} });
  assert.equal(run().status, 2);
  const insecure = run("http://example.com/");
  assert.equal(insecure.status, 1);
  assert.match(insecure.stderr, /HTTPS origin/);
});
