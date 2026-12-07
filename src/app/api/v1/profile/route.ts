import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { getCurrentUser, requireUser, destroyCurrentSession } from "@/lib/auth/session";
import { parseJson } from "@/lib/api/validate";
import { passwordChangeSchema, profileUpdateSchema } from "@/lib/api/schemas";
import {
  changePassword,
  deleteAccount,
  exportAccount,
  listSessions,
  revokeOtherSessions,
  updateProfile,
} from "@/lib/services/user";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Authentication required.", 401);
  const sessions = await listSessions(user.id);
  return apiSuccess({ user, sessions });
});

export const PATCH = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const body = await parseJson(req, profileUpdateSchema);
  return apiSuccess(await updateProfile(user.id, body));
});

const actionSchema = z.object({
  action: z.enum(["change-password", "revoke-sessions", "export", "delete-account"]),
});

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const url = new URL(req.url);
  const action = url.searchParams.get("action");

  if (action === "change-password") {
    const body = await parseJson(req, passwordChangeSchema);
    await changePassword(user.id, body.currentPassword, body.newPassword);
    return apiSuccess({ updated: true });
  }
  if (action === "revoke-sessions") {
    await parseJson(req, actionSchema);
    return apiSuccess(await revokeOtherSessions(user.id));
  }
  if (action === "export") {
    return apiSuccess(await exportAccount(user.id));
  }
  if (action === "delete-account") {
    const body = await parseJson(req, z.object({ confirmation: z.literal("DELETE") }));
    void body;
    await deleteAccount(user.id);
    await destroyCurrentSession();
    return apiSuccess({ deleted: true });
  }
  throw new AppError("VALIDATION_ERROR", "Unknown action.", 422);
});
