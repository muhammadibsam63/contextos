import "server-only";
import { AppError } from "@/lib/api/errors";
import { logger } from "@/lib/logger";

export const MOCK_EMBEDDING_MODEL = "contextos-local-hash-v1";
export const LOCAL_EMBEDDING_MODEL = MOCK_EMBEDDING_MODEL;
const MOCK_DIM = 256;

export type AiProviderName = "basic" | "openai" | "openrouter";

/** What the operator asked for via AI_PROVIDER ("mock" kept as a legacy alias). */
export function requestedAiProvider(): AiProviderName {
  const raw = (process.env.AI_PROVIDER ?? "basic").toLowerCase();
  if (raw === "openai") return "openai";
  if (raw === "openrouter") return "openrouter";
  return "basic";
}

/**
 * The provider that will actually run. A selected cloud provider without its
 * API key falls back to Basic mode (local grounded answers) instead of
 * failing every question with a 503.
 */
export function aiProviderName(): AiProviderName {
  const requested = requestedAiProvider();
  if (requested === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (requested === "openrouter" && process.env.OPENROUTER_API_KEY) return "openrouter";
  return "basic";
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1)
    .slice(0, 4000);
}

function hashToken(token: string): number {
  let h = 2166136261;
  for (let i = 0; i < token.length; i += 1) {
    h ^= token.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministic local embedding for development and tests. It is a hashed
 * bag-of-words vector — good enough to exercise the retrieval pipeline and to
 * keep the product fully functional offline, but NOT a semantic model.
 * The UI labels it as the local provider.
 */
export function localEmbedding(text: string): number[] {
  const vec = new Array<number>(MOCK_DIM).fill(0);
  const tokens = tokenize(text);
  for (const token of tokens) {
    const idx = hashToken(token) % MOCK_DIM;
    vec[idx] = (vec[idx] ?? 0) + 1;
    // a weak bigram signal so word order matters slightly
    const idx2 = hashToken(token.split("").reverse().join("")) % MOCK_DIM;
    vec[idx2] = (vec[idx2] ?? 0) + 0.35;
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

async function openAIEmbedding(text: string): Promise<{ vector: number[]; model: string }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new AppError("PROVIDER_ERROR", "OPENAI_API_KEY is required when AI_PROVIDER=openai.", 503);
  }
  const base = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";
  const res = await fetch(`${base}/embeddings`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, input: text.slice(0, 24_000) }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    logger.error("ai.embedding_failed", { status: res.status, bodyLength: body.length });
    throw new AppError("PROVIDER_ERROR", "The embedding provider rejected the request.", 502);
  }
  const json = (await res.json()) as { data?: { embedding?: number[] }[] };
  const vector = json.data?.[0]?.embedding;
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new AppError("PROVIDER_ERROR", "The embedding provider returned no vector.", 502);
  }
  return { vector, model };
}

export async function buildEmbedding(text: string): Promise<{ vector: number[]; model: string }> {
  if (aiProviderName() === "openai") return openAIEmbedding(text);
  return { vector: localEmbedding(text), model: MOCK_EMBEDDING_MODEL };
}

export function cosineSimilarity(a: number[] | null | undefined, b: number[] | null | undefined): number {
  if (!a || !b || a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    dot += av * bv;
    na += av * av;
    nb += bv * bv;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
