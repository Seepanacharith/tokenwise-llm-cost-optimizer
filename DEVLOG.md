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

## 2026-12-18 IST

- Confirmed December 17 remote CI completed successfully: https://github.com/Seepanacharith/tokenwise-llm-cost-optimizer/actions/runs/50016551375.
- Checked Groq strict schema support, GPT-OSS 20B context/pricing and spend limit docs (sources in PROMPTS.md and ARCHITECTURE.md). No Groq API key was available. No live requests or claims of model accuracy.
- The old prompt requested invalid output when explicit values exceeded limits, contradicting the strict schema. Added status=manual with empty lists; accepted success requires aligned workload and marker arrays. Strict decoding is not semantic verification. Mocked realistic and injection-shaped fixtures test the transport/validation.
- Separated intake.mjs and ensured Docker runtime includes it. Added an explicit budget-bound guard, fail-closed ledger, response validation, 15-second production deadline, no redirects, retries or tools. Added a stale-description check to already existing revision protection.
- Re-ran original tests after refactor (31/31). Added 12 intake and ledger tests and three real local HTTP integration tests, using only a simulated provider. Eight processes contended for 160 reservations, exactly 100 were granted at $0.05, and reopened SQLite refused the next reservation. Tested abort using a 15 ms test-only deadline; production remains 15 seconds.
- Final local lint/type-check and 46/46 Node tests passed. The new stale-description and invalid-output browser cases are added to the CI browser suite. System Chromium is missing in this environment; December 17 remote browser run passed. No new local browser pass claimed.
- The day is December 18 in IST. The connector records commits in UTC; before 05:30 IST, the UTC date is December 17. Do not change timestamps. Ensure at least five distinct dates according to the brief's git command through genuine further work.

### December 18 follow-up

The initial CI run passed. Added separate, optional contact choices below $50 and above $1,000 in displayed monthly savings. The server checks the stored estimate and saves consent separately from the public snapshot. Only the first insert for a report and email attempts delivery. After provider failure users can still copy the link. Automatic retry and ongoing notifications remain outside this flow. The local suite passed 48 tests including concurrent submissions using simulated email delivery. No live credentials were available.

## 2026-12-20 IST — follow-up on the planned December 19 milestone

- Added per-alternative dollar differences against the recommended monthly scenario, with explicit provisional tier/benchmark warnings. Added a browser assertion for visible trade-off wording. These changes were not made on December 19; commit metadata records actual time.
- Prepared a consent-first interview guide. No interviews or external API/email deliveries are claimed.
- Browser and Node test results for this commit are subject to GitHub Actions verification; do not infer a pass from earlier runs.

## 2026-12-20 IST — Day 5 release verification

- Added `scripts/smoke.mjs` as a read-only HTTPS-first release probe with an optional report ID; it never posts contact data or calls the AI endpoint.
- Added `tests/smoke.test.mjs` to exercise local health, client, headers and report previews and reject malformed or insecure external targets. These are regression checks, not evidence of a public deployment.
- CI and browser results for this change must be verified on the new commit. No public URL or measured Lighthouse score is claimed.
