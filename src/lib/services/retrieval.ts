import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Context, ContextRelationship, type ContextDoc } from "@/lib/models/context";
import { cosineSimilarity, buildEmbedding } from "@/lib/ai/embeddings";
import { visibleContextFilter } from "@/lib/services/context";
import type { Actor } from "@/lib/api/actor";
import type { ContextType } from "@/lib/domain";
import { logger } from "@/lib/logger";

export interface ScoredContext {
  id: string;
  title: string;
  description: string;
  snippet: string;
  type: ContextType;
  tags: string[];
  updatedAt: string;
  score: number;
  signals: { keyword: number; semantic: number; graph: number };
}

export interface RetrievalResult {
  query: string;
  mode: "hybrid" | "keyword" | "semantic";
  candidates: number;
  authorized: number;
  results: ScoredContext[];
  vectorIndexUsed: boolean;
}

function snippet(text: string, query: string, length = 220): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= length) return clean;
  const lower = clean.toLowerCase();
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);
  let idx = -1;
  for (const term of terms) {
    idx = lower.indexOf(term);
    if (idx >= 0) break;
  }
  if (idx < 0) return `${clean.slice(0, length)}…`;
  const start = Math.max(0, idx - 60);
  return `${start > 0 ? "…" : ""}${clean.slice(start, start + length)}…`;
}

function keywordScore(doc: ContextDoc, terms: string[]): number {
  if (terms.length === 0) return 0;
  const title = doc.title.toLowerCase();
  const tags = doc.tags.join(" ").toLowerCase();
  const body = (doc.description + " " + doc.content.slice(0, 20_000)).toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (title.includes(term)) score += 3;
    if (tags.includes(term)) score += 2;
    const occurrences = body.split(term).length - 1;
    score += Math.min(occurrences, 6) * 0.5;
  }
  return score / (terms.length * 3);
}

async function atlasVectorSearch(
  queryVector: number[],
  filter: Record<string, unknown>,
  limit: number,
): Promise<{ ids: string[]; scores: Map<string, number> } | null> {
  const indexName = process.env.ATLAS_VECTOR_INDEX;
  if (!indexName) return null;
  try {
    const rows = (await Context.aggregate([
      {
        $vectorSearch: {
          index: indexName,
          path: "embedding",
          queryVector,
          numCandidates: Math.max(limit * 20, 100),
          limit,
          filter,
        },
      },
      { $project: { _id: 1, score: { $meta: "vectorSearchScore" } } },
    ])) as { _id: Types.ObjectId; score: number }[];
    return {
      ids: rows.map((r) => String(r._id)),
      scores: new Map(rows.map((r) => [String(r._id), r.score])),
    };
  } catch (err) {
    logger.warn("retrieval.vector_search_unavailable", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return null;
  }
}

/**
 * The retrieval pipeline: authorization filter → candidate retrieval → ranking.
 * Candidates are always drawn from the actor's visible set; there is no path
 * that ranks records the actor cannot read.
 */
export async function retrieve(
  actor: Actor,
  query: string,
  opts: { limit?: number; mode?: "hybrid" | "keyword" | "semantic"; types?: ContextType[]; expandGraph?: boolean } = {},
): Promise<RetrievalResult> {
  await connectDB();
  const limit = Math.min(opts.limit ?? 8, 25);
  const mode = opts.mode ?? "hybrid";
  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2)
    .slice(0, 12);

  const baseFilter = await visibleContextFilter(actor);
  const filter = { ...baseFilter, status: "active", ...(opts.types?.length ? { type: { $in: opts.types } } : {}) };

  const pool = await Context.find(filter).sort({ updatedAt: -1 }).limit(400).lean();
  const poolDocs = pool as unknown as ContextDoc[];

  let queryVector: number[] | null = null;
  if (mode !== "keyword") {
    try {
      queryVector = (await buildEmbedding(query)).vector;
    } catch (err) {
      logger.warn("retrieval.embedding_failed", { message: err instanceof Error ? err.message : "unknown" });
    }
  }

  const vectorScores = new Map<string, number>();
  let vectorIndexUsed = false;
  if (mode !== "keyword" && queryVector) {
    const atlas = await atlasVectorSearch(queryVector, filter as Record<string, unknown>, Math.max(limit * 4, 40));
    if (atlas) {
      vectorIndexUsed = true;
      for (const [id, score] of atlas.scores) vectorScores.set(id, score);
    } else {
      for (const doc of poolDocs) {
        vectorScores.set(String(doc._id), cosineSimilarity(queryVector, doc.embedding));
      }
    }
  }

  const scored = poolDocs.map((doc) => {
    const keyword = keywordScore(doc, terms);
    const semantic = Math.max(0, vectorScores.get(String(doc._id)) ?? 0);
    const combined =
      mode === "keyword" ? keyword : mode === "semantic" ? semantic : keyword * 0.55 + semantic * 0.45;
    return { doc, keyword, semantic, combined };
  });

  scored.sort((a, b) => b.combined - a.combined);
  let top = scored.slice(0, limit);

  // Relationship expansion: pull in directly connected confirmed neighbours.
  if (opts.expandGraph && top.length > 0) {
    const ids = top.map((s) => s.doc._id);
    const rels = await ContextRelationship.find({
      status: "confirmed",
      $or: [{ fromId: { $in: ids } }, { toId: { $in: ids } }],
    })
      .limit(60)
      .lean();
    const neighbourIds = new Set<string>();
    for (const r of rels) {
      const from = String(r.fromId);
      const to = String(r.toId);
      if (ids.map(String).includes(from)) neighbourIds.add(to);
      if (ids.map(String).includes(to)) neighbourIds.add(from);
    }
    const known = new Set(top.map((s) => String(s.doc._id)));
    const extras = [...neighbourIds].filter((id) => !known.has(id));
    if (extras.length > 0) {
      const extraDocs = (await Context.find({
        _id: { $in: extras.map((id) => new Types.ObjectId(id)) },
        status: "active",
      })
        .limit(6)
        .lean()) as unknown as ContextDoc[];
      const authorizedExtras = await Context.find({ ...filter, _id: { $in: extraDocs.map((d) => d._id) } })
        .select("_id")
        .lean();
      const allowed = new Set(authorizedExtras.map((d) => String(d._id)));
      for (const doc of extraDocs) {
        if (!allowed.has(String(doc._id))) continue;
        top = [...top, { doc, keyword: 0, semantic: 0, combined: 0.12 }];
      }
    }
  }

  const results: ScoredContext[] = top.map((s) => ({
    id: String(s.doc._id),
    title: s.doc.title,
    description: s.doc.description,
    snippet: snippet(s.doc.content || s.doc.description, query),
    type: s.doc.type,
    tags: s.doc.tags ?? [],
    updatedAt: s.doc.updatedAt.toISOString(),
    score: Number(s.combined.toFixed(4)),
    signals: {
      keyword: Number(s.keyword.toFixed(4)),
      semantic: Number(s.semantic.toFixed(4)),
      graph: s.combined === 0.12 ? 0.12 : 0,
    },
  }));

  return {
    query,
    mode,
    candidates: poolDocs.length,
    authorized: poolDocs.length,
    results,
    vectorIndexUsed,
  };
}

/** Neighbours of a single context, used by the inspector panel. */
export async function neighbours(actor: Actor, contextId: string) {
  await connectDB();
  const visible = await Context.find(await visibleContextFilter(actor)).select("_id title").lean();
  const allowed = new Map(visible.map((c) => [String(c._id), c.title]));
  const rels = await ContextRelationship.find({
    status: { $ne: "rejected" },
    $or: [{ fromId: new Types.ObjectId(contextId) }, { toId: new Types.ObjectId(contextId) }],
  })
    .limit(50)
    .lean();
  return rels
    .map((r) => {
      const otherId = String(r.fromId) === contextId ? String(r.toId) : String(r.fromId);
      const title = allowed.get(otherId);
      if (!title) return null;
      return {
        id: String(r._id),
        contextId: otherId,
        title,
        type: r.type,
        source: r.source,
        status: r.status,
        confidence: r.confidence,
        direction: String(r.fromId) === contextId ? "outgoing" : "incoming",
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);
}
