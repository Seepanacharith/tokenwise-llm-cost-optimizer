# Build log

The supplied December 15 starter recorded local scaffolding, 21 tests and unfinished browser and publication checks. Its author hours were unspecified. This log treats December 16–21 IST as the six development dates ending on the stated deadline. See [DEVLOG.md](DEVLOG.md) for the reproduction steps.

## Day 1 — 2026-12-16
**Hours worked:** Applicant time unconfirmed. The assisted review and implementation ran for at least 0.08 hours from 00:05 to 00:10 IST, excluding later verification.
**Shipped today:** Reviewed the starter, checked six providers, expanded the registry to 19 models, preserved valid drafts and inferred fields, added workload reordering, pricing links, clean installs, static linting and browser checks. All 23 Node tests passed locally.
**Learned:** Saving a blank number serialized it as null and invalidated every saved row on reload. Testing only valid edits missed this failure.
**Stuck on:** DeepSeek lists only two distinct direct models. Live AI, email, hosting and customer conversations are unverified.
**Tomorrow:** Check task and context eligibility, validate cache and batch assumptions, and reconcile routing against hand-calculated scenarios.

## Day 2 — 2026-12-17
**Hours worked:** Applicant hours unconfirmed; AI-assisted implementation, source review and local testing occurred today. Record actual applicant hours before submission.
**Shipped today:** Implemented task/context screening, preview migration exclusion, cold-cache writes and provider-specific prefix rules, Gemini's conservative trailing-token reserve, disjoint batch pricing and a routing comparison against the already optimized current model. Added a baseline-only state when quality cannot be met without increasing spend. Added eight regression tests; 31/31 automated tests, lint and type-check passed locally. Updated pricing assumptions, model-tier notes and test evidence.
**Learned:** Comparing routing to undiscounted list cost can suggest a move that is worse than keeping the current cached/batched model. A single request cannot produce a cold-cache hit; per-model cache-write costs matter. The hand calculation reconciled $6,800 baseline, $1,908.48 cache, $1,020 batch and $3,871.52 optimized spend.
**Stuck on:** The browser rerun could not launch because this environment lacked the Chromium binary; its installation URL returned HTTP 403. Quality equivalence is still provisional, DeepSeek still lists only two distinct direct models, and real customer conversations are pending.
**Tomorrow:** Exercise live structured AI intake and manual fallback with realistic prompts; validate schema rejection, timeouts and spend cap. Confirm CI browser results and continue real customer outreach.
