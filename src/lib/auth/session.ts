import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import type { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { User, Session, type UserDoc } from "@/lib/models/user";
import { generateToken, sha256 } from "@/lib/crypto";
import { logger } from "@/lib/logger";
import { AppError } from "@/lib/api/errors";

export const SESSION_COOKIE = "ctx_session";
const SESSION_TTL_DAYS = 14;

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  plan: UserDoc["plan"];
  workspaceName: string | null;
  onboardingStep: number;
  defaultVisibility: "private" | "organization";
  onboardedAt: Date | null;
}

function toSessionUser(
  doc: Pick<
    UserDoc,
    "_id" | "email" | "name" | "role" | "plan" | "workspaceName" | "onboardingStep" | "defaultVisibility" | "onboardedAt"
  >,
): SessionUser {
  return {
    id: String(doc._id),
    email: doc.email,
    name: doc.name,
    role: doc.role,
    plan: doc.plan,
    workspaceName: doc.workspaceName ?? null,
    onboardingStep: doc.onboardingStep ?? 0,
    defaultVisibility: doc.defaultVisibility ?? "private",
    onboardedAt: doc.onboardedAt ?? null,
  };
}

export async function createSession(userId: Types.ObjectId | string, meta?: { userAgent?: string | null; ip?: string | null }) {
  await connectDB();
  const token = generateToken("sess_", 32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await Session.create({
    userId,
    tokenHash: sha256(token),
    expiresAt,
    userAgent: meta?.userAgent ?? null,
    ip: meta?.ip ?? null,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return { token, expiresAt };
}

/** Resolve the current user from the session cookie. Memoised per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    await connectDB();
    const session = await Session.findOne({ tokenHash: sha256(token), revokedAt: null }).lean();
    if (!session || session.expiresAt.getTime() < Date.now()) return null;
    const user = await User.findOne({ _id: session.userId, deletedAt: null }).lean();
    if (!user) return null;
    return toSessionUser(user);
  } catch (err) {
    logger.error("auth.session_lookup_failed", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return null;
  }
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "You must be signed in to do that.", 401);
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new AppError("FORBIDDEN", "Administrator access is required.", 403);
  return user;
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await Session.updateOne({ tokenHash: sha256(token) }, { $set: { revokedAt: new Date() } });
  }
  store.delete(SESSION_COOKIE);
}

export async function requestContext(): Promise<{ ip: string | null; userAgent: string | null }> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return {
    ip: forwarded ? (forwarded.split(",")[0]?.trim() ?? null) : null,
    userAgent: h.get("user-agent"),
  };
}
