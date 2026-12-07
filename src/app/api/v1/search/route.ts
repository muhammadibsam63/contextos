import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { requireActor, requireScope } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { searchSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { retrieve } from "@/lib/services/retrieval";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "search:read");
  rateLimit({ key: clientKey(req, "search", actor.userId), limit: 120, windowMs: 60_000 });
  const body = await parseJson(req, searchSchema);
  const result = await retrieve(actor, body.query, {
    limit: body.limit,
    mode: body.mode,
    types: body.types,
    expandGraph: true,
  });
  return apiSuccess(result);
});
