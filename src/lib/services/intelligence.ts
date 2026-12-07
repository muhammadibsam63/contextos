import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { AppError, notFound } from "@/lib/api/errors";
import { Context, ContextRelationship } from "@/lib/models/context";
import { AIConversation, AIMessage, UsageRecord } from "@/lib/models/ai";
import { User } from "@/lib/models/user";
import { PLAN_LIMITS, type Citation } from "@/lib/domain";
import type { Actor } from "@/lib/api/actor";
import { retrieve, type ScoredContext } from "@/lib/services/retrieval";
import { complete, providerStatus } from "@/lib/ai/provider";
import { cosineSimilarity, buildEmbedding } from "@/lib/ai/embeddings";
import { recordActivity } from "@/lib/services/audit";
import { getContext } from "@/lib/services/context";
import { logger } from "@/lib/logger";

const SYSTEM_PROMPT = [
  "You are the CONTEXTOS intelligence engine.",
  "Answer strictly from the CONTEXT RECORDS supplied in the prompt. These are the only facts available.",
  "If the records do not contain the answer, say so plainly and name what is missing. Never invent records, people, numbers or links.",
  "Cite records inline using their numeric markers, for example [1] or [2].",
  "Separate what the records state from any inference you make; label inference explicitly as 'Inference:'.",
  "Be concise: 3-6 sentences unless the question requires a list.",
].join(" ");

async function assertAiQuota(actor: Actor): Promise<void> {
  const user = await User.findById(actor.userId).select("plan").lean();
  const plan = user?.plan ?? "free";
  const monthlyLimit = Number(process.env.AI_MONTHLY_TOKEN_QUOTA ?? PLAN_LIMITS[plan].aiTokens);
  const since = new Date();
  since.setUTCDate(1);
  since.setUTCHours(0, 0, 0, 0);
  const rows = await UsageRecord.aggregate<{ total: number }>([
    { $match: { subjectType: "user", subjectId: new Types.ObjectId(actor.userId), metric: "tokens", createdAt: { $gte: since } } },
    { $group: { _id: null, total: { $sum: "$quantity" } } },
    { $project: { _id: 0, total: 1 } },
  ]);
  const used = rows[0]?.total ?? 0;
  if (used >= monthlyLimit) {
    throw new AppError(
      "QUOTA_EXCEEDED",
      `You have used ${used.toLocaleString()} of ${monthlyLimit.toLocaleString()} AI tokens this period.`,
      402,
      { used, limit: monthlyLimit },
    );
  }
}

export interface AnswerResult {
  answer: string;
  citations: Citation[];
  retrieved: ScoredContext[];
  provider: { name: string; model: string; local: boolean };
  tokens: { prompt: number; completion: number };
  latencyMs: number;
  conversationId: string;
}

export async function answerQuestion(
  actor: Actor,
  input: { question: string; limit?: number; conversationId?: string },
): Promise<AnswerResult> {
  await connectDB();
  await assertAiQuota(actor);

  const retrieval = await retrieve(actor, input.question, {
    limit: input.limit ?? 5,
    mode: "hybrid",
    expandGraph: true,
  });

  // Community/user records only — retrieval already applied the visibility filter.
  // Prefer genuinely matched records; fall back to the nearest authorized ones so
  // a broad question still has an honest base rather than an empty prompt.
  const matched = retrieval.results.filter((r) => r.score > 0);
  const usable = matched.length > 0 ? matched.slice(0, 6) : retrieval.results.slice(0, 4);
  const docs = await Context.find({ _id: { $in: usable.map((r) => new Types.ObjectId(r.id)) } }).lean();
  const byId = new Map(docs.map((d) => [String(d._id), d]));

  const promptBlocks = usable
    .map((r, i) => {
      const doc = byId.get(r.id);
      const body = (doc?.content ?? r.description).slice(0, 4000);
      return `[${i + 1}] id=${r.id} title="${r.title}" type=${r.type}\n${body}`;
    })
    .join("\n\n");

  // Follow-up questions need the thread, otherwise "and the rollback?" loses
  // the subject. Only messages from this user's own conversation are loaded.
  let transcript = "";
  if (input.conversationId && Types.ObjectId.isValid(input.conversationId)) {
    const prior = await AIMessage.find({ conversationId: input.conversationId })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();
    const ordered = prior.reverse();
    if (ordered.length > 0) {
      transcript = ordered
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content.slice(0, 900)}`)
        .join("\n");
    }
  }

  const promptParts = [`Question: ${input.question}`];
  if (transcript) promptParts.push(`CONVERSATION SO FAR:\n${transcript}`);
  promptParts.push(
    usable.length === 0
      ? "CONTEXT RECORDS: (none matched)"
      : `CONTEXT RECORDS (authorized for this user):\n\n${promptBlocks}`,
  );
  const prompt = promptParts.join("\n\n");

  const completion = await complete({
    system: SYSTEM_PROMPT,
    prompt,
    question: input.question,
    contexts: usable.map((r) => ({
      id: r.id,
      title: r.title,
      content: (byId.get(r.id)?.content ?? r.description).slice(0, 4000),
      score: r.score,
    })),
  });

  const cited = new Set(completion.citedIds);
  const citations: Citation[] = usable
    .filter((r) => cited.has(r.id))
    .map((r) => ({
      contextId: r.id,
      title: r.title,
      snippet: r.snippet.slice(0, 200),
    }));

  let conversationId = input.conversationId;
  if (conversationId) {
    const conv = await AIConversation.findOne({ _id: conversationId, userId: actor.userId });
    if (!conv) throw notFound("Conversation");
    conv.title = conv.title || input.question.slice(0, 80);
    conv.contextIds = usable.map((r) => new Types.ObjectId(r.id));
    await conv.save();
  } else {
    const conv = await AIConversation.create({
      userId: actor.userId,
      title: input.question.slice(0, 80),
      contextIds: usable.map((r) => new Types.ObjectId(r.id)),
    });
    conversationId = String(conv._id);
  }

  await AIMessage.create([
    { conversationId, role: "user", content: input.question },
    {
      conversationId,
      role: "assistant",
      content: completion.text,
      citations,
      provider: completion.provider,
      model: completion.model,
      promptTokens: completion.promptTokens,
      completionTokens: completion.completionTokens,
      latencyMs: completion.latencyMs,
    },
  ]);

  await UsageRecord.create({
    subjectType: "user",
    subjectId: actor.userId,
    metric: "tokens",
    quantity: completion.promptTokens + completion.completionTokens,
    provider: completion.provider,
    model: completion.model,
  });

  await recordActivity({
    actorId: actor.userId,
    actorLabel: actor.label,
    actorType: actor.kind === "application" ? "application" : "user",
    action: "ai.query",
    resourceType: "conversation",
    resourceId: conversationId,
    metadata: {
      retrieved: usable.length,
      provider: completion.provider,
      tokens: completion.promptTokens + completion.completionTokens,
    },
  });

  return {
    answer: completion.text,
    citations,
    retrieved: usable,
    provider: { name: completion.provider, model: completion.model, local: completion.local },
    tokens: { prompt: completion.promptTokens, completion: completion.completionTokens },
    latencyMs: completion.latencyMs,
    conversationId,
  };
}

export async function summarizeContext(actor: Actor, contextId: string) {
  const ctx = await getContext(actor, contextId);
  if (!ctx.content.trim()) {
    throw new AppError("VALIDATION_ERROR", "This context has no content to summarise.", 422);
  }
  await assertAiQuota(actor);
  const completion = await complete({
    system:
      "Summarise the supplied context record for its owner. Use only what the record states. Return 3-5 short bullet points, then one line 'Key entities:' listing names that appear verbatim. Do not invent anything.",
    prompt: `Title: ${ctx.title}\nType: ${ctx.type}\n\n${ctx.content.slice(0, 12_000)}`,
    contexts: [{ id: ctx.id, title: ctx.title, content: ctx.content, score: 1 }],
    maxTokens: 400,
  });
  await UsageRecord.create({
    subjectType: "user",
    subjectId: actor.userId,
    metric: "tokens",
    quantity: completion.promptTokens + completion.completionTokens,
    provider: completion.provider,
    model: completion.model,
  });
  return {
    summary: completion.text,
    provider: completion.provider,
    model: completion.model,
    local: completion.local,
  };
}

/** Suggests near-duplicate/related context. Always stored as `suggested`. */
export async function suggestRelationships(actor: Actor, contextId: string) {
  const ctx = await getContext(actor, contextId);
  const docs = await Context.find({ ownerId: actor.userId, _id: { $ne: new Types.ObjectId(contextId) }, status: "active" })
    .limit(200)
    .lean();
  const embedding = ctx.content ? (await buildEmbedding(`${ctx.title}\n${ctx.description}\n${ctx.content}`)).vector : null;
  const ranked = docs
    .map((d) => ({ doc: d, score: cosineSimilarity(embedding, d.embedding) }))
    .filter((d) => d.score > 0.25)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const created = [];
  for (const { doc, score } of ranked) {
    const existing = await ContextRelationship.findOne({
      $or: [
        { fromId: new Types.ObjectId(contextId), toId: doc._id },
        { fromId: doc._id, toId: new Types.ObjectId(contextId) },
      ],
    });
    if (existing) continue;
    const rel = await ContextRelationship.create({
      fromId: new Types.ObjectId(contextId),
      toId: doc._id,
      type: "RELATED_TO",
      ownerId: actor.userId,
      organizationId: ctx.organizationId ? new Types.ObjectId(ctx.organizationId) : null,
      source: "ai_suggested",
      status: "suggested",
      confidence: Number(score.toFixed(2)),
      createdBy: actor.userId,
      note: "Suggested by embedding similarity — review before accepting.",
    });
    created.push({ id: String(rel._id), title: doc.title, contextId: String(doc._id), confidence: rel.confidence });
  }
  await recordActivity({
    actorId: actor.userId,
    action: "graph.relationship.suggest",
    resourceType: "context",
    resourceId: contextId,
    metadata: { suggestions: created.length, provider: providerStatus().name },
  });
  return created;
}

export async function listConversations(actor: Actor) {
  await connectDB();
  return AIConversation.find({ userId: actor.userId }).sort({ updatedAt: -1 }).limit(20).lean();
}

export async function getConversation(actor: Actor, conversationId: string) {
  await connectDB();
  if (!Types.ObjectId.isValid(conversationId)) throw notFound("Conversation");
  const conv = await AIConversation.findOne({ _id: conversationId, userId: actor.userId }).lean();
  if (!conv) throw notFound("Conversation");
  const messages = await AIMessage.find({ conversationId }).sort({ createdAt: 1 }).limit(100).lean();
  return { conversation: conv, messages };
}

export async function aiUsageThisMonth(actor: Actor) {
  await connectDB();
  const since = new Date();
  since.setUTCDate(1);
  since.setUTCHours(0, 0, 0, 0);
  const rows = await UsageRecord.aggregate<{ total: number; calls: number }>([
    { $match: { subjectType: "user", subjectId: new Types.ObjectId(actor.userId), metric: "tokens", createdAt: { $gte: since } } },
    { $group: { _id: null, total: { $sum: "$quantity" }, calls: { $sum: 1 } } },
  ]);
  const used = rows[0]?.total ?? 0;
  const user = await User.findById(actor.userId).select("plan").lean();
  const limit = Number(process.env.AI_MONTHLY_TOKEN_QUOTA ?? PLAN_LIMITS[user?.plan ?? "free"].aiTokens);
  return { used, calls: rows[0]?.calls ?? 0, limit, provider: providerStatus() };
}

export async function logProviderFailure(scope: string, message: string) {
  logger.error("ai.provider_failure", { scope, message });
}
