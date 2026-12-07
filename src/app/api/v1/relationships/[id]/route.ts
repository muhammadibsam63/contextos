import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { parseJson } from "@/lib/api/validate";
import { decideSuggestion } from "@/lib/services/graph";

export const dynamic = "force-dynamic";

const decisionSchema = z.object({ decision: z.enum(["accept", "reject"]) });

export const PATCH = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  const { decision } = await parseJson(req, decisionSchema);
  return apiSuccess(await decideSuggestion(actor, id, decision));
});
