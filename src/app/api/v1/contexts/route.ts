import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { contextCreateSchema, contextQuerySchema } from "@/lib/api/schemas";
import { parseJson, parseQuery } from "@/lib/api/validate";
import { createContext, listContexts } from "@/lib/services/context";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:read");
  rateLimit({ key: clientKey(req, "contexts.list", actor.userId), limit: 240, windowMs: 60_000 });
  const query = parseQuery(req, contextQuerySchema);
  const result = await listContexts(actor, query);
  return apiSuccess(
    { items: result.items },
    { meta: { page: result.page, pageSize: result.pageSize, total: result.total, hasMore: result.hasMore } },
  );
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:write");
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "contexts.create", actor.userId), limit: 60, windowMs: 60_000 });
  const body = await parseJson(req, contextCreateSchema);
  const created = await createContext(actor, {
    ...body,
    organizationId: body.organizationId ?? null,
  });
  return apiSuccess(created, { status: 201 });
});
