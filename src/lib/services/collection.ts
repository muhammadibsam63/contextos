import "server-only";
import type { Actor } from "@/lib/api/actor";
import { AppError } from "@/lib/api/errors";
import { connectDB } from "@/lib/db";
import { Collection, type CollectionDoc } from "@/lib/models/collection";
import { Context } from "@/lib/models/context";
import { visibleContextFilter } from "@/lib/services/context";

export interface CollectionView {
  id: string;
  name: string;
  slug: string;
  description: string;
  contextIds: string[];
  createdAt: string;
  updatedAt: string;
}

function toView(doc: CollectionDoc): CollectionView {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    contextIds: doc.contextIds.map(String),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
  return base || "collection";
}

/** Collections are owned by the caller; organization-scoped collections are visible
 *  to members but only the owner may modify them. */
export async function listCollections(actor: Actor): Promise<CollectionView[]> {
  await connectDB();
  const docs = await Collection.find({ userId: actor.userId }).sort({ updatedAt: -1 }).lean();
  return (docs as unknown as CollectionDoc[]).map(toView);
}

async function assertOwnedCollection(actor: Actor, id: string): Promise<CollectionDoc> {
  await connectDB();
  const doc = await Collection.findById(id).lean();
  if (!doc) throw new AppError("NOT_FOUND", "Collection not found.", 404);
  if (String(doc.userId) !== actor.userId) throw new AppError("FORBIDDEN", "Not your collection.", 403);
  return doc as unknown as CollectionDoc;
}

/** Every context id is checked against the actor's visible set before it can be collected. */
export async function assertCollectableContexts(actor: Actor, contextIds: string[]): Promise<string[]> {
  if (contextIds.length === 0) return [];
  await connectDB();
  const unique = [...new Set(contextIds)];
  const filter = { ...(await visibleContextFilter(actor)), _id: { $in: unique } };
  const found = await Context.find(filter).select("_id").lean();
  const visible = new Set(found.map((row) => String(row._id)));
  const denied = unique.filter((id) => !visible.has(id));
  if (denied.length > 0) {
    throw new AppError("FORBIDDEN", "One or more records are not visible to you.", 403, { denied });
  }
  return unique;
}

export async function createCollection(
  actor: Actor,
  input: { name: string; description?: string; contextIds?: string[] },
): Promise<CollectionView> {
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions create collections.", 403);
  const contextIds = await assertCollectableContexts(actor, input.contextIds ?? []);
  await connectDB();

  const slug = slugify(input.name);
  const existing = await Collection.findOne({ userId: actor.userId, slug }).lean();
  if (existing) throw new AppError("CONFLICT", "You already have a collection with that name.", 409);

  const doc = await Collection.create({
    userId: actor.userId,
    name: input.name.trim(),
    slug,
    description: input.description?.trim() ?? "",
    contextIds,
  });
  return toView(doc.toObject() as CollectionDoc);
}

export async function updateCollection(
  actor: Actor,
  id: string,
  patch: { name?: string; description?: string; contextIds?: string[] },
): Promise<CollectionView> {
  const doc = await assertOwnedCollection(actor, id);
  const set: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    set.name = patch.name.trim();
    set.slug = slugify(patch.name);
  }
  if (patch.description !== undefined) set.description = patch.description.trim();
  if (patch.contextIds !== undefined) set.contextIds = await assertCollectableContexts(actor, patch.contextIds);

  const updated = await Collection.findByIdAndUpdate(doc._id, { $set: set }, { new: true }).lean();
  return toView(updated as unknown as CollectionDoc);
}

export async function deleteCollection(actor: Actor, id: string): Promise<{ deleted: true }> {
  const doc = await assertOwnedCollection(actor, id);
  await Collection.deleteOne({ _id: doc._id });
  return { deleted: true };
}
