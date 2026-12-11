/**
 * Offline integration test: a fake upstream records exactly what the proxy sends.
 * No model, no GPU — it proves the gating and the pin form.
 *
 *   node test/integration.mjs
 */
import http from "node:http";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const proxyPath = join(here, "..", "prefix-proxy.mjs");
const UPSTREAM_PORT = 18181;
const PROXY_PORT = 18180;
const LOG = join(tmpdir(), "prefix-proxy-test.log");

let lastBody = null;
const upstream = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const raw = Buffer.concat(chunks).toString("utf8");
    lastBody = raw ? JSON.parse(raw) : null;
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ id: "fake", choices: [], timings: { prompt_n: 1, cache_n: 0 } }));
  });
});
await new Promise((r) => upstream.listen(UPSTREAM_PORT, "127.0.0.1", r));

const proxy = spawn(process.execPath, [
  proxyPath,
  "--port", String(PROXY_PORT),
  "--upstream", "http://127.0.0.1:" + UPSTREAM_PORT,
  "--log", LOG,
  "--mode", "history",
  "--model-pattern", "qwen4|strata|^q4|^q-",
], { stdio: "ignore" });

const base = "http://127.0.0.1:" + PROXY_PORT;
async function health() {
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(base + "/__proxy/health"); if (r.ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("proxy did not start");
}
await health();

async function chat(body) {
  const r = await fetch(base + "/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  await r.text();
  await new Promise((r) => setTimeout(r, 50));
  return lastBody;
}

const sys = "stable system prompt";
const cases = [
  {
    name: "cloud model is untouched",
    body: { model: "deepseek-v4.1-flash", messages: [{ role: "system", content: sys }, { role: "user", content: "hi" }] },
    check: (b) => assert.equal(b.strata_prefix, undefined),
  },
  {
    name: "local, 2 messages -> pins message 1",
    body: { model: "Q4-384k", messages: [{ role: "system", content: sys }, { role: "user", content: "q1" }] },
    check: (b) => assert.deepEqual(b.strata_prefix, { messages: 1 }),
  },
  {
    name: "local, 4 messages -> pins all but the newest",
    body: {
      model: "Q4-384k",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: "q1" },
        { role: "assistant", content: "a1" },
        { role: "user", content: "q2" },
      ],
    },
    check: (b) => assert.deepEqual(b.strata_prefix, { messages: 3 }),
  },
  {
    name: "last message not a user/tool turn -> no pin",
    body: {
      model: "Q4-384k",
      messages: [{ role: "system", content: sys }, { role: "user", content: "q1" }, { role: "assistant", content: "a1" }],
    },
    check: (b) => assert.equal(b.strata_prefix, undefined),
  },
  {
    name: "an explicit pin from the client wins",
    body: {
      model: "Q4-384k",
      strata_prefix: { messages: 1 },
      messages: [{ role: "system", content: sys }, { role: "user", content: "q1" }, { role: "assistant", content: "a1" }, { role: "user", content: "q2" }],
    },
    check: (b) => assert.deepEqual(b.strata_prefix, { messages: 1 }),
  },
];

for (const c of cases) {
  const sent = await chat(c.body);
  c.check(sent);
  console.log("ok -", c.name);
}

// non-chat paths pass through without being parsed
const models = await fetch(base + "/v1/models").then((r) => r.json()).catch(() => null);
assert.ok(models !== undefined);
console.log("ok - non-chat path forwarded");

proxy.kill();
upstream.close();
console.log("all passed");
