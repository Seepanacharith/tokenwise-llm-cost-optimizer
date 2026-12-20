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

## Day 3 — 2026-12-18
**Hours worked:** Applicant hours unconfirmed; AI-assisted implementation, source review and local test execution occurred today. Record actual applicant time before submission.
**Shipped today:** Added private follow-up choices and duplicate email protection in a second session. Final local suite passed 48 of 48. Split the server-only AI intake into a testable module, added a schema-valid manual status, strict response checks, fixed prompt/default handling, no redirects/tools/retries, bounded provider request and price guard. Protected manual edits and changed descriptions while extracting. Tested the HTTP intake route with a mock provider, timeout, rate limiting, invalid responses and budget persistence. Added 15 automated tests: 46/46 passed, lint and type-check passed locally. Updated PROMPTS.md, architecture, tests and Docker copy instructions. Verified December 17 CI was green.
**Learned:** Asking a strict-schema model to emit invalid JSON for out-of-range values contradicts constrained decoding; an explicit manual status avoids forcing a false valid workload. A timeout does not prove a provider did not bill, so reservations must remain. Eight independent processes competed for 160 reservations; only 100 succeeded ($5), and restarting the connection did not reset the cap.
**Stuck on:** No Groq key was configured; real model extraction, bill verification and hosting/persistent-volume checks remain unverified. Local Chromium is still unavailable; initial December 18 CI subsequently passed. Real customer conversations are pending. Commit timestamps use actual time; early morning IST is still the preceding UTC date.
**Tomorrow:** Improve report/lead workflows, threshold decisions and real delivery handling; verify CI, report sharing and customer feedback.

## Day 4 milestone — 2026-12-19 (implemented on 2026-12-20 IST)
**Hours worked:** Applicant time unconfirmed. This entry records the originally planned December 19 milestone, not a claim of work or a commit on December 19.
**Shipped in the December 20 follow-up:** Improved per-alternative report trade-off copy to compare the alternative's monthly estimate with the recommended scenario and explain provisional quality-tier risk. Extended the browser suite with an assertion for visible trade-off language. Added an interview guide with consent and evidence prompts.
**Learned:** A generic trade-off column hides the decision: a lower price is not enough without task-specific quality and latency validation. Pricing differences are estimates, not guarantees.
**Stuck on:** Public hosting, real delivery and three consented interviews need external access and real participants. CI status for this follow-up must be verified separately.
**Next:** Confirm remote CI, deploy to persistent HTTPS hosting, measure mobile quality and collect real interview evidence before final submission.

## Day 5 milestone — 2026-12-20 IST
**Hours worked:** Applicant time unconfirmed; AI-assisted implementation and GitHub updates occurred on December 20.
**Shipped:** Added a dependency-free, read-only production smoke-check command for health, landing page, security headers, client assets, and optional public report metadata/JSON/PNG. Added regression tests for valid local server, share assets, invalid IDs, missing URL and insecure external HTTP origins. Documented usage in README, TESTS and deployment runbook.
**Learned:** Passing unit tests is not the same as checking the deployed origin. Smoke checks should reject HTTP on public hosts and must not expose credentials or create lead records.
**Stuck on:** No real HTTPS host, verified persistent disk, live Groq/Resend credentials, Lighthouse report or genuine customer interviews were available in this session. CI status must be checked after this commit.
**Next:** Deploy with persistent storage, run smoke against the real URL, measure Lighthouse, collect interviews, record actual hours and complete final submission evidence.
