import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { parseJson } from "@/lib/api/validate";
import { suggestRelationships } from "@/lib/services/intelligence";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "graph:read");
  assertSameOrigin(req);
  const { contextId } = await parseJson(req, z.object({ contextId: z.string().regex(/^[a-f0-9]{24}$/) }));
  return apiSuccess({ suggestions: await suggestRelationships(actor, contextId) });
});
