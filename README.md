# TokenWise — LLM cost optimizer

TokenWise helps engineers and founders estimate LLM API costs and compare lower-cost scenarios. Built for the fictional Meterline/Credex internship assignment, it offers a manual calculator, optional structured AI intake, private lead capture and public reports.

**December 20 development status.** [Requirement tracker](docs/REQUIREMENTS.md) · [CI runs](https://github.com/Seepanacharith/tokenwise-llm-cost-optimizer/actions) · [Price ledger](PRICING_SOURCES.md). The manual path works locally. Quality tiers are provisional. The AI transport and $5 UTC-day budget are tested using mocked responses and real concurrent SQLite reservations. Live services and public deployment are pending.

## Quick start
Requires Node.js 22.13+ (tested locally on 24.22.3) and npm.

```sh
npm ci
npm run build
npm start
```
Open http://localhost:3000. The manual calculator, SQLite storage and share previews work without API keys. Build before starting because public/lib is generated. To use the optional services, copy `.env.example` to `.env`, fill in real values and run `node --env-file=.env server.mjs` after building.

## Environment
`GROQ_API_KEY` (optional server-only AI intake), `RESEND_API_KEY`, `REPORT_FROM_EMAIL` (verified Resend sending address), `APP_BASE_URL` (public HTTPS origin when deployed), `PORT`, `DB_PATH` (persistent writable volume path).

## Deploy
Deploy the Dockerfile to a Node/Docker host with persistent disk, e.g. Railway or Render with a persistent volume. Mount `/app/data`, set `APP_BASE_URL` to the final HTTPS domain, set the private variables above, then test all endpoints. Do not use an ephemeral filesystem or multiple independent volumes with one shared AI key. For a stateless hosting deployment migrate storage and budget ledger to PostgreSQL first. No host has been configured yet.

**Live URL:** pending actual deployment. **Demo video:** pending actual recording.

After deployment, run `npm run smoke -- https://your-domain.example/` to check health, landing page, security headers and client assets. To include a public report, run `npm run smoke -- https://your-domain.example/ <report-id>`. The smoke command is read-only and does not verify live AI, email, persistent restarts, Lighthouse scores or customer interviews.
## Local screenshots

Example data from Chromium. [Mobile form](docs/screenshots/mobile.png)

![Calculator with pricing for the selected model](docs/screenshots/calculator.png)
![Two workloads with ordering controls](docs/screenshots/workloads.png)
![Monthly cost comparison and annual savings estimate](docs/screenshots/report.png)

## Decisions
1. Native responsive UI + strict TypeScript domain code instead of a full framework: less build/runtime overhead; trade-off is more manual accessibility and client state work.
2. SQLite single-node store rather than multiple managed services: durable local transactions and simple deployment; requires persistent disk, a shared budget ledger, and a migration for horizontal scaling.
3. Deterministic pricing engine, AI only for intake: traceable math, no hallucinated prices; model quality still requires real evaluation.
4. Separate cache and batch traffic, use a cold-miss-aware hit ceiling and provider-specific prefix limits: avoids claiming unsupported stacking; may understate attainable savings.
5. Explicit public share action, private separate lead table, no raw intake retained: lowers privacy risk; reports expose selected workload details by design.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:browser`. See [TESTS.md](TESTS.md) for browser setup and coverage. No external service credentials are needed.

## Limitations
See ARCHITECTURE.md, MODEL_TIERS.md, PRICING_SOURCES.md and TESTS.md. Current DeepSeek direct pricing offers two models; don't invent a third. The model catalog is a selected snapshot, not an exhaustive lineup. Quality tiers are provisional; migration savings require task evaluation. Live AI and email are unverified until credentials are available. Optional price-update and consultation requests are stored privately. Scheduling and recurring alerts remain manual. No fabricated user research or progress history.
