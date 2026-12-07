import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { requireActor, requireScope } from "@/lib/api/actor";
import { getGraph } from "@/lib/services/graph";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "graph:read");
  const includeSuggestions = new URL(req.url).searchParams.get("includeSuggestions") === "true";
  return apiSuccess(await getGraph(actor, { includeSuggestions }));
});
