import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { requireUser } from "@/lib/auth/session";
import { parseJson } from "@/lib/api/validate";
import { revokeConsent } from "@/lib/services/exchange";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const DELETE = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const body = await parseJson(req, z.object({ applicationId: z.string().regex(/^[a-f0-9]{24}$/) }));
  if (user.role !== "admin" && !user.id) throw new AppError("FORBIDDEN", "Not permitted.", 403);
  return apiSuccess(await revokeConsent(user.id, body.applicationId));
});
