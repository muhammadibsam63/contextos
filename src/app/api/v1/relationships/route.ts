import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { relationshipCreateSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { createRelationship } from "@/lib/services/graph";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "graph:read");
  assertSameOrigin(req);
  const body = await parseJson(req, relationshipCreateSchema);
  return apiSuccess(await createRelationship(actor, body), { status: 201 });
});
