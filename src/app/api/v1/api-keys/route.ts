import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { apiKeyCreateSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { createApiKey, listApiKeys } from "@/lib/services/api-keys";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions manage API keys.", 403);
  return apiSuccess({ keys: await listApiKeys(actor.userId) });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions create API keys.", 403);
  rateLimit({ key: clientKey(req, "apikeys.create", actor.userId), limit: 10, windowMs: 60_000 });
  const body = await parseJson(req, apiKeyCreateSchema);
  const key = await createApiKey(actor.userId, body);
  return apiSuccess(key, { status: 201 });
});
