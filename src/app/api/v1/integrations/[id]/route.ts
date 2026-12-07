import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { connectDB } from "@/lib/db";
import { Integration } from "@/lib/models/integration";
import { notFound } from "@/lib/api/errors";
import { recordActivity } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

export const DELETE = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  await connectDB();
  const { id } = await params;
  const integration = await Integration.findOneAndDelete({ _id: id, userId: actor.userId });
  if (!integration) throw notFound("Integration");
  await recordActivity({
    actorId: actor.userId,
    action: "integration.disconnect",
    resourceType: "integration",
    resourceId: id,
    metadata: { provider: integration.provider },
  });
  return apiSuccess({ disconnected: true });
});
