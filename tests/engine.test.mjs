import test from "node:test";
import assert from "node:assert/strict";
import { models } from "../public/lib/registry.js";
import {
  baseline,
  optimize,
  report,
  validate,
  validateIntake,
} from "../public/lib/engine.js";
const w = {
  model: models[0].id,
  requests: 100000,
  input: 6000,
  output: 500,
  task: "classification/extraction",
  quality: "cheapest that works",
  prefix: 80,
  batch: 30,
};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
test("baseline arithmetic", () => near(baseline(w, models[0]), 6800));
test("all marginal savings reconcile; no double counting", () => {
  for (const m of models) {
    const r = optimize({ ...w, model: m.id });
    near(
      Object.values(r.levers).reduce((a, b) => a + b, 0),
      r.savings,
    );
    assert.ok(r.after <= r.before);
  }
});
test("frontier recommendations stay in tier 3", () => {
  const r = optimize({ ...w, quality: "must stay frontier" });
  assert.ok(r.alternatives.every((a) => a.tier === 3));
  assert.equal(r.routingOption, null);
});
test("zero requests have zero savings", () => {
  const r = report([{ ...w, requests: 0 }]);
  assert.equal(r.savings, 0);
  assert.equal(r.after, 0);
});
test("batch and cache never double count same request", () => {
  const r = optimize({ ...w, quality: "must stay frontier", batch: 100 });
  assert.equal(r.levers.cache, 0);
});
test("prefix below conservative min gives zero cache savings", () =>
  assert.equal(optimize({ ...w, input: 1000, prefix: 100 }).levers.cache, 0));
test("annual and commitment separately reconcile", () => {
  const r = report([w, w]);
  near(r.annual, r.savings * 12);
  near(r.withCommitment + r.commitment, r.after);
});
test("negative or fractional numeric fields rejected", () => {
  for (const n of [-1, 1.1, Infinity, NaN])
    assert.throws(() => validate([{ ...w, requests: n }]));
});
test("invalid model rejected", () =>
  assert.throws(() => validate([{ ...w, model: "invented" }])));
test("valid intake preserves inferred fields and strips extraneous keys", () => {
  const r = validateIntake({
    lines: [{ ...w, email: "private@example.com" }],
    inferred: [["input"]],
  });
  assert.deepEqual(r.inferred, [["input"]]);
  assert.ok(!("email" in r.lines[0]));
});
test("invalid intake marker rejected", () =>
  assert.throws(() => validateIntake({ lines: [w], inferred: [["secret"]] })));
test("missing intake markers rejected", () =>
  assert.throws(() => validateIntake({ lines: [w], inferred: [] })));
test("malformed JSON-shaped payload rejected", () =>
  assert.throws(() =>
    validateIntake({ lines: [{ ...w, requests: "1000" }], inferred: [[]] }),
  ));
test("multiline report strips private inputs and sums totals", () => {
  const r = report([{ ...w, email: "private@example.com" }, w]);
  assert.ok(!JSON.stringify(r).includes("private@example.com"));
  near(r.before, r.lines[0].before + r.lines[1].before);
});
test("no negative savings for low-cost already efficient model", () => {
  const r = optimize({ ...w, model: "ministral-3b-2512", prefix: 0, batch: 0 });
  near(r.savings, 0);
});

test("manual input accepts documented boundaries and rejects invalid values", () => {
  const limits = {
    requests: [0, 1e9],
    input: [1, 16000],
    output: [0, 8000],
    prefix: [0, 100],
    batch: [0, 100],
  };
  for (const [key, [lo, hi]] of Object.entries(limits)) {
    for (const n of [lo, hi])
      assert.equal(validate([{ ...w, [key]: n }])[0][key], n);
    for (const n of [lo - 1, hi + 1, null, 1.5, "", undefined])
      assert.throws(() => validate([{ ...w, [key]: n }]));
  }
  for (const key of ["task", "quality", "model"])
    assert.throws(() => validate([{ ...w, [key]: "unknown" }]));
  for (const count of [0, 13])
    assert.throws(() => validate(Array(count).fill(w)));
  assert.equal(validate(Array(12).fill(w)).length, 12);
});
