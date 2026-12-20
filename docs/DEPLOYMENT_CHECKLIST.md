# Deployment and submission verification runbook

Created 2026-12-20 IST. This is a reproducible checklist, **not evidence that production is deployed**. Keep API keys out of Git, screenshots and logs.

## 1. Preflight

- Confirm the latest GitHub Actions run is green. Run `npm ci && npm run build && npm run lint && npm run typecheck && npm test` on Node 22.13+.
- Run `npm run test:browser` with Chromium. Record browser versions and failures rather than silently omitting checks.
- Review `PRICING_SOURCES.md` and `MODEL_TIERS.md` for stale pricing, provider changes and unsupported quality guarantees.
- Ensure `APP_BASE_URL` is the final HTTPS origin, `PORT` matches host configuration and `DB_PATH` points to a persistent writable disk. Use a single instance with SQLite; do not scale horizontally without a shared database and budget ledger.
- Configure a separate, capped `GROQ_API_KEY` only when ready to test live AI. For email, set `RESEND_API_KEY` and a verified `REPORT_FROM_EMAIL`. Do not paste secrets into issues or public forms.

## 2. Smoke tests on the deployed URL

Run the automated read-only checks: `npm run smoke -- https://your-domain.example/ <report-id>`. This checks health, landing page, headers, client asset and (if supplied) public report metadata and PNG. It does **not** replace the manual checks below.

1. Open the public URL in a clean private window and verify the manual calculator works without login or a key.
2. Submit two workloads, check that baseline, optimized spend, monthly and annual savings reconcile, and check the pricing source links.
3. Reload after valid changes. Check that invalid numeric edits are not silently persisted.
4. Create a public report. Open the share URL in another private window; check Open Graph preview and `/og/<report-id>.png`. Verify the public JSON contains no contact email, free-text description or API key.
5. Submit a consented email address; verify one email is delivered and a duplicate does not trigger another send. Verify follow-up interest is optional and private.
6. With a dedicated low-budget Groq key, test one realistic intake and one ambiguous/manual case. Verify no secret, raw description or contact detail is included in a public report.
7. Confirm `/health` returns a healthy response. Restart the instance and verify old public reports still load. If reports disappear, the disk is not persistent and deployment is not ready.
8. Inspect the app at 360px width, keyboard-only navigation and screen-reader labels. Record mobile Lighthouse performance, accessibility and SEO scores rather than asserting thresholds without measurement.

## 3. Security and failure checks

- Test invalid JSON, oversized payloads, cross-origin POSTs, missing consent and unknown report IDs.
- Check the request limits from the actual reverse proxy topology. The current socket-IP limiter can treat all users behind a proxy as one IP; do not trust unvalidated `X-Forwarded-For`.
- Confirm the UTC-day $5 AI reservation ledger is stored on the same persistent disk. Budget reservations are intentionally not refunded after timeout.
- Avoid enabling live AI until the provider model, worst-case price and account-level spending cap have been reverified.
- Do not advertise recurring price alerts: the current implementation stores interest but does not schedule outbound notifications.

## 4. Rollback

- Save the last passing commit SHA and host deployment identifier before release.
- If a smoke test fails, redeploy the last passing image. Keep the persistent database mounted; never delete it to roll back application code.
- Verify the schema is backward compatible before rollback. Back up the SQLite file with SQLite's backup API or a consistent snapshot, not a raw copy during writes.
- Recheck `/health`, a previously shared report and the manual calculator after rollback.

## 5. Evidence before Credex submission

- Add the real public HTTPS URL and a working demo recording to README. Do not use a localhost URL.
- Record actual applicant hours and genuine dated work in BUILD_LOG; do not backdate commits or fabricate interview quotes.
- Obtain three consented customer conversations, with honest 150–300-word writeups each. Complete five personal answers of 150–400 words in the applicant's own voice.
- Verify five distinct real Git commit dates against the assignment's timezone interpretation. Check the final deadline and submit the actual form before it closes.
- Attach links to the latest successful CI, public report, screenshots and demo. Explicitly disclose any incomplete live integrations.

## Current evidence (2026-12-20)

The last verified repository commit before this runbook was `17c587af699cbd0eafa5b3d50bf62cce102d157e` with a successful GitHub Actions run. Earlier tests used mocked Groq and Resend responses. No production URL, real customer interviews or verified live delivery is asserted here.
