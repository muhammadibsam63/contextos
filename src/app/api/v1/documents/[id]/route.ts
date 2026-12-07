import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { deleteDocument, documentToContext } from "@/lib/services/document";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export const DELETE = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  await deleteDocument(actor, id);
  return apiSuccess({ deleted: true });
});

export const POST = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  return apiSuccess(await documentToContext(actor, id), { status: 201 });
});
