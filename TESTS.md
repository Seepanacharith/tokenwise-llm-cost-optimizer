# Tests

Run `npm test` (compiles TypeScript and runs Node test runner); `npm run lint` runs ESLint and `npm run typecheck` checks strict domain types. December 18 local run: 48 tests passed, 0 failed; lint and strict type-check passed. Live third-party endpoints deliberately disabled in tests.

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

tests/browser.mjs runs at 1366 and 360 CSS pixels. It checks first render, keyboard skip focus and Enter activation, example, move/add/remove, valid reload, incomplete input, disabled AI, manual calculation, horizontal overflow, new-context public URL, simulated AI review, inference markers, legacy ID migration and corrupt storage. It runs axe WCAG 2.0 and 2.1 A/AA rules on the form and results. Both widths passed on December 16. December 17 rerun was blocked before launch: system Chromium executable was missing and Playwright download returned HTTP 403; December 17 GitHub CI subsequently passed, including the browser suite: https://github.com/Seepanacharith/tokenwise-llm-cost-optimizer/actions/runs/50016551375. December 18 adds delayed/stale and malformed AI browser cases; the initial December 18 CI run passed. Set SCREENSHOTS=1 to refresh the README images.

## AI transport, HTTP and budget regressions (December 18)

| File | Test |
|---|---|
| tests/intake.test.mjs | Strict request shape, system/user separation, fixed endpoint, no tools or streaming, reservation before outbound transport |
| tests/intake.test.mjs | Multi-workload response preserves explicit zero values and per-line markers |
| tests/intake.test.mjs | Explicit manual status accepted as safe 422, inconsistent status rejected |
| tests/intake.test.mjs | Rejects extra keys/PII, unknown IDs, bounds, numeric strings, duplicate/unknown/misaligned markers and line counts |
| tests/intake.test.mjs | Rejects invalid JSON, truncation, refusal, tool calls, missing choices and oversized content |
| tests/intake.test.mjs | Missing credentials and invalid descriptions reserve nothing |
| tests/intake.test.mjs | Rate limit, exhausted budget and unavailable DB block network transport |
| tests/intake.test.mjs | Upstream network errors, HTTP rejection and invalid bodies hold reservations without retries |
| tests/intake.test.mjs | Real AbortSignal deadline against a slow mocked transport; one reservation retained |
| tests/intake.test.mjs | Conservative price/context bound rejects a hypothetical unsafe registry change |
| tests/intake.test.mjs | Exactly 100 reservations at $0.05; 101st rejected and next UTC day resets |
| tests/intake.test.mjs | Eight independent child processes contend for a shared SQLite ledger, 100/160 accepted, reopen cannot reset cap |
| tests/intake-http.test.mjs | Actual HTTP route: valid mocked provider response, no raw text, input/Content-Type/origin validation |
| tests/intake-http.test.mjs | Actual HTTP route: manual status 422 and generic error responses |
| tests/intake-http.test.mjs | Actual HTTP route: 16th valid attempt blocked even with forged forwarding header; invalid input does not consume slot |

The mock provider is loaded only by the test fixture using Node --import; it cannot contact the external provider, and the Dockerfile excludes it. A dedicated live credential has not been configured. Still required are a real external call, production reverse proxy and persistent-volume verification, full keyboard and screen reader review, deployed Lighthouse and social crawler verification.

Run npm test for both tests in tests/leads.test.mjs. The first checks the displayed cent boundaries around $50 and $1,000. The second uses a temporary database and tests/mock-mail.mjs to check concurrent submissions, private consent, rejected mismatched offers, public snapshot isolation and simulated mail success and failure.

## December 20 release smoke tests

Run `npm run smoke -- https://your-domain.example/` against an actual HTTPS deployment. Add a valid public report ID as the second argument to check share metadata, JSON and PNG. The script performs read-only requests and fails on missing security headers or invalid report assets. `tests/smoke.test.mjs` checks the command against a local temporary server, a generated public report, invalid IDs and insecure external origins. A local pass does not establish public deployment or third-party integrations.
