#!/usr/bin/env node
/**
 * prefix-proxy — mark a context breakpoint for a local inference engine.
 *
 * Sits between an OpenAI-compatible client and the engine. For local-model
 * requests it pins the whole history except the newest message:
 *
 *     strata_prefix = { "messages": <len(messages) - 1> }
 *
 * A pinned checkpoint is exempt from the engine's conversation-cache eviction
 * budget, so the next turn reuses the history even when parking was skipped.
 * Every other request (cloud models, non-chat paths) is forwarded untouched.
 *
 * Usage:
 *   node prefix-proxy.mjs --port 21801 --upstream http://127.0.0.1:21800
 *   node prefix-proxy.mjs --port 21801 --upstream http://127.0.0.1:21800 --mode system
 *
 * Zero dependencies. Node >= 20.
 */
import http from "node:http";
import fs from "node:fs";

function arg(name, def) {
  const i = process.argv.indexOf("--" + name);
  if (i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--")) return process.argv[i + 1];
  return def;
}

const PORT = Number(arg("port", 21801));
const UPSTREAM = new URL(arg("upstream", "http://127.0.0.1:21800"));
const LOG = arg("log", "data/prefix-proxy.log");
const MODE = arg("mode", "history");                    // history | system
const FIELD = arg("field", "strata_prefix");            // engine-specific request field
const MIN_CHARS = Number(arg("min-chars", 256));        // system mode only
const MAX_CHARS = Number(arg("max-chars", 60000));      // system mode only
const PATTERN = new RegExp(arg("model-pattern", "qwen4|strata|^q4|^q-"), "i");
const MAX_BODY = Number(arg("max-body-mib", 64)) * 1024 * 1024;

/** engine field names for the three pin forms (Strata-compatible). */
const lastText = new Map();
const seenModels = new Set();

function log(entry) {
  try { fs.mkdirSync("data", { recursive: true }); } catch {}
  try { fs.appendFileSync(LOG, JSON.stringify({ t: new Date().toISOString(), ...entry }) + "\n"); } catch {}
}

function textOf(message) {
  const c = message && message.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) {
    let out = "";
    for (const p of c) {
      if (typeof p === "string") out += p;
      else if (p && typeof p.text === "string") out += p.text;
    }
    return out;
  }
  return "";
}

function lcp(a, b) {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a.charCodeAt(i) === b.charCodeAt(i)) i += 1;
  return i;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error("body too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function forward(req, body, res) {
  const headers = { ...req.headers };
  delete headers.host;
  delete headers["content-length"];
  if (body) headers["content-length"] = Buffer.byteLength(body);
  const up = http.request({
    protocol: UPSTREAM.protocol,
    hostname: UPSTREAM.hostname,
    port: UPSTREAM.port,
    path: req.url,
    method: req.method,
    headers,
  }, (upRes) => {
    res.writeHead(upRes.statusCode || 502, upRes.headers);
    upRes.pipe(res);
  });
  up.on("error", (err) => {
    if (!res.headersSent) res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: { message: "upstream: " + String((err && err.message) || err) } }));
  });
  if (body) up.end(body); else up.end();
}

const server = http.createServer(async (req, res) => {
  const url = req.url || "/";
  if (url === "/__proxy/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, upstream: UPSTREAM.toString(), port: PORT, mode: MODE }));
  }

  const path = url.split("?")[0];
  const isChat = req.method === "POST" && (path === "/v1/chat/completions" || path === "/v1/messages");
  if (!isChat) return forward(req, null, res);

  let raw;
  try { raw = await readBody(req); } catch (err) { res.writeHead(413); return res.end(String(err.message)); }

  let injected = false;
  let body = raw;
  try {
    const json = JSON.parse(raw.toString("utf8"));
    const model = typeof json.model === "string" ? json.model : "";
    if (model && !seenModels.has(model)) {
      seenModels.add(model);
      log({ event: "model-seen", model, matched: PATTERN.test(model) });
    }
    const messages = Array.isArray(json.messages) ? json.messages : null;
    const first = messages && messages[0];
    if (PATTERN.test(model) && messages && messages.length >= 2 && !json[FIELD]) {
      if (MODE === "history") {
        // Pin the whole history except the newest message: the checkpoint the next
        // turn wants to reuse, kept out of the parking budget's reach.
        const k = messages.length - 1;
        const last = messages[k];
        if (k >= 1 && last && (last.role === "user" || last.role === "tool")) {
          json[FIELD] = { messages: k };
          injected = true;
          log({ event: "inject", model, mode: "history", k, total: messages.length });
        }
      } else if (first && (first.role === "system" || first.role === "developer")) {
        // system mode: pin only the leading system/developer message, extended by the
        // longest common prefix with the previous system text (volatile tails stay out).
        const text = textOf(first);
        if (text) {
          const prev = lastText.get("default");
          lastText.set("default", text);
          if (prev) {
            const shared = lcp(prev, text);
            const chars = Math.min(shared, MAX_CHARS);
            if (chars >= MIN_CHARS) {
              json[FIELD] = (shared === text.length) ? { messages: 1 } : { message: 0, chars };
              injected = true;
              log({ event: "inject", model, mode: "system", prevLen: prev.length, len: text.length, shared, chars });
            } else {
              log({ event: "skip", model, shared });
            }
          } else {
            if (messages.length >= 2) { json[FIELD] = { messages: 1 }; injected = true; }
            log({ event: "first", model, len: text.length, bootstrap: injected });
          }
        }
      }
    }
    if (injected) body = Buffer.from(JSON.stringify(json), "utf8");
  } catch (err) {
    log({ event: "parse-error", message: String((err && err.message) || err) });
  }

  forward(req, body, res);
});

server.listen(PORT, "127.0.0.1", () => {
  log({ event: "listen", port: PORT, upstream: UPSTREAM.toString(), mode: MODE, field: FIELD });
  console.log("prefix-proxy :" + PORT + " -> " + UPSTREAM.toString() + " (mode " + MODE + ", model " + PATTERN + ")");
});
