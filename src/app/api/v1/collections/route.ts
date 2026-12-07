import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { parseJson } from "@/lib/api/validate";
import { createCollection, listCollections } from "@/lib/services/collection";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  name: z.string().trim().min(1, "Name your collection").max(120),
  description: z.string().trim().max(1000).optional().default(""),
  contextIds: z.array(z.string().regex(/^[a-f0-9]{24}$/)).max(200).optional().default([]),
});

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  return apiSuccess({ collections: await listCollections(actor) });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "collections.create", actor.userId), limit: 20, windowMs: 60_000 });
  const body = await parseJson(req, createSchema);
  return apiSuccess(await createCollection(actor, body), { status: 201 });
});
