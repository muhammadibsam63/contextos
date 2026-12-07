/**
 * Development seed.
 *
 * Creates a demo workspace by calling the real HTTP API — no direct database
 * writes and no fabricated records beyond what any user could create.
 *
 * Usage (with `npm run dev` running):
 *   node scripts/seed.mjs
 *
 * Credentials default to demo@contextos.local / contextos-demo-2026 and can be
 * overridden with SEED_EMAIL / SEED_PASSWORD (from the environment or .env.local).
 */
import path from "node:path";
import { readFile } from "node:fs/promises";

async function loadEnvLocal() {
  for (const file of [".env", ".env.local"]) {
    await loadEnvFile(file);
  }
}

async function loadEnvFile(file) {
  try {
    const raw = await readFile(path.resolve(process.cwd(), file), "utf8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const value = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    /* missing file — fall back to defaults */
  }
}

await loadEnvLocal();

const BASE = process.env.SEED_BASE_URL ?? "http://127.0.0.1:3000";
const EMAIL = process.env.SEED_EMAIL ?? "demo@contextos.local";
const PASSWORD = process.env.SEED_PASSWORD ?? "contextos-demo-2026";

let cookies = "";

async function call(path, { method = "GET", body, auth = true } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(auth && cookies ? { cookie: cookies } : {}),
      origin: BASE,
    },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookies = setCookie.split(";")[0];
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(json).slice(0, 200)}`);
  return json;
}

async function main() {
  try {
    await call("/api/auth/register", {
      method: "POST",
      auth: false,
      body: { name: "Demo Operator", email: EMAIL, password: PASSWORD },
    });
    console.log(`Registered ${EMAIL}`);
  } catch {
    await call("/api/auth/login", { method: "POST", auth: false, body: { email: EMAIL, password: PASSWORD } });
    console.log(`Signed in as ${EMAIL}`);
  }

  const existing = await call("/api/v1/contexts?pageSize=1");
  if (existing.data.items.length > 0) {
    console.log("Workspace already contains context records — seed skipped.");
    return;
  }

  const records = [
    {
      title: "Q4 platform strategy",
      description: "Direction for the context platform this quarter.",
      type: "project",
      tags: ["strategy", "q4"],
      content:
        "Priorities: ship the exchange consent flow, reduce retrieval latency, and document the policy order. " +
        "Open risk: PDF extraction is not implemented, so research ingestion is limited to text formats.",
    },
    {
      title: "Atlas migration plan",
      description: "Move the primary cluster to Atlas with vector search enabled.",
      type: "technical",
      tags: ["infra", "migration"],
      content:
        "Cut over read traffic first, then writes. Rollback: revert the connection string and disable the vector index. " +
        "Two approvals are required before the cutover window.",
    },
    {
      title: "Retrieval evaluation notes",
      description: "Findings from the hybrid retrieval evaluation.",
      type: "research",
      tags: ["retrieval", "eval"],
      content:
        "Hybrid ranking improved recall on ambiguous queries where keyword search alone missed paraphrase matches. " +
        "Graph expansion added relevant neighbours but never crossed a visibility boundary.",
    },
    {
      title: "Writing preferences",
      description: "How I want assistant output formatted.",
      type: "personal",
      tags: ["preferences"],
      content: "Prefer short paragraphs, concrete nouns, no exclamation marks, and citations for any factual claim.",
    },
  ];

  const created = [];
  for (const record of records) {
    const res = await call("/api/v1/contexts", { method: "POST", body: { ...record, visibility: "private" } });
    created.push(res.data);
    console.log(`Created context: ${res.data.title}`);
  }

  if (created.length >= 3) {
    await call("/api/v1/relationships", {
      method: "POST",
      body: { fromId: created[1].id, toId: created[0].id, type: "DEPENDS_ON" },
    });
    await call("/api/v1/relationships", {
      method: "POST",
      body: { fromId: created[2].id, toId: created[1].id, type: "RELATED_TO" },
    });
    console.log("Linked contexts in the graph.");
  }

  const answer = await call("/api/v1/query", {
    method: "POST",
    body: { question: "What is the rollback plan for the migration?" },
  });
  console.log(`Asked intelligence: ${answer.data.citations.length} citations returned.`);
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
