import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/session";

export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  return apiSuccess({ user });
});
