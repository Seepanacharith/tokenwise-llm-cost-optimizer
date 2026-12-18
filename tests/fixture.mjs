import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
const dir = mkdtempSync(join(tmpdir(), "tokenwise-test-"));
export const databasePath = join(dir, "test.sqlite");
let child, base;
export async function start({ mockProvider = false, mockMail = false } = {}) {
  const port = await new Promise((resolve, reject) => {
    const s = createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
  base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, mockMail ? ["--import", "./tests/mock-mail.mjs", "server.mjs"] : mockProvider ? ["--import", "./tests/mock-groq.mjs", "server.mjs"] : ["server.mjs"], {
    env: {
      ...process.env,
      PORT: String(port),
      DB_PATH: databasePath,
      APP_BASE_URL: base,
      GROQ_API_KEY: mockProvider ? "test-only-key" : "",
      RESEND_API_KEY: mockMail ? "fixture" : "",
      REPORT_FROM_EMAIL: mockMail ? "sender@example.com" : "",
    },
    stdio: "ignore",
  });
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(base + "/health")).ok) return base;
    } catch {
      /* Waiting for the server to listen. */
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  throw Error("server did not start");
}
export async function stop() {
  if (child && child.exitCode === null && child.signalCode === null) {
    const stopped = new Promise((r) => child.once("exit", r));
    child.kill();
    await stopped;
  }
  rmSync(dir, { recursive: true, force: true });
}
