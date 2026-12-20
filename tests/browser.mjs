import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { start, stop } from "./fixture.mjs";

let browser;
async function audit(page, label) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
    [],
    label,
  );
  console.log(label + " accessibility scan passed");
}
function capture(page, name) {
  if (process.env.SCREENSHOTS)
    return page.screenshot({ path: "docs/screenshots/" + name + ".png" });
}
try {
  const base = await start();
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  });
  for (const width of [1366, 360]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.setDefaultTimeout(8000);
    await page.goto(base);
    const requests = page.locator("[data-k=requests]").first();
    const count = () => page.locator("fieldset").count();
    const checkWidth = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "horizontal overflow at " + width,
      );
    await checkWidth();
    if (width === 1366) await capture(page, "calculator");
    await audit(page, "Form " + width);
    await page.keyboard.press("Tab");
    assert.equal(
      await page.locator(".skip").evaluate((t) => document.activeElement === t),
      true,
    );
    await page.locator("#example").press("Enter");
    assert.equal(await count(), 2);
    await page.reload();
    assert.equal(await count(), 2);
    await page.locator('[data-move="-1"]').last().click();
    assert.equal(await requests.inputValue(), "200000");
    await page.locator('[data-move="1"]').first().click();
    await page.click("#add");
    assert.equal(await count(), 3);
    await page.locator("[data-remove]").last().click();
    await requests.fill("12345");
    await page.reload();
    assert.equal(await requests.inputValue(), "12345");
    await requests.fill("");
    await page.click("#work-form [type=submit]");
    assert.equal(await page.isHidden("#result"), true);
    await page.reload();
    assert.equal(await count(), 2);
    assert.equal(await requests.inputValue(), "12345");
    await page.click("summary");
    await page.fill("#intake", "a support bot");
    await page.click("#extract");
    await page.getByText(/Please use the manual form/).waitFor();
    assert.equal(await requests.inputValue(), "12345");
    await page.click("summary");
    await page.evaluate(() =>
      document.querySelector("#workload").scrollIntoView(),
    );
    if (width === 1366) await capture(page, "workloads");
    if (width === 360) await capture(page, "mobile");
    await page.locator("#work-form [type=submit]").press("Enter");
    await page.waitForSelector("#result");
    await checkWidth();
    await page.evaluate(() =>
      document.querySelector("#result").scrollIntoView(),
    );
    if (width === 1366) await capture(page, "report");
    assert.match(await page.innerText("#report-content"), /Benchmark before switching|test task accuracy and latency|test accuracy and latency/);
    await audit(page, "Results " + width);
    await page.click("#share");
    const url = await page.locator("#share-status a").getAttribute("href");
    const visitor = await browser.newPage();
    await visitor.goto(url);
    await visitor.waitForSelector("#result");
    assert.equal(await visitor.isHidden("#share-area"), true);
    assert.match(await visitor.innerText("#report-content"), /12,345/);
    await visitor.close();
    const line = await page.evaluate(
      () => JSON.parse(localStorage.getItem("tokenwise.workloads.v1")).lines[0],
    );
    // A stale provider response must never overwrite edits to the manual form
    // or the description while extraction is in flight.
    await page.click("summary");
    let release, arrived;
    const gate = new Promise((resolve) => { release = resolve; });
    const started = new Promise((resolve) => { arrived = resolve; });
    await page.route("**/api/intake", async (route) => {
      arrived();
      await gate;
      await route.fulfill({ json: { lines: [{ ...line, requests: 999 }], inferred: [[]] } });
    });
    await page.click("#extract");
    await started;
    await page.fill("#intake", "updated support workload");
    release();
    await page.getByText(/Your edits were kept/).waitFor();
    assert.equal(await requests.inputValue(), "12345");
    await page.unroute("**/api/intake");
    await page.route("**/api/intake", (route) =>
      route.fulfill({ json: { lines: [{ ...line, input: -1 }], inferred: [[]] } }),
    );
    await page.click("#extract");
    await page.getByText(/Please use the manual form/).waitFor();
    assert.equal(await requests.inputValue(), "12345");
    await page.unroute("**/api/intake");
    await page.route("**/api/intake", (route) =>
      route.fulfill({ json: { lines: [line], inferred: [["input"]] } }),
    );
    await page.click("#extract");
    await page.waitForSelector(".inferred");
    assert.equal(await page.isHidden("#result"), true);
    await page.reload();
    assert.equal(await page.locator(".inferred").count(), 1);
    await page.fill("[data-k=input]", "100");
    assert.equal(await page.locator(".inferred").count(), 0);
    await page.evaluate(
      (w) =>
        localStorage.setItem(
          "tokenwise.workloads.v1",
          JSON.stringify([{ ...w, model: "ministral-3-3b" }]),
        ),
      line,
    );
    await page.reload();
    assert.equal(await page.inputValue("[data-k=model]"), "ministral-3b-2512");
    await page.evaluate(() =>
      localStorage.setItem("tokenwise.workloads.v1", "corrupt"),
    );
    await page.reload();
    assert.match(await page.innerText("#storage"), /Could not restore/);
    assert.equal(await count(), 1);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      "Workload, fallback, mock intake, storage and public sharing passed at " +
        width,
    );
  }
} finally {
  await browser?.close();
  await stop();
}
