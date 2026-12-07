import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { destroyCurrentSession, getCurrentUser } from "@/lib/auth/session";
import { recordActivity } from "@/lib/services/audit";

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const user = await getCurrentUser();
  await destroyCurrentSession();
  if (user) {
    await recordActivity({ actorId: user.id, action: "auth.logout", resourceType: "user", resourceId: user.id });
  }
  return apiSuccess({ signedOut: true });
});
