import "server-only";
import { connectDB } from "@/lib/db";
import { AppError, conflict } from "@/lib/api/errors";
import { User } from "@/lib/models/user";
import { Session } from "@/lib/models/user";
import { hashPassword, verifyPassword, sha256 } from "@/lib/crypto";
import { recordActivity } from "@/lib/services/audit";
import { rateLimit } from "@/lib/api/rate-limit";
import { Context, ContextRelationship, ContextVersion } from "@/lib/models/context";
import { Document } from "@/lib/models/document";
import { APIKey } from "@/lib/models/api-key";
import { AccessToken, Application, Consent, Permission } from "@/lib/models/exchange";
import { Integration } from "@/lib/models/integration";
import { ActivityLog, Notification } from "@/lib/models/activity";
import { AIConversation, UsageRecord } from "@/lib/models/ai";
import { Membership } from "@/lib/models/organization";
import { Subscription } from "@/lib/models/billing";
import { deleteObject } from "@/lib/services/storage";

export async function registerUser(input: { name: string; email: string; password: string }) {
  await connectDB();
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw conflict("An account with this email already exists.");
  }
  const passwordHash = await hashPassword(input.password);
  // The very first account becomes the platform administrator; later accounts are members.
  const userCount = await User.countDocuments({});
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: userCount === 0 ? "admin" : "user",
  });
  await recordActivity({
    actorId: String(user._id),
    action: "auth.register",
    resourceType: "user",
    resourceId: String(user._id),
  });
  return { id: String(user._id), email: user.email, name: user.name, role: user.role };
}

export async function authenticateUser(input: { email: string; password: string; ip?: string | null }) {
  await connectDB();
  const key = `login:${input.ip ?? "local"}:${sha256(input.email).slice(0, 12)}`;
  rateLimit({ key, limit: 8, windowMs: 10 * 60 * 1000 });

  const user = await User.findOne({ email: input.email, deletedAt: null });
  // Constant-ish work whether or not the account exists.
  const storedHash = user?.passwordHash ?? "scrypt$0$0";
  const ok = await verifyPassword(input.password, storedHash);
  if (!user || !ok) {
    await recordActivity({
      actorId: user ? String(user._id) : null,
      actorLabel: input.email,
      action: "auth.login",
      resourceType: "user",
      status: "failure",
      metadata: { reason: "invalid_credentials" },
    });
    throw new AppError("UNAUTHENTICATED", "Email or password is incorrect.", 401);
  }
  user.lastLoginAt = new Date();
  await user.save();
  await recordActivity({
    actorId: String(user._id),
    action: "auth.login",
    resourceType: "user",
    resourceId: String(user._id),
  });
  return { id: String(user._id), email: user.email, name: user.name, role: user.role };
}

export async function updateProfile(userId: string, patch: { name?: string; markOnboarded?: boolean }) {
  await connectDB();
  const update: Record<string, unknown> = {};
  if (patch.name) update.name = patch.name;
  if (patch.markOnboarded) update.onboardedAt = new Date();
  const user = await User.findByIdAndUpdate(userId, { $set: update }, { new: true }).lean();
  if (!user) throw new AppError("NOT_FOUND", "User not found.", 404);
  return { id: String(user._id), name: user.name, email: user.email, plan: user.plan };
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  await connectDB();
  const user = await User.findById(userId);
  if (!user) throw new AppError("NOT_FOUND", "User not found.", 404);
  const ok = await verifyPassword(currentPassword, user.passwordHash);
  if (!ok) throw new AppError("UNAUTHENTICATED", "Current password is incorrect.", 401);
  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  // Invalidate every other session.
  await Session.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  return { updated: true };
}

export async function listSessions(userId: string, currentSessionId?: string) {
  await connectDB();
  const sessions = await Session.find({ userId, revokedAt: null, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .lean();
  return sessions.map((s) => ({
    id: String(s._id),
    current: currentSessionId ? String(s._id) === currentSessionId : false,
    userAgent: s.userAgent,
    ip: s.ip,
    createdAt: s.createdAt.toISOString(),
    expiresAt: s.expiresAt.toISOString(),
  }));
}

export async function revokeOtherSessions(userId: string, keepSessionId?: string) {
  await connectDB();
  const res = await Session.updateMany(
    { userId, revokedAt: null, ...(keepSessionId ? { _id: { $ne: keepSessionId } } : {}) },
    { $set: { revokedAt: new Date() } },
  );
  return { revoked: res.modifiedCount };
}

/** Full account deletion: removes owned data, memberships and credentials. */
export async function deleteAccount(userId: string) {
  await connectDB();
  const ownedContexts = await Context.find({ ownerId: userId }).select("_id").lean();
  const ids = ownedContexts.map((c) => c._id);
  const docs = await Document.find({ ownerId: userId }).select("storageKey").lean();

  await Promise.all(docs.map((d) => deleteObject(d.storageKey).catch(() => undefined)));

  await Promise.all([
    Context.deleteMany({ ownerId: userId }),
    ContextVersion.deleteMany({ ownerId: userId }),
    ContextRelationship.deleteMany({ $or: [{ ownerId: userId }, { fromId: { $in: ids } }, { toId: { $in: ids } }] }),
    Document.deleteMany({ ownerId: userId }),
    APIKey.deleteMany({ userId }),
    AccessToken.deleteMany({ userId }),
    Application.deleteMany({ ownerId: userId }),
    Consent.deleteMany({ userId }),
    Permission.deleteMany({ $or: [{ grantedBy: userId }, { subjectId: userId, subjectType: "user" }] }),
    Integration.deleteMany({ userId }),
    AIConversation.deleteMany({ userId }),
    UsageRecord.deleteMany({ subjectType: "user", subjectId: userId }),
    Notification.deleteMany({ userId }),
    Membership.deleteMany({ userId }),
    Subscription.deleteMany({ subjectType: "user", subjectId: userId }),
    Session.deleteMany({ userId }),
  ]);

  // Keep an audit record without personal data, with a hashed actor reference.
  await ActivityLog.create({
    actorType: "user",
    actorId: null,
    actorLabel: `deleted:${sha256(userId).slice(0, 12)}`,
    action: "user.delete",
    resourceType: "user",
    status: "success",
    metadata: { contextsRemoved: ids.length },
  });

  await User.deleteOne({ _id: userId });
  return { deleted: true };
}

export async function exportAccount(userId: string) {
  await connectDB();
  const [user, contexts, relationships, documents, applications, activity] = await Promise.all([
    User.findById(userId).select("-passwordHash").lean(),
    Context.find({ ownerId: userId }).lean(),
    ContextRelationship.find({ ownerId: userId }).lean(),
    Document.find({ ownerId: userId }).select("-extractedText").lean(),
    Application.find({ ownerId: userId }).select("-clientSecretHash").lean(),
    ActivityLog.find({ actorId: userId }).limit(500).lean(),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    user,
    contexts: contexts.map((c) => ({ ...c, embedding: undefined })),
    relationships,
    documents,
    applications,
    activity,
  };
}

export async function listNotifications(userId: string) {
  await connectDB();
  const items = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(10).lean();
  return items.map((n) => ({
    id: String(n._id),
    type: n.type,
    title: n.title,
    body: n.body,
    href: n.href,
    read: Boolean(n.readAt),
    createdAt: n.createdAt.toISOString(),
  }));
}
