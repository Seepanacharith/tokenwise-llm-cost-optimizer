import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID, createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { deflateSync } from "node:zlib";
import { report, followUpFor } from "./public/lib/engine.js";
import { extractWorkloads, INTAKE_POLICY } from "./intake.mjs";
const root = dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || resolve(root, "data/tokenwise.sqlite");
mkdirSync(dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec(
  `PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, created TEXT NOT NULL); CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY, report_id TEXT NOT NULL, email TEXT NOT NULL, company TEXT, role TEXT, band TEXT, created TEXT NOT NULL, UNIQUE(report_id,email)); CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,n INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS budget(day TEXT PRIMARY KEY,cents INTEGER NOT NULL);`,
);
db.exec(`CREATE TABLE IF NOT EXISTS followups(
  lead_id TEXT PRIMARY KEY REFERENCES leads(id),
  interest TEXT NOT NULL, requested TEXT NOT NULL
)`);
const day = () => new Date().toISOString().slice(0, 10);
const base = (
  process.env.APP_BASE_URL || `http://localhost:${process.env.PORT || 3000}`
).replace(/\/$/, "");
if (!/^https?:\/\/[^\s<>"']+$/.test(base)) throw Error("Invalid APP_BASE_URL");
const html = readFileSync(resolve(root, "public/index.html"), "utf8");
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const security = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};
function send(
  res,
  status,
  body,
  type = "application/json; charset=utf-8",
  extra = {},
) {
  res.writeHead(status, {
    ...security,
    "Content-Type": type,
    "Cache-Control": "no-store",
    ...extra,
  });
  res.end(type.startsWith("application/json") ? JSON.stringify(body) : body);
}
function fail(message, status = 400) {
  return Object.assign(Error(message), { status });
}
async function readJson(req) {
  if (!String(req.headers["content-type"]).startsWith("application/json"))
    throw fail("Expected JSON.", 415);
  let bytes = 0,
    parts = [];
  for await (const c of req) {
    bytes += c.length;
    if (bytes > 32000) throw fail("Request too large.", 413);
    parts.push(c);
  }
  try {
    const j = JSON.parse(Buffer.concat(parts).toString());
    if (!j || typeof j !== "object" || Array.isArray(j)) throw Error();
    return j;
  } catch {
    throw fail("Invalid JSON.");
  }
}
function rate(req, route, max) {
  const ip = createHash("sha256")
    .update(req.socket.remoteAddress || "unknown")
    .digest("hex");
  const k = `${day()}:${route}:${ip}`;
  const row = db
    .prepare(
      "INSERT INTO limits(k,n) VALUES(?,1) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n",
    )
    .get(k);
  if (row.n > max)
    throw fail("Daily request limit reached. Try tomorrow.", 429);
}
async function intake(req, res, j) {
  const result = await extractWorkloads({
    description: j.description,
    apiKey: process.env.GROQ_API_KEY,
    db,
    rateLimit: () => rate(req, "intake", INTAKE_POLICY.perIpDaily),
  });
  send(res, 200, result);
}
const validId = (id) => typeof id === "string" && /^[a-f0-9-]{36}$/.test(id);
const find = (id) =>
  validId(id)
    ? db.prepare("SELECT snapshot FROM reports WHERE id=?").get(id)
    : undefined;
function str(v, max) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string" || v.length > max)
    throw fail("Invalid contact field.");
  return v.trim();
}
async function lead(req, res, j) {
  rate(req, "lead", 10);
  const saved = find(j.id);
  if (!saved) throw fail("Report not found.", 404);
  if (j.consent !== "on") throw fail("Consent is required.");
  const offer = followUpFor(JSON.parse(saved.snapshot).savings);
  if (j.interest !== undefined && (!offer || j.interest !== offer))
    throw fail("Invalid follow-up request.");
  const email = str(j.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw fail("Enter a valid email address.");
  const company = str(j.company, 100),
    role = str(j.role, 100),
    band = str(j.band, 40);
  if (
    ![
      "",
      "Under $100",
      "$100–$1,000",
      "$1,000–$10,000",
      "Over $10,000",
    ].includes(band)
  )
    throw fail("Invalid spend band.");
  const inserted = db.prepare(
    "INSERT INTO leads VALUES(?,?,?,?,?,?,?) ON CONFLICT(report_id,email) DO NOTHING",
  ).run(
    randomUUID(),
    j.id,
    email,
    company,
    role,
    band,
    new Date().toISOString(),
  );
  if (j.interest) {
    db.prepare(`INSERT OR IGNORE INTO followups(lead_id,interest,requested)
      SELECT id,?,? FROM leads WHERE report_id=? AND email=?`)
      .run(offer, new Date().toISOString(), j.id, email);
  }
  const note = j.interest ? "Follow-up request recorded. " : "";
  const url = `${base}/r/${j.id}`;
  if (!process.env.RESEND_API_KEY || !process.env.REPORT_FROM_EMAIL)
    return send(res, 200, {
      message:
        note + "Report saved. Email delivery is not configured; use the share link above.",
    });
  if (!inserted.changes)
    return send(res, 200, { message: note + "Report already saved. Use the share link above." });
  try {
    const r = await fetch("https://api.resend.com/emails", {
      redirect: "error",
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.REPORT_FROM_EMAIL,
        to: [email],
        subject: "Your TokenWise report",
        text: `Your report is ready: ${url}\nEstimated savings are not guaranteed. Meterline is fictional.`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw Error();
    send(res, 200, {
      message: note + "Report saved and email accepted by delivery provider.",
    });
  } catch {
    send(res, 200, {
      message:
        note + "Report saved, but email could not be sent. Copy the share link above.",
    });
  }
}
// Dependency-free PNG encoder for social card. Fixed bitmap font prevents text injection.
const glyph = {
  0: ["111", "101", "101", "101", "111"],
  1: ["010", "110", "010", "010", "111"],
  2: ["111", "001", "111", "100", "111"],
  3: ["111", "001", "111", "001", "111"],
  4: ["101", "101", "111", "001", "001"],
  5: ["111", "100", "111", "001", "111"],
  6: ["111", "100", "111", "101", "111"],
  7: ["111", "001", "010", "010", "010"],
  8: ["111", "101", "111", "101", "111"],
  9: ["111", "101", "111", "001", "111"],
  $: ["010", "111", "110", "011", "111", "010"],
  ".": ["000", "000", "000", "000", "010"],
  ",": ["000", "000", "000", "010", "100"],
  "/": ["001", "001", "010", "100", "100"],
  A: ["010", "101", "111", "101", "101"],
  B: ["110", "101", "110", "101", "110"],
  C: ["111", "100", "100", "100", "111"],
  D: ["110", "101", "101", "101", "110"],
  E: ["111", "100", "110", "100", "111"],
  G: ["111", "100", "101", "101", "111"],
  I: ["111", "010", "010", "010", "111"],
  K: ["101", "101", "110", "101", "101"],
  L: ["100", "100", "100", "100", "111"],
  M: ["101", "111", "111", "101", "101"],
  N: ["101", "111", "111", "111", "101"],
  O: ["111", "101", "101", "101", "111"],
  P: ["110", "101", "110", "100", "100"],
  R: ["110", "101", "110", "101", "101"],
  S: ["111", "100", "111", "001", "111"],
  T: ["111", "010", "010", "010", "010"],
  U: ["101", "101", "101", "101", "111"],
  V: ["101", "101", "101", "101", "010"],
  W: ["101", "101", "111", "111", "101"],
  Y: ["101", "101", "010", "010", "010"],
  " ": ["000", "000", "000", "000", "000"],
};
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(name, data) {
  const n = Buffer.alloc(4);
  n.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(name), data]),
    crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([n, body, crc]);
}
function ogPng(savings) {
  const W = 1200,
    H = 630,
    stride = W * 3 + 1,
    raw = Buffer.alloc(stride * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const p = y * stride + 1 + x * 3;
      raw[p] = 13;
      raw[p + 1] = 45;
      raw[p + 2] = 43;
    }
  function rect(x, y, w, h, col) {
    for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++)
      for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) {
        const p = yy * stride + 1 + xx * 3;
        raw[p] = col[0];
        raw[p + 1] = col[1];
        raw[p + 2] = col[2];
      }
  }
  function draw(text, x, y, scale, col) {
    for (const c of text) {
      const g = glyph[c] || glyph[" "];
      g.forEach((r, dy) =>
        [...r].forEach((v, dx) => {
          if (v === "1")
            rect(x + dx * scale, y + dy * scale, scale - 1, scale - 1, col);
        }),
      );
      x += 4 * scale;
    }
  }
  rect(65, 65, 1070, 5, [92, 225, 174]);
  draw("TOKENWISE", 70, 102, 13, [233, 248, 240]);
  draw("POTENTIAL ANNUAL SAVINGS", 70, 212, 9, [164, 203, 192]);
  const value = "$" + Math.round(savings).toLocaleString("en-US");
  draw(
    value,
    70,
    294,
    Math.min(30, Math.floor(1050 / (value.length * 4))),
    [108, 235, 183],
  );
  draw("ESTIMATE / NOT GUARANTEED", 70, 510, 9, [233, 248, 240]);
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(W);
  ih.writeUInt32BE(H, 4);
  ih[8] = 8;
  ih[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ih),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
const assets = {
  "/app.js": "text/javascript; charset=utf-8",
  "/style.css": "text/css; charset=utf-8",
  "/lib/registry.js": "text/javascript; charset=utf-8",
  "/lib/engine.js": "text/javascript; charset=utf-8",
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const p = url.pathname;
    if (req.method === "GET" && Object.hasOwn(assets, p))
      return send(
        res,
        200,
        readFileSync(resolve(root, "public" + p)),
        assets[p],
        { "Cache-Control": "public, max-age=300" },
      );
    if (req.method === "GET" && p === "/")
      return send(res, 200, html, "text/html; charset=utf-8");
    if (req.method === "GET" && p === "/health")
      return send(res, 200, { status: "ok" });
    if (req.method === "GET" && p.startsWith("/api/reports/")) {
      const row = find(p.split("/").at(-1));
      if (!row) throw fail("Report not found.", 404);
      return send(res, 200, JSON.parse(row.snapshot));
    }
    if (req.method === "GET" && p.startsWith("/og/")) {
      const row = find(
        p
          .split("/")
          .at(-1)
          .replace(/\.png$/, ""),
      );
      if (!row) throw fail("Report not found.", 404);
      return send(
        res,
        200,
        ogPng(JSON.parse(row.snapshot).annual),
        "image/png",
        { "Cache-Control": "public, max-age=86400" },
      );
    }
    if (req.method === "GET" && p.startsWith("/r/")) {
      const id = p.split("/").at(-1),
        row = find(id);
      if (!row) throw fail("Report not found.", 404);
      const amount = JSON.parse(row.snapshot).annual;
      const title = `TokenWise: $${Math.round(amount).toLocaleString("en-US")} potential annual savings`;
      const tags = `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="Estimated LLM cost optimization report"><meta property="og:url" content="${esc(base + "/r/" + id)}"><meta property="og:image" content="${esc(base + "/og/" + id + ".png")}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:image" content="${esc(base + "/og/" + id + ".png")}">`;
      return send(
        res,
        200,
        html.replace("</head>", tags + "</head>"),
        "text/html; charset=utf-8",
      );
    }
    if (
      req.method === "POST" &&
      ["/api/intake", "/api/reports", "/api/leads"].includes(p)
    ) {
      const origin = req.headers.origin;
      if (
        origin &&
        origin !== base &&
        origin !== `http://localhost:${process.env.PORT || 3000}` &&
        origin !== `http://127.0.0.1:${process.env.PORT || 3000}`
      )
        throw fail("Invalid origin.", 403);
      const j = await readJson(req);
      if (p === "/api/intake") return await intake(req, res, j);
      if (p === "/api/leads") return await lead(req, res, j);
      rate(req, "reports", 60);
      const r = report(j.lines);
      const id = randomUUID();
      db.prepare("INSERT INTO reports VALUES(?,?,?)").run(
        id,
        JSON.stringify(r),
        new Date().toISOString(),
      );
      return send(res, 201, { id, url: `${base}/r/${id}` });
    }
    throw fail("Not found.", 404);
  } catch (e) {
    if (!res.headersSent)
      send(res, e.status || 400, {
        error: e.status
          ? e.message
          : e.message?.startsWith("Line ") || e.message?.startsWith("Enter ")
            ? e.message
            : "Request could not be completed.",
      });
  }
});
server.requestTimeout = 25000;
server.headersTimeout = 10000;
server.listen(Number(process.env.PORT) || 3000, "0.0.0.0", () =>
  console.log(`TokenWise listening on ${base}`),
);
