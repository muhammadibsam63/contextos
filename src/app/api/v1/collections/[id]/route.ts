import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { parseJson } from "@/lib/api/validate";
import { deleteCollection, updateCollection } from "@/lib/services/collection";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  contextIds: z.array(z.string().regex(/^[a-f0-9]{24}$/)).max(200).optional(),
});

export const PATCH = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  const body = await parseJson(req, updateSchema);
  return apiSuccess(await updateCollection(actor, id, body));
});

export const DELETE = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  return apiSuccess(await deleteCollection(actor, id));
});
