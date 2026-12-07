import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { contextUpdateSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { deleteContext, getContext, updateContext } from "@/lib/services/context";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:read");
  const { id } = await params;
  return apiSuccess(await getContext(actor, id));
});

export const PATCH = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:write");
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "contexts.update", actor.userId), limit: 120, windowMs: 60_000 });
  const { id } = await params;
  const body = await parseJson(req, contextUpdateSchema);
  return apiSuccess(await updateContext(actor, id, body));
});

export const DELETE = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:write");
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "contexts.delete", actor.userId), limit: 60, windowMs: 60_000 });
  const { id } = await params;
  await deleteContext(actor, id);
  return apiSuccess({ deleted: true, id });
});
