# Development log

[BUILD_LOG.md](BUILD_LOG.md) contains the dated entries required by the brief. This companion records reproducible development evidence for the submission form.

## 2026-12-16 IST

- The public repository had no refs on inspection. Running npm install before the source arrived returned ENOENT for package.json. The supplied tokenwise-v2 ZIP contained the starter, compiled JS and draft documents, without a lockfile. No prior commit history was available.
- Node v24.22.3, npm 11.19.1. With the unchanged source, npm install added one package. The syntax check, TypeScript check, 21/21 tests and build passed. npm start served the app. The browser restored two example rows after a normal reload, handled disabled AI and created a share link. Clearing requests and reloading reduced the count from two to one.
- The empty number became NaN, serialized as null, then failed validation of the entire saved list. The form now checks the complete list before writing, explains when changes cannot be saved, and restores the last valid snapshot. The regression test changes requests to 12,345, reloads, clears the field and reloads again. Both rows and 12,345 must survive.
- The pricing review used official pages linked in [PRICING_SOURCES.md](PRICING_SOURCES.md). The regression test checks registry/document consistency. It does not detect future provider changes.
- [Tests and commands](TESTS.md) and [requirement evidence](docs/REQUIREMENTS.md) distinguish local checks from live work. Screenshots use example workloads without customer data.

## 2026-12-17 IST

- Retrieved the public main source, installed the committed lockfile with npm ci and ran Node v24.24.0. Existing 23 Node tests still passed after the engine update.
- Rechecked official provider model and caching documentation, not all price rates again. [PRICING_SOURCES.md](PRICING_SOURCES.md) records the eligibility sources and assumptions. Registry prices remain as checked December 16.
- Quality exclusion was previously applied to alternative candidates but not the current-model fallback. A low-cost model used for an excluded task could be offered discounted spend. The baseline-only state makes that trade-off explicit now and preserves nonnegative savings.
- Routing options previously compared against the list-price baseline; they now must beat the optimized current-model scenario. The 30% split is hypothetical and requires a workload-specific evaluation before deployment.
- Hand-calculated scenario: 100,000 GPT-6.3 Astra requests, 6,000 input and 500 output tokens, 80% repeated input, 30% batch. List cost $6,800. 70,000 interactive requests, assumed 56,000 hits and 14,000 misses, 4,800 cacheable tokens. Cache savings = 4,800 × (56,000 × ($8 − $0.40) − 14,000 × ($10 − $8)) / 1,000,000 = $1,908.48. Batch saves $1,020. Remaining monthly cost $3,871.52. No overlap.
- Lint, type-check and 31/31 automated Node tests passed. Chromium browser suite was attempted but unavailable: /usr/lib/chromium/chromium was missing, and Playwright's download received HTTP 403. No claim of a new browser pass. Remote CI will be checked separately.
