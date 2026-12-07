import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { requireUser } from "@/lib/auth/session";
import { parseJson } from "@/lib/api/validate";
import { createCheckoutSession } from "@/lib/services/billing";
import { PLANS } from "@/lib/domain";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const body = await parseJson(req, z.object({ plan: z.enum(PLANS) }));
  return apiSuccess(await createCheckoutSession(user.id, body.plan));
});
