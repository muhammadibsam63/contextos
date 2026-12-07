import "server-only";
import { AppError } from "@/lib/api/errors";
import { aiProviderName } from "@/lib/ai/embeddings";
import { logger } from "@/lib/logger";

export interface PromptContext {
  id: string;
  title: string;
  content: string;
  score: number;
}

export interface CompletionRequest {
  system: string;
  prompt: string;
  /** The raw user question. Scoring must never tokenise the context blocks. */
  question?: string;
  contexts: PromptContext[];
  temperature?: number;
  maxTokens?: number;
}

export interface CompletionResult {
  text: string;
  provider: "mock" | "openai";
  model: string;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  /** true when the answer was composed locally from retrieved excerpts. */
  local: boolean;
  /** Context ids the answer actually drew from, in citation order. */
  citedIds: string[];
}

const STOPWORDS = new Set([
  "the", "and", "for", "you", "your", "what", "which", "who", "whom", "whose", "when", "where", "why",
  "how", "have", "has", "had", "this", "that", "these", "those", "from", "with", "about", "into",
  "there", "their", "them", "they", "are", "was", "were", "been", "being", "does", "did", "can",
  "could", "should", "would", "will", "shall", "may", "might", "must", "not", "any", "all", "our",
]);

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);
}

/**
 * Local deterministic provider. It performs extractive composition over the
 * authorized excerpts only: no network, no invention. Output is explicitly
 * labelled as locally composed so it is never mistaken for a model response.
 */
function localCompletion(req: CompletionRequest): CompletionResult {
  const started = Date.now();
  const questionTokens = new Set(
    (req.question ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      // Stopwords would otherwise match almost every sentence.
      .filter((t) => t.length > 2 && !STOPWORDS.has(t)),
  );

  if (req.contexts.length === 0) {
    return {
      text:
        "No authorized context records matched this question, so there is nothing to answer from. " +
        "Nothing has been inferred or fabricated — add or grant access to a relevant context record and ask again.",
      provider: "mock",
      model: "contextos-extractive-v1",
      promptTokens: estimateTokens(req.prompt),
      completionTokens: 40,
      latencyMs: Date.now() - started,
      local: true,
      citedIds: [],
    };
  }

  const scored: { text: string; title: string; score: number; index: number }[] = [];
  req.contexts.forEach((ctx, index) => {
    for (const sentence of sentences(ctx.content).slice(0, 40)) {
      const tokens = sentence.toLowerCase().split(/[^a-z0-9]+/);
      let overlap = 0;
      for (const t of tokens) if (questionTokens.has(t)) overlap += 1;
      if (overlap > 0) scored.push({ text: sentence, title: ctx.title, score: overlap, index });
    }
  });
  scored.sort((a, b) => b.score - a.score);
  // A question made only of stopwords ("hi", "what is this") still has to
  // produce an honest non-answer rather than matching every sentence.
  const picked = !req.question
    ? // No question supplied (summarise/extract mode): take the leading
      // sentences verbatim instead of inventing a narrative.
      req.contexts
        .flatMap((c, index) =>
          sentences(c.content)
            .slice(0, 2)
            .map((text) => ({ text, title: c.title, score: 0, index })),
        )
        .slice(0, 4)
    : scored.slice(0, 4);

  const lines: string[] = [];
  lines.push("**Locally composed from your authorized context** (extractive, no model call):");
  lines.push("");
  if (picked.length === 0) {
    lines.push(
      `Your authorized records do not contain a direct answer to this question. The closest records are: ${req.contexts
        .slice(0, 3)
        .map((c) => `“${c.title}”`)
        .join(", ")}.`,
    );
  } else {
    for (const p of picked) {
      lines.push(`- ${p.text} [${p.index + 1}] _(${p.title})_`);
    }
  }
  lines.push("");
  lines.push(
    `Grounded in ${req.contexts.length} authorized record${req.contexts.length === 1 ? "" : "s"}. No information outside these records was used.`,
  );

  const text = lines.join("\n");
  return {
    text,
    provider: "mock",
    model: "contextos-extractive-v1",
    promptTokens: estimateTokens(req.prompt + req.system),
    completionTokens: estimateTokens(text),
    latencyMs: Date.now() - started,
    local: true,
    citedIds: [
      ...new Set(
        picked
          .map((p) => req.contexts[p.index]?.id)
          .filter((id): id is string => Boolean(id)),
      ),
    ],
  };
}

async function openAICompletion(req: CompletionRequest): Promise<CompletionResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new AppError("PROVIDER_ERROR", "OPENAI_API_KEY is required when AI_PROVIDER=openai.", 503);
  }
  const base = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";
  const started = Date.now();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: req.temperature ?? 0.2,
        max_tokens: req.maxTokens ?? 700,
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.prompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      logger.error("ai.chat_failed", { status: res.status, bodyLength: body.length });
      throw new AppError("PROVIDER_ERROR", "The AI provider rejected the request. Try again shortly.", 502);
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const text = json.choices?.[0]?.message?.content?.trim();
    if (!text) throw new AppError("PROVIDER_ERROR", "The AI provider returned an empty response.", 502);
    // Map inline [n] markers back to real context ids; without markers, fall
    // back to every supplied record rather than claiming nothing was used.
    const citedIds: string[] = [];
    for (const match of text.matchAll(/\[(\d+)\]/g)) {
      const ctx = req.contexts[Number(match[1]) - 1];
      if (ctx && !citedIds.includes(ctx.id)) citedIds.push(ctx.id);
    }
    return {
      text,
      provider: "openai",
      model,
      promptTokens: json.usage?.prompt_tokens ?? estimateTokens(req.prompt),
      completionTokens: json.usage?.completion_tokens ?? estimateTokens(text),
      latencyMs: Date.now() - started,
      local: false,
      citedIds: citedIds.length > 0 ? citedIds : req.contexts.map((c) => c.id),
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AppError("PROVIDER_ERROR", "The AI provider timed out.", 504);
    }
    logger.error("ai.chat_exception", { message: err instanceof Error ? err.message : "unknown" });
    throw new AppError("PROVIDER_ERROR", "Could not reach the AI provider.", 502);
  } finally {
    clearTimeout(timeout);
  }
}

export async function complete(req: CompletionRequest): Promise<CompletionResult> {
  return aiProviderName() === "openai" ? openAICompletion(req) : localCompletion(req);
}

export function providerStatus() {
  const name = aiProviderName();
  return {
    name,
    model: name === "openai" ? process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini" : "contextos-extractive-v1",
    configured: name === "mock" ? true : Boolean(process.env.OPENAI_API_KEY),
    embeddingModel:
      name === "openai" ? process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small" : "contextos-local-hash-v1",
    local: name === "mock",
  };
}
