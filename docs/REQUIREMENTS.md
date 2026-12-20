# Credex requirement review · 18 December 2026 IST

Page numbers refer to the original eight-page brief. Tested means the named checks ran locally. An implementation can still need external verification.

| Brief | Requirement | Status and evidence | Remaining work |
|---|---|---|---|
| 1–2 | Free, ungated estimates before contact | Tested in tests/browser.mjs with no keys or login | Public cold visit |
| 2–3 | Multiple workloads, all fields, model range, reload | Tested in public/app.js, src/registry.ts, tests/engine.test.mjs, tests/pricing.test.mjs and tests/browser.mjs. 19 entries across six providers | DeepSeek publishes two direct models. Recheck before submission |
| 3 | Structured AI intake and inferred values | Runtime intake.mjs, strict status, schema + validation, mocked HTTP success/failure and safe fallback tested; prompt and transport review in PROMPTS.md | Live Groq output and semantic accuracy on real workloads |
| 3 | Published prices and defensible task tiers | Standard rates checked in PRICING_SOURCES.md. MODEL_TIERS.md is provisional; context/output eligibility checked Dec 17 | Task benchmark evidence, actual usage and undocumented per-model output limits |
| 3 | Cost engine and interactions | Tested baseline, frontier filtering, cache and batch partition, reconciliation and separate commitment in tests/engine.test.mjs | Dec 17: provider prefix rules, first miss, Gemini tail reserve, task/context checks and hand-calculated reconciliation covered by 8 added tests. Real hit/routing validation remains |
| 3–4 | Dashboard, three options, chart, savings thresholds | Local report and text values tested. See docs/screenshots/report.png | Thresholds and private follow-up choices tested in tests/leads.test.mjs. Trade-off descriptions implemented Dec 20; confirm CI |
| 4 | Consent, lead storage and email | SQLite private table, Resend handler and disabled-service branch in server.mjs and tests/server.test.mjs | Verified sender, real delivery, durable restart |
| 4 | Abuse controls and $5 cap | Socket-IP counters, deadline abort and 5-cent atomic reservation tested including 160 attempts over 8 independent processes. No live spend | Trusted proxy, production persistence, dedicated key and provider pricing updates before enabling |
| 4 | Public URL, privacy and social image | Local clean browser, sanitized snapshot, initial metadata and 1200 × 630 PNG tested | Public HTTPS unfurl and incognito check |
| 4–5 | Stack, security, deployment and mobile scores | Strict TS domain, native frontend, Node and SQLite. Local axe and dependency checks | Read-only smoke script added Dec 20; still need persistent host, production checks and mobile Lighthouse ≥85/90/90 |
| 5–6 | README, architecture, log and retrospective | Screenshots, quick start, decisions, diagram and first three dated entries present. DEVLOG.md also provided per form | Live URL, video, actual applicant hours, six genuine entries and five personal answers of 150–400 words |
| 6 | Automated tests, CI, prices, tiers and prompts | TESTS.md, .github/workflows/ci.yml, PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md | Verify latest remote run, improve evidence and record real failures |
| 6–7 | Business and landing documents | GTM.md, UNIT_ECONOMICS.md and METRICS.md within word ranges. LANDING_COPY.md includes FAQ and labeled mock | Reassess assumptions after research. CUSTOMER_CONVERSATIONS.md requires three consented interviews and 150–300 words each |
| 7–8 | History, integrity and submission | Public repository, genuine dates only. No form submitted | Five distinct commit dates, final disclosure and applicant review |

## Review priorities from page 8

| Dimension | Points | Main risk |
|---|---:|---|
| Entrepreneurial thinking | 25 | Schedule interviews early enough to change the product |
| Engineering | 15 | Persistent deployment, CI and measured mobile quality |
| Thinking | 15 | Specific personal decisions and honest retrospective |
| Programming | 15 | Client state, edge cases and maintainability |
| AI judgment | 10 | Real fallback, schema fidelity and cost controls |
| Cost engine | 10 | Task evidence and non-overlapping discounts |
| Discipline | 10 | Genuine history and logs across the week |

No self-awarded score. Bonus work is deferred until the six mandatory flows are verified.
