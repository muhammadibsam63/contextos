import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { requireActor, requireScope } from "@/lib/api/actor";
import { parseQuery } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import { ActivityLog } from "@/lib/models/activity";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  action: z.string().max(60).optional(),
  status: z.enum(["success", "denied", "failure"]).optional(),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(25),
});

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "activity:read");
  const query = parseQuery(req, querySchema);
  await connectDB();

  const filter: Record<string, unknown> = { actorId: actor.userId };
  if (query.action) filter.action = query.action;
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  return apiSuccess(
    {
      items: items.map((i) => ({
        id: String(i._id),
        action: i.action,
        status: i.status,
        actorType: i.actorType,
        actorLabel: i.actorLabel,
        resourceType: i.resourceType,
        resourceId: i.resourceId,
        metadata: i.metadata,
        requestId: i.requestId,
        createdAt: i.createdAt.toISOString(),
      })),
    },
    { meta: { page: query.page, pageSize: query.pageSize, total, hasMore: query.page * query.pageSize < total } },
  );
});
