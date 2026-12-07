import "server-only";
import { connectDB } from "@/lib/db";
import { notFound } from "@/lib/api/errors";
import { APIKey } from "@/lib/models/api-key";
import { generateToken, sha256 } from "@/lib/crypto";
import { recordActivity } from "@/lib/services/audit";
import { AppError } from "@/lib/api/errors";

export async function createApiKey(
  userId: string,
  input: { name: string; scopes: string[]; expiresInDays?: number },
) {
  await connectDB();
  const count = await APIKey.countDocuments({ userId, revokedAt: null });
  if (count >= 20) {
    throw new AppError("QUOTA_EXCEEDED", "You can hold at most 20 active API keys.", 402);
  }
  const secret = generateToken("ctx_live_", 24);
  const prefix = secret.slice(0, 18);
  const doc = await APIKey.create({
    userId,
    name: input.name,
    prefix,
    keyHash: sha256(secret),
    scopes: input.scopes,
    expiresAt: input.expiresInDays ? new Date(Date.now() + input.expiresInDays * 86_400_000) : null,
  });
  await recordActivity({
    actorId: userId,
    action: "apikey.create",
    resourceType: "api_key",
    resourceId: String(doc._id),
    metadata: { scopes: input.scopes },
  });
  // Returned once. Only the hash and prefix are persisted.
  return {
    id: String(doc._id),
    name: doc.name,
    prefix,
    secret,
    scopes: doc.scopes,
    expiresAt: doc.expiresAt ? doc.expiresAt.toISOString() : null,
  };
}

export async function listApiKeys(userId: string) {
  await connectDB();
  const docs = await APIKey.find({ userId }).sort({ createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    prefix: d.prefix,
    scopes: d.scopes,
    createdAt: d.createdAt.toISOString(),
    lastUsedAt: d.lastUsedAt ? d.lastUsedAt.toISOString() : null,
    expiresAt: d.expiresAt ? d.expiresAt.toISOString() : null,
    revokedAt: d.revokedAt ? d.revokedAt.toISOString() : null,
  }));
}

export async function revokeApiKey(userId: string, keyId: string) {
  await connectDB();
  const doc = await APIKey.findOne({ _id: keyId, userId });
  if (!doc) throw notFound("API key");
  doc.revokedAt = new Date();
  await doc.save();
  await recordActivity({
    actorId: userId,
    action: "apikey.revoke",
    resourceType: "api_key",
    resourceId: keyId,
  });
  return { revoked: true };
}
