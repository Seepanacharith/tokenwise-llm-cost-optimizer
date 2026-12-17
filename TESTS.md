# Tests

Run `npm test` (compiles TypeScript and runs Node test runner); `npm run lint` runs ESLint and `npm run typecheck` checks strict domain types. December 17 local run: 31 tests passed, 0 failed; lint and strict type-check passed. Live third-party endpoints deliberately disabled in tests.

| File | Test |
|---|---|
| tests/engine.test.mjs | Baseline arithmetic |
| tests/engine.test.mjs | Marginal levers reconcile across all 19 models |
| tests/engine.test.mjs | Frontier floor enforced on alternatives |
| tests/engine.test.mjs | Zero requests |
| tests/engine.test.mjs | Batch and cache partition |
| tests/engine.test.mjs | Cache prefix threshold |
| tests/engine.test.mjs | Annual/commitment reconciliation |
| tests/engine.test.mjs | Numeric validation |
| tests/engine.test.mjs | Invalid model rejection |
| tests/engine.test.mjs | Valid intake, inferred fields, stripping |
| tests/engine.test.mjs | Invalid inference markers |
| tests/engine.test.mjs | Missing inference markers |
| tests/engine.test.mjs | Wrong numeric type in intake |
| tests/engine.test.mjs | Multi-line aggregation and privacy |
| tests/engine.test.mjs | Efficient setup nonnegative savings |
| tests/server.test.mjs | Landing and security headers |
| tests/server.test.mjs | Report validation and storage |
| tests/server.test.mjs | OG metadata and PNG dimensions/signature |
| tests/server.test.mjs | Private lead data separation and disabled email |
| tests/server.test.mjs | AI disabled fallback / consent |
| tests/server.test.mjs | Unknown assets and reports rejected |
| tests/engine.test.mjs | Numeric and line limits, missing fields, invalid task and quality |
| tests/pricing.test.mjs | Unique model IDs, provider coverage and every enabled price against the dated ledger |
| tests/engine.test.mjs | Hand-calculated cache reads/writes and disjoint batch ($6,800 baseline, $1,908.48 cache, $1,020 batch, $3,871.52 total) |
| tests/engine.test.mjs | OpenAI/Claude prefix boundaries, one-call cold cache and fully batched workloads |
| tests/engine.test.mjs | Gemini trailing token reserve and disabled storage-priced cache |
| tests/engine.test.mjs | Incompatible current model is only baseline when compatible migrations cost more |
| tests/engine.test.mjs | Incompatible current model can migrate to compatible, cheaper option |
| tests/engine.test.mjs | Routing compared to already optimized current model; frontier and coding cannot route |
| tests/engine.test.mjs | Independent context/output limits and all form maxima |
| tests/engine.test.mjs | All 342 model/task/quality combinations: eligibility, preview exclusion, lever reconciliation |

## Chromium walkthrough

Use system Chromium at /usr/bin/chromium, set CHROMIUM_PATH to the browser executable, or run `npx playwright install chromium`. Run `npm run test:browser`. Both suites use tests/fixture.mjs for a temporary SQLite database and a local server with service keys disabled.

tests/browser.mjs runs at 1366 and 360 CSS pixels. It checks first render, keyboard skip focus and Enter activation, example, move/add/remove, valid reload, incomplete input, disabled AI, manual calculation, horizontal overflow, new-context public URL, simulated AI review, inference markers, legacy ID migration and corrupt storage. It runs axe WCAG 2.0 and 2.1 A/AA rules on the form and results. Both widths passed on December 16. December 17 rerun was blocked before launch: system Chromium executable was missing and Playwright download returned HTTP 403; the browser suite still needs a successful CI run. Set SCREENSHOTS=1 to refresh the README images.

Still required are real external calls, timeouts, concurrency, reverse proxy, production persistence, full keyboard and screen reader review, deployed Lighthouse and social crawler verification.
