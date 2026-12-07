import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { connectDB } from "@/lib/db";
import { Notification } from "@/lib/models/activity";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  await connectDB();
  const [items, unread] = await Promise.all([
    Notification.find({ userId: actor.userId }).sort({ createdAt: -1 }).limit(100).lean(),
    Notification.countDocuments({ userId: actor.userId, readAt: null }),
  ]);
  return apiSuccess({
    unread,
    notifications: items.map((n) => ({
      id: String(n._id),
      type: n.type,
      title: n.title,
      body: n.body,
      href: n.href,
      read: n.readAt !== null,
      createdAt: n.createdAt.toISOString(),
    })),
  });
});

export const PATCH = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  await connectDB();
  const result = await Notification.updateMany(
    { userId: actor.userId, readAt: null },
    { $set: { readAt: new Date() } },
  );
  return apiSuccess({ updated: result.modifiedCount });
});
