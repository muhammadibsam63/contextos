import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { AppError } from "@/lib/api/errors";
import { getCurrentUser } from "@/lib/auth/session";

/** Conventional alias for the session endpoint; 401 JSON when signed out. */
export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Authentication required.", 401);
  return apiSuccess({ user });
});
