import "server-only";
import { AppError } from "@/lib/api/errors";
import { aiProviderName, requestedAiProvider, type AiProviderName } from "@/lib/ai/embeddings";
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
  provider: AiProviderName;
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
  "the", "and", "for", "you", "your", "yours", "what", "whats", "which", "who", "whom", "whose", "when", "where",
  "why", "how", "have", "has", "had", "having", "this", "that", "these", "those", "there", "their", "theirs",
  "them", "they", "are", "was", "were", "been", "being", "does", "did", "doing", "can", "could", "should",
  "would", "will", "shall", "may", "might", "must", "not", "any", "all", "our", "ours", "about", "from", "with",
  "into", "onto", "than", "then", "also", "just", "very", "much", "many", "some", "such", "only", "own", "same",
  "tell", "give", "show", "please", "want", "need", "know", "like", "make", "made", "get", "got", "use", "using",
]);

/** Colloquial openers that carry no retrievable intent on their own. */
const GREETINGS = new Set([
  "hi", "hello", "hey", "hii", "helo", "yo", "salam", "salaam", "assalam", "assalamu", "alaikum", "hola", "sup",
]);
const THANKS = new Set(["thanks", "thank", "thx", "shukriya", "shukria", "ty", "great", "nice", "awesome", "perfect", "ok", "okay", "cool"]);
const HELP_PATTERNS = [
  /^(what|who) (can|do) you (do|know|help)/,
  /^what (are|is) you/,
  /^who (are|r) you/,
  /^how (do|does) (this|it|you) work/,
  /^what is (this|contextos)/,
  /^help$/,
  /^what should i ask/,
];

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Light suffix stripping: good enough to match "migration"/"migrations". */
function stem(token: string): string {
  if (token.length > 6 && token.endsWith("ations")) return `${token.slice(0, -7)}ate`;
  if (token.length > 5 && token.endsWith("tion")) return token.slice(0, -3);
  if (token.length > 5 && token.endsWith("ing")) return token.slice(0, -3);
  if (token.length > 5 && token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.length > 5 && token.endsWith("ed")) return token.slice(0, -2);
  if (token.length > 4 && token.endsWith("es") && !token.endsWith("ses")) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss") && !token.endsWith("us")) return token.slice(0, -1);
  return token;
}

function questionStems(question: string): string[] {
  const out: string[] = [];
  for (const raw of words(question)) {
    if (raw.length <= 2 || STOPWORDS.has(raw)) continue;
    const s = stem(raw);
    if (s.length > 2 && !STOPWORDS.has(s) && !out.includes(s)) out.push(s);
  }
  return out;
}

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);
}

function titleCaseSnippet(text: string, max = 120): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function metaAnswer(question: string, contexts: PromptContext[]): string | null {
  const normalized = question.toLowerCase().replace(/[^a-z\s]/g, " ").trim();
  const tokens = normalized.split(/\s+/).filter(Boolean);

  if (tokens.length > 0 && tokens.every((t) => GREETINGS.has(t))) {
    return [
      "Hello. I answer questions using only the context records you are authorized to read, and I cite every record I use.",
      "Ask me things like: “What did we decide about the migration?”, “Summarise the newest project record”, or “Which records mention rollback?”",
      "If a record does not cover something, I will tell you it is missing instead of inventing an answer.",
    ].join("\n\n");
  }

  if (tokens.length > 0 && tokens.length <= 3 && tokens.every((t) => THANKS.has(t))) {
    return "Happy to help. Ask another question whenever you want another answer grounded in your records.";
  }

  if (HELP_PATTERNS.some((re) => re.test(normalized))) {
    return [
      "I am the CONTEXTOS intelligence layer. I retrieve the records you can read, rank them, and compose an answer from them with citations.",
      "I can answer questions about decisions, people, projects, documents and relationships that exist in your workspace. I can also summarise a single record and point out which records are relevant to a topic.",
      "I do not use knowledge from outside your records, so I never invent a fact, a name or a number.",
    ].join("\n\n");
  }

  if (/^(what|which|list|show).*(context|record|workspace|know|have)/.test(normalized) && contexts.length > 0) {
    const listed = contexts.slice(0, 8).map((c) => `${c.title} [${contexts.indexOf(c) + 1}]`);
    return [
      `${contexts.length} authorized record${contexts.length === 1 ? "" : "s"} reached this question. The most relevant are:`,
      listed.map((l) => `• ${l}`).join("\n"),
      "Ask about any of them and I will answer from what the record actually says.",
    ].join("\n\n");
  }

  return null;
}

/**
 * Local deterministic provider. It performs extractive composition over the
 * authorized excerpts only: no network, no invention. Output is explicitly
 * labelled as locally composed so it is never mistaken for a model response.
 */
function localCompletion(req: CompletionRequest): CompletionResult {
  const started = Date.now();
  const rawQuestion = (req.question ?? "").trim();
  const qStems = questionStems(rawQuestion);

  const base = {
    provider: "basic" as const,
    model: "contextos-grounded-v1",
    local: true as const,
  };

  const meta = rawQuestion ? metaAnswer(rawQuestion, req.contexts) : null;
  if (meta) {
    return {
      ...base,
      text: meta,
      promptTokens: estimateTokens(req.prompt),
      completionTokens: estimateTokens(meta),
      latencyMs: Date.now() - started,
      citedIds: [],
    };
  }

  if (req.contexts.length === 0) {
    const text = [
      "There is nothing to answer from yet: no authorized context record matched this question, so I will not guess.",
      "Add a context record (or ask for access to one) and ask again — I answer only from records you can read.",
    ].join("\n\n");
    return {
      ...base,
      text,
      promptTokens: estimateTokens(req.prompt),
      completionTokens: estimateTokens(text),
      latencyMs: Date.now() - started,
      citedIds: [],
    };
  }

  // Inverse document frequency so rare, specific terms outrank common ones.
  const df = new Map<string, number>();
  for (const ctx of req.contexts) {
    const seen = new Set(words(`${ctx.title} ${ctx.content}`).map(stem));
    for (const s of seen) df.set(s, (df.get(s) ?? 0) + 1);
  }
  const idf = (s: string) => 1 + Math.log(req.contexts.length / Math.max(1, df.get(s) ?? 1));

  type Scored = { text: string; title: string; score: number; index: number; position: number };
  const scored: Scored[] = [];

  req.contexts.forEach((ctx, index) => {
    const titleStems = new Set(words(ctx.title).map(stem));
    sentences(ctx.content)
      .slice(0, 80)
      .forEach((sentence, position) => {
        const sentenceStems = new Set(words(sentence).map(stem));
        let score = 0;
        for (const s of qStems) if (sentenceStems.has(s) || titleStems.has(s)) score += idf(s);
        // Reward sentences that cover more of the question, not just one word.
        const coverage = qStems.length > 0 ? qStems.filter((s) => sentenceStems.has(s)).length / qStems.length : 0;
        score *= 1 + coverage;
        // Earlier sentences usually carry the thesis of a record.
        score *= position === 0 ? 1.15 : 1;
        // Skip filler that only matched through the title.
        if (score > 0 && sentenceStems.size > 4) scored.push({ text: sentence, title: ctx.title, score, index, position });
      });
  });

  scored.sort((a, b) => b.score - a.score || a.position - b.position);

  const picked: Scored[] = [];
  const seenText = new Set<string>();
  for (const candidate of scored) {
    const key = candidate.text.toLowerCase().slice(0, 80);
    if (seenText.has(key)) continue;
    seenText.add(key);
    picked.push(candidate);
    if (picked.length >= 4) break;
  }

  const citationIndex = (index: number) => index + 1;
  const lines: string[] = [];

  const lead = picked[0];
  if (lead) {
    // Lead with the single best sentence so the answer opens with the point.
    lines.push(`${lead.text.replace(/[.\s]+$/, "")}. [${citationIndex(lead.index)}]`);
    if (picked.length > 1) {
      lines.push("");
      lines.push("Supporting detail:");
      for (const p of picked.slice(1)) {
        lines.push(`• ${p.text} [${citationIndex(p.index)}] _(${p.title})_`);
      }
    }
    lines.push("");
    const usedRecords = new Set(picked.map((p) => p.index)).size;
    lines.push(
      `Grounded in ${usedRecords} of ${req.contexts.length} authorized record${req.contexts.length === 1 ? "" : "s"} you can read. Nothing outside them was used.`,
    );
  } else {
    // No sentence matched, but records were supplied: be useful about that.
    lines.push("Your authorized records do not contain a direct answer to this question.");
    lines.push("");
    lines.push("Closest records I could reach:");
    for (const ctx of req.contexts.slice(0, 3)) {
      lines.push(`• ${ctx.title} [${req.contexts.indexOf(ctx) + 1}] — ${titleCaseSnippet(ctx.content, 110)}`);
    }
    lines.push("");
    lines.push(
      "Try naming the project, person or document you mean, or add a record that covers this topic. I will not fill the gap with outside knowledge.",
    );
  }

  const text = lines.join("\n");
  const citedIds = [
    ...new Set(
      picked
        .map((p) => req.contexts[p.index]?.id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  return {
    ...base,
    text,
    promptTokens: estimateTokens(req.prompt + req.system),
    completionTokens: estimateTokens(text),
    latencyMs: Date.now() - started,
    citedIds,
  };
}

async function cloudCompletion(
  req: CompletionRequest,
  provider: "openai" | "openrouter",
): Promise<CompletionResult> {
  const apiKey = provider === "openrouter" ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // aiProviderName() already falls back to Basic mode without a key; this
    // guard only fires on a direct call, and Basic mode still answers.
    return localCompletion(req);
  }
  const base =
    provider === "openrouter"
      ? process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1"
      : process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
  const model =
    provider === "openrouter"
      ? process.env.OPENROUTER_MODEL ?? "openrouter/free"
      : process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";
  const started = Date.now();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
        ...(provider === "openrouter"
          ? { "http-referer": process.env.APP_URL ?? "https://contextos-six.vercel.app", "x-title": "CONTEXTOS" }
          : {}),
      },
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
      provider,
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
  const name = aiProviderName();
  return name === "basic" ? localCompletion(req) : cloudCompletion(req, name);
}

export function providerStatus() {
  const name = aiProviderName();
  const requested = requestedAiProvider();
  const keyMissing = requested !== "basic" && name === "basic";
  return {
    name,
    requested,
    label: name === "basic" ? "Basic mode" : name === "openrouter" ? "OpenRouter" : "OpenAI",
    model:
      name === "openai"
        ? process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini"
        : name === "openrouter"
          ? process.env.OPENROUTER_MODEL ?? "openrouter/free"
          : "contextos-grounded-v1",
    configured: !keyMissing,
    keyMissing,
    embeddingModel:
      name === "openai" ? process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small" : "contextos-local-hash-v1",
    local: name === "basic",
  };
}
