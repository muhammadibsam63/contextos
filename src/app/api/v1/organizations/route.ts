import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { organizationCreateSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { createOrganization, listMemberships } from "@/lib/services/organization";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  return apiSuccess({ organizations: await listMemberships(actor.userId) });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Organizations are created from a session.", 403);
  rateLimit({ key: clientKey(req, "organizations.create", actor.userId), limit: 5, windowMs: 60_000 });
  const body = await parseJson(req, organizationCreateSchema);
  return apiSuccess(await createOrganization(actor.userId, body.name), { status: 201 });
});
