import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { parseJson } from "@/lib/api/validate";
import { listVersions, restoreVersion } from "@/lib/services/context";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:read");
  const { id } = await params;
  return apiSuccess({ versions: await listVersions(actor, id) });
});

const restoreSchema = z.object({ version: z.coerce.number().int().min(1) });

export const POST = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:write");
  assertSameOrigin(req);
  const { id } = await params;
  const { version } = await parseJson(req, restoreSchema);
  return apiSuccess(await restoreVersion(actor, id, version));
});
