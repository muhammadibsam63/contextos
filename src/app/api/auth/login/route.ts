import { loginSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { authenticateUser } from "@/lib/services/user";
import { createSession, requestContext } from "@/lib/auth/session";

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "login-ip"), limit: 20, windowMs: 10 * 60 * 1000 });
  const body = await parseJson(req, loginSchema);
  const meta = await requestContext();
  const user = await authenticateUser({ ...body, ip: meta.ip });
  await createSession(user.id, meta);
  return apiSuccess({ user });
});
