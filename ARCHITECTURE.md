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
The server-only [intake.mjs](intake.mjs) module sends one strict structured request to `openai/gpt-oss-20b` on Groq. It accepts nonempty descriptions up to 4,000 characters; no tools, redirects, streaming or retries. Max completion is 4,096 tokens and the fetch (including body read) has a 15-second abort deadline. The prompt separates user data from instructions. The output must finish normally, satisfy a strict status/lines/inferred schema and pass runtime allowlist, numeric and per-line checks. Explicit manual status becomes HTTP 422; invalid/refused/truncated/provider-failed outputs become a generic HTTP 503. Browser edits are preserved on failure or stale descriptions. User review is still necessary: valid JSON does not establish semantic accuracy.

The [Groq model card](https://console.groq.com/docs/model/openai/gpt-oss-20b) checked December 18 lists 131,072 context and $0.17/$0.36 per million input/output tokens. A pessimistic upper bound is 131,072 × $0.36/1M = $0.04718592; reserve $0.05 for every attempted request before network access. A runtime registry guard refuses a model whose context and rates exceed this reservation. SQLite uses a conditional atomic upsert for at most 100 reservations per UTC calendar day ($5). All failures, including timeouts, retain reservations because a remote request might still bill. Missing credentials, invalid input, exhausted budget or unavailable ledger prevent paid requests. Eight independent processes attempted 160 reservations in a shared database; exactly 100 succeeded, and reopening the database did not reset the ledger. No real paid requests were made. Socket-IP limit: 15 valid attempts/day; forged forwarded headers are ignored. Behind a proxy this may group visitors until trusted forwarding is configured.

The cap assumes a dedicated key, current published prices and one durable shared ledger. Do not enable the key on ephemeral or independent volumes, a shared key, or without monitoring pricing changes. Groq's [organization monthly spend limit](https://console.groq.com/docs/spend-limits) can add protection, but billing updates may be delayed and it cannot guarantee a daily cap. The cap is per UTC calendar day, not a rolling 24-hour window. Production verification of credentials, persistent storage and provider limits remains pending. Raw descriptions and keys are never logged by this application or persisted in reports; the description is sent to Groq and users are warned not to include personal data or secrets.

## Public reports and lead storage
UUID report IDs; stored snapshots are allowlisted workload fields and derived values only. Email, company, role and band stored separately, consent required. No public lead endpoint. URL includes explicit public sharing disclosure. Public share metadata and PNG generated server-side. Email failures are reported honestly. Rate-limit report and lead writes. Production follow-ups: retention/deletion controls, email verification/idempotency, CAPTCHA, database backups, privacy notice and caching/limits on public PNG rendering.

## 10,000 reports/day
Move report/lead and budget data to managed Postgres with pooled connections, indexes, atomic reservation RPC and retention policy. Add trusted-edge rate limits, cache immutable public reports and OG images, queue email and instrument anonymous request/latency/error metrics. Keep calculation pure and independent from AI service. Load-test representative peak traffic, timeouts and concurrent budget reservations before claiming throughput. No such load test has been performed.
