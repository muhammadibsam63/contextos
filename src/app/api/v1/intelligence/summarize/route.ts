import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { parseJson } from "@/lib/api/validate";
import { summarizeContext } from "@/lib/services/intelligence";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:read");
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "ai.summarize", actor.userId), limit: 20, windowMs: 60_000 });
  const { contextId } = await parseJson(req, z.object({ contextId: z.string().regex(/^[a-f0-9]{24}$/) }));
  return apiSuccess(await summarizeContext(actor, contextId));
});
