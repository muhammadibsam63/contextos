import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { querySchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { answerQuestion } from "@/lib/services/intelligence";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:read");
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "query", actor.userId), limit: 40, windowMs: 60_000 });
  const body = await parseJson(req, querySchema);
  const result = await answerQuestion(actor, body);
  return apiSuccess(result);
});
