import "server-only";
import { connectDB } from "@/lib/db";
import { Permission } from "@/lib/models/exchange";
import type { Types } from "mongoose";

export interface GrantInput {
  resourceType: "context" | "document";
  resourceId: string | Types.ObjectId;
  subjectType: "user" | "organization" | "application";
  subjectId: string | Types.ObjectId;
  actions: ("read" | "write")[];
  organizationId?: string | null;
  grantedBy: string;
  expiresAt?: Date | null;
}

/** Explicit, revocable grant. Absence of a grant means deny. */
export async function grantPermission(input: GrantInput) {
  await connectDB();
  return Permission.findOneAndUpdate(
    {
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      subjectType: input.subjectType,
      subjectId: input.subjectId,
    },
    {
      $set: {
        actions: input.actions,
        organizationId: input.organizationId ?? null,
        grantedBy: input.grantedBy,
        expiresAt: input.expiresAt ?? null,
        revokedAt: null,
      },
    },
    { upsert: true, new: true },
  ).lean();
}

export async function revokePermission(permissionId: string, ownerId: string) {
  await connectDB();
  const res = await Permission.findOneAndUpdate(
    { _id: permissionId, grantedBy: ownerId },
    { $set: { revokedAt: new Date() } },
    { new: true },
  ).lean();
  return res;
}

export async function revokeApplicationGrants(applicationId: string, userId: string) {
  await connectDB();
  await Permission.updateMany(
    { subjectType: "application", subjectId: applicationId, grantedBy: userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

/** Context ids an application may read right now (grant + scope + not expired). */
export async function grantedContextIds(applicationId: string, action: "read" | "write" = "read"): Promise<string[]> {
  await connectDB();
  const now = new Date();
  const grants = await Permission.find({
    subjectType: "application",
    subjectId: applicationId,
    resourceType: "context",
    actions: action,
    revokedAt: null,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  })
    .select("resourceId")
    .lean();
  return grants.map((g) => String(g.resourceId));
}

export async function listGrants(ownerId: string) {
  await connectDB();
  return Permission.find({ grantedBy: ownerId, revokedAt: null }).sort({ createdAt: -1 }).lean();
}
