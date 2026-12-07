import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { requireAdmin } from "@/lib/auth/session";
import { parseJson } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/user";
import { Session } from "@/lib/models/user";
import { notFound } from "@/lib/api/errors";
import { recordActivity } from "@/lib/services/audit";
import { PLANS } from "@/lib/domain";

export const dynamic = "force-dynamic";

const schema = z.object({
  role: z.enum(["user", "admin"]).optional(),
  plan: z.enum(PLANS).optional(),
});

export const PATCH = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const admin = await requireAdmin();
  const { id } = await params;
  const patch = await parseJson(req, schema);
  await connectDB();

  if (id === admin.id && patch.role === "user") {
    // prevent an administrator locking themselves out of the admin area
    return apiSuccess({ updated: false, reason: "You cannot remove your own administrator role." });
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: { ...(patch.role ? { role: patch.role } : {}), ...(patch.plan ? { plan: patch.plan } : {}) } },
    { new: true },
  ).lean();
  if (!user) throw notFound("User");

  if (patch.role === "user") {
    await Session.updateMany({ userId: id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  }

  await recordActivity({
    actorId: admin.id,
    action: "admin.action",
    resourceType: "user",
    resourceId: id,
    metadata: { role: patch.role ?? null, plan: patch.plan ?? null },
  });

  return apiSuccess({ updated: true, user: { id: String(user._id), role: user.role, plan: user.plan } });
});
