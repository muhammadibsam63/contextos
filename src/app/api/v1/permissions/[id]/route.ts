import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { requireUser } from "@/lib/auth/session";
import { revokePermission } from "@/lib/services/permission";
import { notFound } from "@/lib/api/errors";
import { recordActivity } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

export const DELETE = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await params;
  const result = await revokePermission(id, user.id);
  if (!result) throw notFound("Grant");
  await recordActivity({
    actorId: user.id,
    action: "consent.revoke",
    resourceType: "permission",
    resourceId: id,
  });
  return apiSuccess({ revoked: true });
});
