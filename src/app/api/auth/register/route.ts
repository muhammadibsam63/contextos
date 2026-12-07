import { registerSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { registerUser } from "@/lib/services/user";
import { createSession, requestContext } from "@/lib/auth/session";

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "register"), limit: 5, windowMs: 10 * 60 * 1000 });
  const body = await parseJson(req, registerSchema);
  const user = await registerUser(body);
  const meta = await requestContext();
  await createSession(user.id, meta);
  return apiSuccess({ user }, { status: 201 });
});
