import test from "node:test";
import assert from "node:assert/strict";
import { models, fitsTokens, supportsTask } from "../public/lib/registry.js";
import {
  baseline,
  estimateModelCost,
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

const model = (id) => models.find((m) => m.id === id);
test("hand calculation: cache writes and reads do not overlap batch calls", () => {
  const r = estimateModelCost(w, model("gpt-6.3-astra"));
  near(r.plain, 6800);
  near(r.cache, 1908.48);
  near(r.batch, 1020);
  near(r.total, 3871.52);
});
test("provider-specific cache thresholds and cold misses", () => {
  const oa = model("gpt-6.3-astra"), claude = model("claude-sonnet-5-5");
  const x = { ...w, input: 1024, prefix: 100, batch: 0 };
  assert.equal(estimateModelCost({ ...x, input: 1023 }, oa).cache, 0);
  assert.ok(estimateModelCost(x, oa).cache > 0);
  assert.equal(estimateModelCost({ ...x, input: 511 }, claude).cache, 0);
  assert.ok(estimateModelCost({ ...x, input: 512 }, claude).cache > 0);
  assert.equal(estimateModelCost({ ...x, requests: 1 }, oa).cache, 0);
  assert.equal(estimateModelCost({ ...x, requests: 1 }, claude).cache, 0);
  assert.equal(estimateModelCost({ ...x, batch: 100 }, oa).cache, 0);
});
test("Gemini implicit cache reserves trailing input and uses no write fee", () => {
  const m = model("gemini-4-neon");
  const x = { ...w, input: 10000, output: 0, prefix: 100, batch: 0, requests: 10000 };
  near(estimateModelCost(x, m).cache, 181.26);
  assert.equal(estimateModelCost({ ...x, input: 6000 }, m).cache, 0);
  assert.equal(estimateModelCost(x, model("gemini-3.5-flash-lite")).cache, 0);
});
test("incompatible current model remains baseline only when eligible upgrades cost more", () => {
  const x = { ...w, model: "ministral-3b-2512", task: "chat", input: 1000,
    output: 100, prefix: 0, batch: 0 };
  const r = optimize(x);
  assert.equal(supportsTask(model(x.model), x.task), false);
  assert.equal(r.qualityWarning, true);
  assert.equal(r.qualityCompatible, false);
  assert.equal(r.savings, 0);
  assert.equal(r.before, r.after);
  assert.match(r.recommendation, /baseline only/);
  assert.ok(r.alternatives.every((a) => a.model !== model(x.model).label));
});
test("incompatible current model can migrate to a cheaper quality-compatible option", () => {
  const x = { ...w, model: "gemini-3.5-flash-lite", task: "code generation", quality: "good enough is fine", prefix: 0, batch: 0 };
  const r = optimize(x);
  assert.equal(r.qualityWarning, true);
  assert.equal(r.qualityCompatible, true);
  assert.ok(r.savings > 0);
  assert.equal(r.kind, "Model substitution");
});
test("routing is a real improvement over optimized current cost, not list price", () => {
  const x = { ...w, model: "gpt-6.3-astra", task: "chat", quality: "good enough is fine",
    input: 1000, output: 100, prefix: 0, batch: 0 };
  const r = optimize(x);
  assert.ok(r.routingOption);
  const other = models.find((m) => m.label === r.routingOption.model);
  near(r.routingOption.monthly, 0.7 * baseline(x, model(x.model)) + 0.3 * baseline(x, other));
  assert.ok(r.routingOption.monthly < estimateModelCost(x, model(x.model)).total);
  assert.equal(optimize({ ...x, quality: "must stay frontier" }).routingOption, null);
  assert.equal(optimize({ ...x, task: "code generation" }).routingOption, null);
});
test("context and output limits screen a candidate independently", () => {
  const m = model("openai/gpt-oss-20b");
  assert.ok(fitsTokens(m, 65536, 65536));
  assert.ok(!fitsTokens(m, 65537, 65536));
  assert.ok(!fitsTokens(m, 1, 65537));
  for (const item of models) assert.ok(fitsTokens(item, 16000, 8000), item.id);
});
test("eligible candidates exclude new preview migrations and respect task floors", () => {
  for (const current of models) {
    for (const task of ["chat", "classification/extraction", "summarisation", "code generation", "RAG/Q&A", "agentic/multi-step"]) {
      for (const quality of ["must stay frontier", "good enough is fine", "cheapest that works"]) {
        const x = { ...w, model: current.id, task, quality, input: 16000, output: 8000 };
        const r = optimize(x);
        assert.ok(r.alternatives.length <= 3);
        for (const a of r.alternatives) {
          const candidate = models.find((m) => m.label === a.model);
          assert.ok(supportsTask(candidate, task));
          assert.ok(!candidate.preview || candidate.id === current.id);
          assert.ok(fitsTokens(candidate, x.input, x.output));
          if (quality === "must stay frontier") assert.equal(a.tier, 3);
        }
        near(Object.values(r.levers).reduce((a,b)=>a+b,0), r.savings);
      }
    }
  }
});
