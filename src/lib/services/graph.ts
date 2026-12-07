import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { AppError, notFound } from "@/lib/api/errors";
import { Context, ContextRelationship } from "@/lib/models/context";
import { Document } from "@/lib/models/document";
import type { EdgeType, NodeType } from "@/lib/domain";
import type { Actor } from "@/lib/api/actor";
import { recordActivity } from "@/lib/services/audit";
import { visibleContextFilter } from "@/lib/services/context";

export interface GraphNode {
  id: string;
  kind: NodeType;
  label: string;
  subtitle: string | null;
  contextType?: string;
  status?: string;
  href: string | null;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  sourceKind: "user" | "ai_suggested";
  status: "confirmed" | "suggested" | "rejected";
  confidence: number | null;
}

export interface GraphPayload {
  nodes: GraphNode[];
  edges: GraphEdge[];
  truncated: boolean;
}

const MAX_NODES = 300;

/**
 * Builds the graph strictly from records the actor may read. Edges whose
 * endpoints fall outside the visible set are dropped, so the visualisation can
 * never imply access to hidden data.
 */
export async function getGraph(actor: Actor, opts: { includeSuggestions?: boolean } = {}): Promise<GraphPayload> {
  await connectDB();
  const filter = await visibleContextFilter(actor);
  const contexts = await Context.find(filter).sort({ updatedAt: -1 }).limit(MAX_NODES).lean();
  const visibleIds = new Set(contexts.map((c) => String(c._id)));

  const nodes: GraphNode[] = contexts.map((c) => ({
    id: String(c._id),
    kind: "context",
    label: c.title,
    subtitle: c.description || null,
    contextType: c.type,
    status: c.status,
    href: `/app/contexts/${String(c._id)}`,
  }));

  if (actor.kind !== "application") {
    const docs = await Document.find({ ownerId: actor.userId, contextId: { $ne: null } })
      .select("filename contextId mimeType")
      .limit(120)
      .lean();
    for (const d of docs) {
      const ctxId = d.contextId ? String(d.contextId) : null;
      if (!ctxId || !visibleIds.has(ctxId)) continue;
      const id = `doc:${String(d._id)}`;
      nodes.push({
        id,
        kind: "document",
        label: d.filename,
        subtitle: d.mimeType,
        href: `/app/knowledge`,
      });
    }
  }

  const relationshipFilter: Record<string, unknown> = {
    $or: [{ fromId: { $in: [...visibleIds].map((id) => new Types.ObjectId(id)) } }],
  };
  const relationships = await ContextRelationship.find(relationshipFilter)
    .sort({ createdAt: -1 })
    .limit(600)
    .lean();

  const edges: GraphEdge[] = relationships
    .filter((r) => visibleIds.has(String(r.fromId)) && visibleIds.has(String(r.toId)))
    .filter((r) => (opts.includeSuggestions ? r.status !== "rejected" : r.status === "confirmed"))
    .map((r) => ({
      id: String(r._id),
      source: String(r.fromId),
      target: String(r.toId),
      type: r.type,
      sourceKind: r.source,
      status: r.status,
      confidence: r.confidence,
    }));

  return { nodes, edges, truncated: contexts.length >= MAX_NODES };
}

export async function createRelationship(
  actor: Actor,
  input: { fromId: string; toId: string; type: EdgeType; note?: string },
) {
  await connectDB();
  if (actor.kind === "application") {
    throw new AppError("FORBIDDEN", "Applications cannot modify the graph.", 403);
  }
  if (input.fromId === input.toId) {
    throw new AppError("VALIDATION_ERROR", "A context cannot relate to itself.", 422);
  }
  const [from, to] = await Promise.all([Context.findById(input.fromId).lean(), Context.findById(input.toId).lean()]);
  if (!from || !to) throw notFound("Context");
  if (String(from.ownerId) !== actor.userId || String(to.ownerId) !== actor.userId) {
    throw new AppError("FORBIDDEN", "You can only relate context records you own.", 403);
  }

  const edge = await ContextRelationship.findOneAndUpdate(
    { fromId: from._id, toId: to._id, type: input.type },
    {
      $set: {
        ownerId: actor.userId,
        organizationId: from.organizationId ?? null,
        createdBy: actor.userId,
        note: input.note ?? null,
        source: "user",
        status: "confirmed",
        confidence: null,
      },
    },
    { upsert: true, new: true },
  ).lean();

  await recordActivity({
    actorId: actor.userId,
    action: "graph.relationship.create",
    resourceType: "context",
    resourceId: input.fromId,
    metadata: { toId: input.toId, type: input.type },
  });

  return edge;
}

export async function decideSuggestion(
  actor: Actor,
  relationshipId: string,
  decision: "accept" | "reject",
) {
  await connectDB();
  const rel = await ContextRelationship.findById(relationshipId);
  if (!rel) throw notFound("Relationship");
  if (String(rel.ownerId) !== actor.userId) throw new AppError("FORBIDDEN", "Not your relationship.", 403);
  if (rel.source !== "ai_suggested") {
    throw new AppError("VALIDATION_ERROR", "Only AI suggestions can be accepted or rejected.", 422);
  }
  rel.status = decision === "accept" ? "confirmed" : "rejected";
  if (decision === "accept") rel.source = "user";
  await rel.save();
  await recordActivity({
    actorId: actor.userId,
    action: decision === "accept" ? "graph.relationship.create" : "graph.relationship.reject",
    resourceType: "context",
    resourceId: String(rel.fromId),
    metadata: { relationshipId, decision },
  });
  return rel.toObject();
}
