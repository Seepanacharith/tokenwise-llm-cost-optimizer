#!/usr/bin/env node
// Read-only release smoke checks. No secrets or user records are transmitted.
const raw = process.argv[2] || process.env.APP_BASE_URL;
if (!raw) {
  console.error("Usage: npm run smoke -- https://your-public-host.example [report-id]");
  process.exitCode = 2;
} else {
  try {
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname);
    if (!["https:", "http:"].includes(url.protocol) || (!local && url.protocol !== "https:") || url.username || url.password || url.search || url.hash || url.pathname !== "/")
      throw Error("Use an HTTPS origin (HTTP allowed only on localhost), without path, credentials, query or fragment.");
    const origin = url.origin;
    const get = async (path) => {
      const r = await fetch(origin + path, { signal: AbortSignal.timeout(10000), redirect: "error", headers: { Accept: "*/*" } });
      if (!r.ok) throw Error(path + " returned HTTP " + r.status);
      return r;
    };
    const health = await get("/health");
    const body = await health.json();
    if (body.status !== "ok") throw Error("/health did not return status ok");
    const home = await get("/");
    const html = await home.text();
    if (!html.includes("TokenWise")) throw Error("Landing page missing TokenWise");
    if (!home.headers.get("content-security-policy") || home.headers.get("x-content-type-options") !== "nosniff")
      throw Error("Security headers missing");
    const app = await get("/app.js");
    if (!(await app.text()).includes("renderReport")) throw Error("Client bundle missing report renderer");
    const id = process.argv[3];
    if (id) {
      if (!/^[a-f0-9-]{36}$/.test(id)) throw Error("Invalid report ID");
      const page = await get("/r/" + id);
      const meta = await page.text();
      if (!meta.includes('property="og:image"')) throw Error("Share preview metadata missing");
      const snapshot = await get("/api/reports/" + id);
      const report = await snapshot.json();
      if (!Array.isArray(report.lines) || !Number.isFinite(report.annual))
        throw Error("Public report snapshot is invalid");
      const png = await get("/og/" + id + ".png");
      if (!(png.headers.get("content-type") || "").startsWith("image/png"))
        throw Error("Social preview is not a PNG");
      const bytes = new Uint8Array(await png.arrayBuffer());
      if (bytes.length < 24 || bytes[0] !== 137 || bytes[1] !== 80 || bytes[2] !== 78 || bytes[3] !== 71)
        throw Error("Invalid social preview PNG signature");
      console.log("Public report, metadata and social preview: PASS");
    }
    console.log("Health, landing page, security headers and client: PASS");
    console.log("Read-only smoke checks passed for " + origin);
  } catch (e) {
    console.error("Smoke check failed: " + e.message);
    process.exitCode = 1;
  }
}
