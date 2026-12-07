import "server-only";
import { FilterQuery, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { AppError, forbidden, notFound } from "@/lib/api/errors";
import { Context, ContextRelationship, ContextVersion, type ContextDoc } from "@/lib/models/context";
import { Membership } from "@/lib/models/organization";
import { Permission } from "@/lib/models/exchange";
import { User } from "@/lib/models/user";
import { PLAN_LIMITS, type ContextType, type Visibility } from "@/lib/domain";
import type { Actor } from "@/lib/api/actor";
import { grantedContextIds } from "@/lib/services/permission";
import { buildEmbedding } from "@/lib/ai/embeddings";
import { recordActivity } from "@/lib/services/audit";
import { logger } from "@/lib/logger";

export interface ContextView {
  id: string;
  ownerId: string;
  organizationId: string | null;
  title: string;
  description: string;
  content: string;
  type: ContextType;
  tags: string[];
  metadata: Record<string, unknown>;
  visibility: Visibility;
  version: number;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
  access: "owner" | "organization" | "granted";
}

function toView(doc: ContextDoc, access: ContextView["access"]): ContextView {
  return {
    id: String(doc._id),
    ownerId: String(doc.ownerId),
    organizationId: doc.organizationId ? String(doc.organizationId) : null,
    title: doc.title,
    description: doc.description,
    content: doc.content,
    type: doc.type,
    tags: doc.tags ?? [],
    metadata: (doc.metadata as Record<string, unknown>) ?? {},
    visibility: doc.visibility,
    version: doc.version,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
    access,
  };
}

export function searchTokensFor(input: { title: string; description?: string; content?: string; tags?: string[] }) {
  return [input.title, input.description ?? "", (input.content ?? "").slice(0, 20_000), (input.tags ?? []).join(" ")]
    .join(" \n ")
    .toLowerCase();
}

/** Organization ids the actor can see shared context in. */
export async function actorOrganizationIds(actor: Actor): Promise<string[]> {
  if (actor.kind === "application") return [];
  if (actor.organizationId) return [actor.organizationId];
  const memberships = await Membership.find({ userId: actor.userId, status: "active" }).lean();
  return memberships.map((m) => String(m.organizationId));
}

/**
 * Tenant-aware filter applied to every context read. Nothing outside this
 * filter can be returned by list, search or retrieval.
 */
export async function visibleContextFilter(actor: Actor): Promise<FilterQuery<ContextDoc>> {
  if (actor.kind === "application") {
    if (!actor.applicationId) return { _id: { $in: [] } };
    const granted = await grantedContextIds(actor.applicationId, "read");
    return { _id: { $in: granted.map((id) => new Types.ObjectId(id)) }, visibility: "exchange" };
  }
  const orgIds = await actorOrganizationIds(actor);
  const clauses: FilterQuery<ContextDoc>[] = [{ ownerId: new Types.ObjectId(actor.userId) }];
  if (orgIds.length > 0) {
    clauses.push({
      organizationId: { $in: orgIds.map((id) => new Types.ObjectId(id)) },
      visibility: "organization",
    });
  }
  // explicit grants made directly to this user
  const direct = await Permission.find({
    subjectType: "user",
    subjectId: actor.userId,
    resourceType: "context",
    actions: "read",
    revokedAt: null,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  })
    .select("resourceId")
    .lean();
  if (direct.length > 0) {
    clauses.push({ _id: { $in: direct.map((d) => new Types.ObjectId(String(d.resourceId))) } });
  }
  return { $or: clauses };
}

export async function assertContextAccess(
  actor: Actor,
  doc: Pick<ContextDoc, "_id" | "ownerId" | "organizationId" | "visibility">,
  action: "read" | "write",
): Promise<ContextView["access"]> {
  // Application tokens carry the consenting user's id, so they must never be
  // treated as the owner. They can only reach records through an explicit grant.
  if (actor.kind !== "application" && String(doc.ownerId) === actor.userId) return "owner";

  if (actor.kind === "application") {
    if (!actor.applicationId) throw forbidden();
    const grant = await Permission.findOne({
      subjectType: "application",
      subjectId: actor.applicationId,
      resourceType: "context",
      resourceId: doc._id,
      actions: action,
      revokedAt: null,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
    }).lean();
    if (!grant || doc.visibility !== "exchange") throw forbidden();
    return "granted";
  }

  const orgId = doc.organizationId ? String(doc.organizationId) : null;
  if (orgId) {
    const membership = await Membership.findOne({ organizationId: orgId, userId: actor.userId, status: "active" }).lean();
    if (membership) {
      if (doc.visibility === "private") throw forbidden();
      if (action === "read") return "organization";
      if (membership.role === "admin" || membership.role === "owner") return "organization";
      throw forbidden("Only organization administrators can edit shared context.");
    }
  }

  if (action === "read") {
    const grant = await Permission.findOne({
      subjectType: "user",
      subjectId: actor.userId,
      resourceType: "context",
      resourceId: doc._id,
      actions: "read",
      revokedAt: null,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
    }).lean();
    if (grant) return "granted";
  }

  throw forbidden();
}

/** Plan quota enforced server-side before every write. */
export async function assertContextQuota(actor: Actor): Promise<void> {
  const user = await User.findById(actor.userId).select("plan").lean();
  const plan = user?.plan ?? "free";
  const limit = PLAN_LIMITS[plan].contexts;
  const count = await Context.countDocuments({ ownerId: actor.userId, status: { $ne: "archived" } });
  if (count >= limit) {
    throw new AppError(
      "QUOTA_EXCEEDED",
      `Your ${PLAN_LIMITS[plan].label} plan allows ${limit} active context records. Archive or delete some, or upgrade.`,
      402,
      { limit, used: count, plan },
    );
  }
}

export interface ListOptions {
  q?: string;
  type?: ContextType;
  status?: "active" | "archived" | "all";
  tag?: string;
  visibility?: Visibility;
  sort?: "updated" | "created" | "title";
  page?: number;
  pageSize?: number;
}

export async function listContexts(actor: Actor, opts: ListOptions = {}) {
  await connectDB();
  const page = opts.page ?? 1;
  const pageSize = Math.min(opts.pageSize ?? 12, 50);
  const filter: FilterQuery<ContextDoc> = { ...(await visibleContextFilter(actor)) };

  if (opts.status && opts.status !== "all") filter.status = opts.status;
  else if (!opts.status) filter.status = "active";
  if (opts.type) filter.type = opts.type;
  if (opts.tag) filter.tags = opts.tag;
  if (opts.visibility) filter.visibility = opts.visibility;
  if (opts.q) {
    const rx = new RegExp(opts.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$and = [{ $or: [{ title: rx }, { description: rx }, { tags: rx }, { searchTokens: rx }] }];
  }

  const sort: Record<string, 1 | -1> =
    opts.sort === "created" ? { createdAt: -1 } : opts.sort === "title" ? { title: 1 } : { updatedAt: -1 };

  const [docs, total] = await Promise.all([
    Context.find(filter).sort(sort).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Context.countDocuments(filter),
  ]);

  return {
    items: docs.map((d) =>
      toView(
        d as unknown as ContextDoc,
        actor.kind !== "application" && String(d.ownerId) === actor.userId ? "owner" : "organization",
      ),
    ),
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  };
}

export async function getContext(actor: Actor, id: string): Promise<ContextView> {
  await connectDB();
  if (!Types.ObjectId.isValid(id)) throw notFound("Context");
  const doc = await Context.findById(id).lean();
  if (!doc) throw notFound("Context");
  const access = await assertContextAccess(actor, doc as unknown as ContextDoc, "read");
  return toView(doc as unknown as ContextDoc, access);
}

export interface CreateContextInput {
  title: string;
  description?: string;
  content?: string;
  type: ContextType;
  tags?: string[];
  metadata?: Record<string, unknown>;
  visibility: Visibility;
  organizationId?: string | null;
}

export async function createContext(actor: Actor, input: CreateContextInput): Promise<ContextView> {
  await connectDB();
  if (actor.kind === "application") {
    // Applications may only write to context they already hold a write grant for.
    throw forbidden("Applications cannot create new context records through the API.");
  }
  await assertContextQuota(actor);

  let organizationId: Types.ObjectId | null = null;
  if (input.organizationId) {
    const membership = await Membership.findOne({
      organizationId: input.organizationId,
      userId: actor.userId,
      status: "active",
    }).lean();
    if (!membership || (membership.role !== "admin" && membership.role !== "owner")) {
      throw forbidden("You need an organization admin role to publish context there.");
    }
    organizationId = new Types.ObjectId(input.organizationId);
    if (input.visibility === "private") {
      throw new AppError("VALIDATION_ERROR", "Organization context cannot be private.", 422);
    }
  } else if (input.visibility === "organization") {
    throw new AppError("VALIDATION_ERROR", "Select an organization before sharing with one.", 422);
  }

  const embedding = await safeEmbedding(`${input.title}\n${input.description ?? ""}\n${input.content ?? ""}`);

  const created = await Context.create({
    ownerId: actor.userId,
    organizationId,
    title: input.title,
    description: input.description ?? "",
    content: input.content ?? "",
    type: input.type,
    tags: input.tags ?? [],
    metadata: input.metadata ?? {},
    visibility: input.visibility,
    version: 1,
    status: "active",
    embedding: embedding?.vector ?? null,
    embeddingModel: embedding?.model ?? null,
    searchTokens: searchTokensFor(input),
  });

  await ContextVersion.create({
    contextId: created._id,
    ownerId: actor.userId,
    version: 1,
    title: created.title,
    description: created.description,
    content: created.content,
    type: created.type,
    tags: created.tags,
    editedBy: actor.userId,
    changeNote: "Initial version",
  });

  await recordActivity({
    actorType: actor.kind === "api_key" ? "user" : "user",
    actorId: actor.userId,
    actorLabel: actor.label,
    organizationId: organizationId ? String(organizationId) : null,
    action: "context.create",
    resourceType: "context",
    resourceId: String(created._id),
    metadata: { type: created.type, visibility: created.visibility },
  });

  return toView(created.toObject() as unknown as ContextDoc, "owner");
}

async function safeEmbedding(text: string): Promise<{ vector: number[]; model: string } | null> {
  try {
    return await buildEmbedding(text);
  } catch (err) {
    logger.warn("embedding.failed", { message: err instanceof Error ? err.message : "unknown" });
    return null;
  }
}

export interface UpdateContextInput {
  title?: string;
  description?: string;
  content?: string;
  type?: ContextType;
  tags?: string[];
  metadata?: Record<string, unknown>;
  visibility?: Visibility;
  status?: "active" | "archived";
  changeNote?: string;
}

export async function updateContext(actor: Actor, id: string, patch: UpdateContextInput): Promise<ContextView> {
  await connectDB();
  if (!Types.ObjectId.isValid(id)) throw notFound("Context");
  const doc = await Context.findById(id);
  if (!doc) throw notFound("Context");
  const access = await assertContextAccess(actor, doc.toObject() as unknown as ContextDoc, "write");
  if (doc.status === "archived" && patch.status !== "active" && patch.status !== undefined) {
    throw new AppError("VALIDATION_ERROR", "Restore this context before editing it.", 422);
  }

  const changedFields = Object.keys(patch).filter((k) => k !== "changeNote" && patch[k as keyof UpdateContextInput] !== undefined);
  if (changedFields.length === 0) return toView(doc.toObject() as unknown as ContextDoc, access);
  if (patch.visibility === "organization" && !doc.organizationId) {
    throw new AppError("VALIDATION_ERROR", "Select an organization before sharing with one.", 422);
  }
  if (patch.visibility === "private" && doc.organizationId) {
    throw new AppError("VALIDATION_ERROR", "Organization context cannot be private.", 422);
  }

  if (patch.title !== undefined) doc.title = patch.title;
  if (patch.description !== undefined) doc.description = patch.description;
  if (patch.content !== undefined) doc.content = patch.content;
  if (patch.type !== undefined) doc.type = patch.type;
  if (patch.tags !== undefined) doc.tags = patch.tags;
  if (patch.metadata !== undefined) doc.metadata = patch.metadata;
  if (patch.visibility !== undefined) doc.visibility = patch.visibility;
  if (patch.status !== undefined) doc.status = patch.status;

  doc.version += 1;
  doc.searchTokens = searchTokensFor(doc);

  if (patch.title !== undefined || patch.content !== undefined || patch.description !== undefined) {
    const embedding = await safeEmbedding(`${doc.title}\n${doc.description}\n${doc.content}`);
    if (embedding) {
      doc.embedding = embedding.vector;
      doc.embeddingModel = embedding.model;
    }
  }

  await doc.save();

  await ContextVersion.create({
    contextId: doc._id,
    ownerId: doc.ownerId,
    version: doc.version,
    title: doc.title,
    description: doc.description,
    content: doc.content,
    type: doc.type,
    tags: doc.tags,
    editedBy: actor.userId,
    changeNote: patch.changeNote ?? null,
  });

  await recordActivity({
    actorId: actor.userId,
    actorLabel: actor.label,
    organizationId: doc.organizationId ? String(doc.organizationId) : null,
    action: patch.status === "archived" ? "context.archive" : patch.status === "active" ? "context.restore" : "context.update",
    resourceType: "context",
    resourceId: String(doc._id),
    metadata: { version: doc.version, fields: changedFields },
  });

  return toView(doc.toObject() as unknown as ContextDoc, access);
}

export async function deleteContext(actor: Actor, id: string): Promise<void> {
  await connectDB();
  if (!Types.ObjectId.isValid(id)) throw notFound("Context");
  const doc = await Context.findById(id).lean();
  if (!doc) throw notFound("Context");
  if (actor.kind === "application" || String(doc.ownerId) !== actor.userId) {
    throw forbidden("Only the owner can permanently delete a context record.");
  }

  await Promise.all([
    Context.deleteOne({ _id: doc._id }),
    ContextVersion.deleteMany({ contextId: doc._id }),
    ContextRelationship.deleteMany({ $or: [{ fromId: doc._id }, { toId: doc._id }] }),
    Permission.deleteMany({ resourceType: "context", resourceId: doc._id }),
  ]);

  await recordActivity({
    actorId: actor.userId,
    action: "context.delete",
    resourceType: "context",
    resourceId: id,
    organizationId: doc.organizationId ? String(doc.organizationId) : null,
  });
}

export async function listVersions(actor: Actor, id: string) {
  await connectDB();
  const ctx = await getContext(actor, id);
  const versions = await ContextVersion.find({ contextId: ctx.id }).sort({ version: -1 }).limit(50).lean();
  return versions.map((v) => ({
    id: String(v._id),
    version: v.version,
    title: v.title,
    changeNote: v.changeNote,
    editedBy: String(v.editedBy),
    createdAt: v.createdAt.toISOString(),
  }));
}

export async function restoreVersion(actor: Actor, contextId: string, version: number): Promise<ContextView> {
  await connectDB();
  const versionDoc = await ContextVersion.findOne({ contextId, version }).lean();
  if (!versionDoc) throw notFound("Version");
  return updateContext(actor, contextId, {
    title: versionDoc.title,
    description: versionDoc.description,
    content: versionDoc.content,
    type: versionDoc.type as ContextType,
    tags: versionDoc.tags,
    changeNote: `Restored from version ${version}`,
  });
}

export async function exportContexts(actor: Actor) {
  await connectDB();
  const filter = await visibleContextFilter(actor);
  const docs = await Context.find(filter).limit(5000).lean();
  await recordActivity({
    actorId: actor.userId,
    action: "context.export",
    resourceType: "context",
    metadata: { count: docs.length },
  });
  return docs.map((d) => ({
    title: d.title,
    description: d.description,
    content: d.content,
    type: d.type,
    tags: d.tags,
    visibility: d.visibility,
    createdAt: d.createdAt,
  }));
}

export interface ImportRow {
  title: string;
  description?: string;
  content?: string;
  type?: ContextType;
  tags?: string[];
}

export async function importContexts(actor: Actor, rows: ImportRow[]) {
  const created: string[] = [];
  for (const row of rows.slice(0, 200)) {
    const view = await createContext(actor, {
      title: row.title,
      description: row.description ?? "",
      content: row.content ?? "",
      type: row.type ?? "personal",
      tags: row.tags ?? [],
      visibility: "private",
    });
    created.push(view.id);
  }
  await recordActivity({
    actorId: actor.userId,
    action: "context.import",
    resourceType: "context",
    metadata: { count: created.length },
  });
  return { created: created.length, ids: created };
}
