import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { revokeApiKey } from "@/lib/services/api-keys";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const DELETE = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions revoke API keys.", 403);
  const { id } = await params;
  return apiSuccess(await revokeApiKey(actor.userId, id));
});
