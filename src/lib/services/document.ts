import "server-only";
import { createHash } from "node:crypto";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { AppError, forbidden, notFound } from "@/lib/api/errors";
import { Document } from "@/lib/models/document";
import { Context } from "@/lib/models/context";
import type { Actor } from "@/lib/api/actor";
import { ALLOWED_MIME, assertUploadAllowed, deleteObject, getObject, putObject } from "@/lib/services/storage";
import { recordActivity } from "@/lib/services/audit";
import { createContext, searchTokensFor } from "@/lib/services/context";
import { buildEmbedding } from "@/lib/ai/embeddings";
import { logger } from "@/lib/logger";

function extractText(buffer: Buffer, mime: string): { text: string; error: string | null } {
  if (ALLOWED_MIME[mime] === "text") {
    let text = buffer.toString("utf8");
    if (mime === "application/json") {
      try {
        text = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        return { text: "", error: "File is labelled JSON but is not valid JSON." };
      }
    }
    return { text, error: null };
  }
  return {
    text: "",
    error:
      "Binary text extraction for this format is not enabled in this deployment. Convert to Markdown or TXT, or enable an extraction worker.",
  };
}

export async function uploadDocument(actor: Actor, file: File, contextId?: string | null) {
  if (actor.kind === "application") throw forbidden("Applications cannot upload documents.");
  assertUploadAllowed({ size: file.size, type: file.type, name: file.name });
  await connectDB();

  const buffer = Buffer.from(await file.arrayBuffer());
  const checksum = createHash("sha256").update(buffer).digest("hex");
  const key = `${actor.userId}-${Date.now()}-${checksum.slice(0, 12)}`;
  const stored = await putObject(key, buffer);
  const { text, error } = extractText(buffer, file.type);

  let linked: string | null = null;
  if (contextId) {
    const ctx = await Context.findById(contextId).lean();
    if (!ctx) throw notFound("Context");
    if (String(ctx.ownerId) !== actor.userId) throw forbidden();
    linked = contextId;
  }

  const doc = await Document.create({
    ownerId: actor.userId,
    contextId: linked ? new Types.ObjectId(linked) : null,
    filename: file.name,
    mimeType: file.type,
    size: file.size,
    checksum,
    storageDriver: stored.driver,
    storageKey: stored.key,
    status: error ? "failed" : "processed",
    extractedText: text,
    error,
  });

  await recordActivity({
    actorId: actor.userId,
    action: "document.upload",
    resourceType: "document",
    resourceId: String(doc._id),
    metadata: { mime: file.type, size: file.size, status: doc.status },
  });

  return {
    id: String(doc._id),
    filename: doc.filename,
    mimeType: doc.mimeType,
    size: doc.size,
    status: doc.status,
    error: doc.error,
    characters: text.length,
  };
}

export async function listDocuments(actor: Actor) {
  await connectDB();
  const docs = await Document.find({ ownerId: actor.userId }).sort({ createdAt: -1 }).limit(100).lean();
  return docs.map((d) => ({
    id: String(d._id),
    filename: d.filename,
    mimeType: d.mimeType,
    size: d.size,
    status: d.status,
    error: d.error,
    contextId: d.contextId ? String(d.contextId) : null,
    createdAt: d.createdAt.toISOString(),
    characters: d.extractedText.length,
  }));
}

/** Turns a processed document into a first-class context record (with embedding). */
export async function documentToContext(actor: Actor, documentId: string) {
  await connectDB();
  if (!Types.ObjectId.isValid(documentId)) throw notFound("Document");
  const doc = await Document.findById(documentId).lean();
  if (!doc) throw notFound("Document");
  if (String(doc.ownerId) !== actor.userId) throw forbidden();
  if (doc.status !== "processed" || !doc.extractedText) {
    throw new AppError("VALIDATION_ERROR", doc.error ?? "This document has no extracted text.", 422);
  }

  const view = await createContext(actor, {
    title: doc.filename.replace(/\.[^.]+$/, "").slice(0, 200),
    description: `Imported from ${doc.filename} (${Math.round(doc.size / 1024)} KB).`,
    content: doc.extractedText.slice(0, 190_000),
    type: "research",
    tags: ["document-import"],
    visibility: "private",
  });

  await Context.updateOne(
    { _id: new Types.ObjectId(view.id) },
    { $set: { searchTokens: searchTokensFor({ title: view.title, content: view.content }) } },
  );
  // Ensure the new record is embedded even if the embedding provider was down at create time.
  try {
    const embedding = await buildEmbedding(`${view.title}\n${view.content}`);
    await Context.updateOne(
      { _id: new Types.ObjectId(view.id) },
      { $set: { embedding: embedding.vector, embeddingModel: embedding.model } },
    );
  } catch (err) {
    logger.warn("document.embedding_skipped", { message: err instanceof Error ? err.message : "unknown" });
  }

  await Document.updateOne({ _id: documentId }, { $set: { contextId: new Types.ObjectId(view.id) } });
  return view;
}

export async function deleteDocument(actor: Actor, documentId: string) {
  await connectDB();
  const doc = await Document.findById(documentId).lean();
  if (!doc) throw notFound("Document");
  if (String(doc.ownerId) !== actor.userId) throw forbidden();
  await deleteObject(doc.storageKey);
  await Document.deleteOne({ _id: doc._id });
  await recordActivity({
    actorId: actor.userId,
    action: "document.delete",
    resourceType: "document",
    resourceId: documentId,
  });
}

export async function documentDownload(actor: Actor, documentId: string) {
  await connectDB();
  const doc = await Document.findById(documentId).lean();
  if (!doc) throw notFound("Document");
  if (String(doc.ownerId) !== actor.userId) throw forbidden();
  const buffer = await getObject(doc.storageKey);
  return { buffer, filename: doc.filename, mimeType: doc.mimeType };
}

export async function storageUsage(actor: Actor): Promise<{ bytes: number; documents: number }> {
  await connectDB();
  const rows = await Document.aggregate<{ total: number; count: number }>([
    { $match: { ownerId: new Types.ObjectId(actor.userId) } },
    { $group: { _id: null, total: { $sum: "$size" }, count: { $sum: 1 } } },
  ]);
  return { bytes: rows[0]?.total ?? 0, documents: rows[0]?.count ?? 0 };
}
