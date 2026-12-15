import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { models, checked } from "../public/lib/registry.js";
test("all registry prices and enabled discounts match the dated source ledger", () => {
  const doc = readFileSync("PRICING_SOURCES.md", "utf8");
  assert.equal(new Set(models.map((m) => m.id)).size, models.length);
  const counts = Object.groupBy(models, (m) => m.provider);
  assert.equal(Object.keys(counts).length, 6);
  for (const [name, list] of Object.entries(counts))
    assert.ok(list.length >= (name === "DeepSeek" ? 2 : 3));
  for (const m of models) {
    const entry = doc
      .split("\n- ")
      .find((row) => row.startsWith(m.label + " (" + m.id + ")"));
    assert.ok(entry, m.id);
    const check = (price) =>
      assert.ok(
        entry.includes(
          price + " per 1M tokens — " + m.source + " — checked " + checked,
        ),
        m.id + " " + price,
      );
    check("input $" + m.input + " / output $" + m.output);
    if (m.batch)
      check(
        "Batch: input $" +
          m.input * m.batch +
          " / output $" +
          m.output * m.batch,
      );
    if (m.read)
      check(
        "Prompt caching: read $" +
          m.read +
          (m.write
            ? "; write $" + m.write
            : "; miss assumed at normal input rate"),
      );
  }
});
