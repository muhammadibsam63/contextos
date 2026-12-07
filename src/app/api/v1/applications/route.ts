import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { applicationCreateSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { listApplications, registerApplication } from "@/lib/services/exchange";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Applications are managed from a session.", 403);
  return apiSuccess({ applications: await listApplications(actor.userId) });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Applications are managed from a session.", 403);
  rateLimit({ key: clientKey(req, "applications.create", actor.userId), limit: 10, windowMs: 60_000 });
  const body = await parseJson(req, applicationCreateSchema);
  const result = await registerApplication(actor.userId, { ...body, websiteUrl: body.websiteUrl || null });
  return apiSuccess(result, { status: 201 });
});
