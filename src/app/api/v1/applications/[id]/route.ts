import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { parseJson } from "@/lib/api/validate";
import { disableApplication, rotateClientSecret } from "@/lib/services/exchange";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

const actionSchema = z.object({ action: z.enum(["rotate", "toggle"]) });

export const PATCH = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Applications are managed from a session.", 403);
  const { id } = await params;
  const { action } = await parseJson(req, actionSchema);

  if (action === "rotate") {
    return apiSuccess(await rotateClientSecret(actor.userId, id));
  }
  return apiSuccess(await disableApplication(actor.userId, id));
});
