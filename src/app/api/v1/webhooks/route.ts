import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { parseJson } from "@/lib/api/validate";
import { createWebhook, listWebhooks } from "@/lib/services/webhook";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  applicationId: z.string().regex(/^[a-f0-9]{24}$/, "Choose an application"),
  url: z.string().trim().url("Enter a valid URL").max(2000),
  events: z.array(z.string().max(60)).min(1, "Select at least one event").max(20),
});

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  return apiSuccess({ webhooks: await listWebhooks(actor) });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "webhooks.create", actor.userId), limit: 20, windowMs: 60_000 });
  const body = await parseJson(req, createSchema);
  return apiSuccess(await createWebhook(actor, body), { status: 201 });
});
