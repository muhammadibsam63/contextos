import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { AppError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import { Notification } from "@/lib/models/activity";

export const dynamic = "force-dynamic";

const bodySchema = z.object({ read: z.boolean().default(true) });

export const PATCH = withApiHandler(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  const { id } = await params;
  const body = await parseJson(req, bodySchema);
  await connectDB();

  const updated = await Notification.findOneAndUpdate(
    { _id: id, userId: actor.userId },
    { $set: { readAt: body.read ? new Date() : null } },
    { new: true },
  ).lean();
  if (!updated) throw new AppError("NOT_FOUND", "Notification not found.", 404);
  return apiSuccess({ id: String(updated._id), read: updated.readAt !== null });
});
