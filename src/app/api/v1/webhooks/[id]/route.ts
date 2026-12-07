import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { parseJson } from "@/lib/api/validate";
import { deleteWebhook, setWebhookActive } from "@/lib/services/webhook";

export const dynamic = "force-dynamic";

const patchSchema = z.object({ active: z.boolean() });

export const PATCH = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  const body = await parseJson(req, patchSchema);
  return apiSuccess(await setWebhookActive(actor, id, body.active));
});

export const DELETE = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  return apiSuccess(await deleteWebhook(actor, id));
});
