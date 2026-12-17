# Architecture

```mermaid
flowchart TD
 U[Visitor browser] --> F[Manual workload form / localStorage]
 U --> I[Plain-English intake]
 I --> L[Server: JSON bounds, IP limits, atomic budget]
 L --> A[Groq structured output]
 A --> V[Runtime schema validation]
 V --> F
 L -->|Failure or missing key| F
 F --> E[Pure typed deterministic engine]
 P[Versioned model registry] --> E
 E --> R[Results dashboard]
 R -->|Explicit share| S[Server revalidates and recalculates]
 S --> D[(SQLite sanitized reports)]
 D --> O[Public URL and PNG OG image]
 R -->|Consent| C[Private leads table]
 C --> M[Resend email if configured]
```

## Stack
Node 22 HTTP and SQLite, vanilla responsive HTML/CSS/JS, and TypeScript for the pure cost engine and pricing registry. No external production packages. This is a conscious change from the proposed Next.js/Supabase stack: simpler to run and test within six days, with a trade-off in horizontal scalability, provider tooling and framework-based accessibility. TypeScript is checked for domain modules; ESLint checks the server, browser, tests and TypeScript sources. Docker runtime uses a nonroot user.

## Cost flow
Manual or inferred fields become bounded integer workload records. Only validated workloads and inference markers are saved in localStorage. Invalid edits leave the last complete draft intact. No raw description or lead data goes into that draft. Server computes public report snapshots afresh rather than trusting client figures. Screen each candidate for task policy, provisional quality floor and context/output limits; exclude preview models from new migrations. If the existing model is incompatible and no eligible non-increasing-cost migration exists, show its baseline only, with zero claimed savings and eligible alternatives even if they cost more. First calculate model/routing list cost, then partition batch versus interactive traffic. Cache is applied only to interactive input, with a provider-specific repeated-prefix minimum, at least one initial miss per model, and an assumed hit count capped at 80% of interactive requests. Misses use normal input or the published cache-write rate; disable cache if the modeled economics are negative. For Gemini 4, conservatively reserve the trailing 2,050 input tokens at the normal rate. Batch savings apply to a disjoint share of input and output. Offer a 30%-easy routing scenario only when both models satisfy the policy and the split improves on the already optimized current-model cost. This is a hypothetical share, not a trained router. No unsupported batch/cache stacking. The 20% fictional commitment scenario is displayed separately against optimized costs. No LLM in pricing. Exclude taxes, tools, residency, migrations, real cache storage costs, quality degradation and price changes. Use billed output including reasoning tokens.

## AI safety
Only `openai/gpt-oss-20b` on Groq is called. It has a 131,072-token context and $0.17/$0.36 per million input/output pricing (official model page). 131,072 × $0.36/1M is below $0.05; reserve $0.05 per request, with no refund even on failure, up to 100 reservations per UTC day and $5 total. SQLite atomic conditional upsert occurs before the call and fails closed. Restrict to 4,000 characters and 4,096 completion tokens; no tool use or retries, 15s timeout. Strict JSON response request and runtime schema validation; fallback to manual form. This cap assumes a dedicated key, unchanged published prices and a single shared persistent ledger. Live service test and provider-level limit verification are required before enabling it. If the key is shared, or storage is ephemeral/partitioned, the cap is not guaranteed. Per-route IP limits use socket address; behind a proxy this may group users, so configure a trusted proxy and verified client-IP extraction before large deployment. No trusting arbitrary forwarded headers. Do not log raw prompts or PII.

## Public reports and lead storage
UUID report IDs; stored snapshots are allowlisted workload fields and derived values only. Email, company, role and band stored separately, consent required. No public lead endpoint. URL includes explicit public sharing disclosure. Public share metadata and PNG generated server-side. Email failures are reported honestly. Rate-limit report and lead writes. Production follow-ups: retention/deletion controls, email verification/idempotency, CAPTCHA, database backups, privacy notice and caching/limits on public PNG rendering.

## 10,000 reports/day
Move report/lead and budget data to managed Postgres with pooled connections, indexes, atomic reservation RPC and retention policy. Add trusted-edge rate limits, cache immutable public reports and OG images, queue email and instrument anonymous request/latency/error metrics. Keep calculation pure and independent from AI service. Load-test representative peak traffic, timeouts and concurrent budget reservations before claiming throughput. No such load test has been performed.
