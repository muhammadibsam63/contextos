import { Types } from "mongoose";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor, requireScope } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { exchangeRequestSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import { Context } from "@/lib/models/context";
import { grantedContextIds } from "@/lib/services/permission";
import { recordActivity } from "@/lib/services/audit";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

/**
 * Applications call this with an exchange token. The response contains only
 * records that carry an explicit, unexpired grant from the user for this
 * application — a token with the right scope is not sufficient on its own.
 */
export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  requireScope(actor, "context:read");
  assertSameOrigin(req);
  if (actor.kind !== "application") {
    throw new AppError(
      "FORBIDDEN",
      "This endpoint accepts application access tokens only. Use /api/v1/contexts with a session or API key.",
      403,
    );
  }
  rateLimit({ key: clientKey(req, "exchange.request", actor.applicationId), limit: 120, windowMs: 60_000 });
  const body = await parseJson(req, exchangeRequestSchema);
  await connectDB();

  const granted = await grantedContextIds(actor.applicationId!, "read");
  const filter: Record<string, unknown> = {
    _id: { $in: granted.map((id) => new Types.ObjectId(id)) },
    status: "active",
    visibility: "exchange",
  };
  if (body.contextIds?.length) {
    filter._id = { $in: body.contextIds.filter((id) => granted.includes(id)).map((id) => new Types.ObjectId(id)) };
  }
  if (body.types?.length) filter.type = { $in: body.types };
  if (body.tags?.length) filter.tags = { $in: body.tags };

  const records = await Context.find(filter).sort({ updatedAt: -1 }).limit(body.limit).lean();

  await recordActivity({
    actorType: "application",
    actorId: actor.userId,
    actorLabel: actor.label,
    action: "exchange.request",
    resourceType: "application",
    resourceId: actor.applicationId ?? null,
    metadata: { returned: records.length, requested: body.contextIds?.length ?? null },
  });

  return apiSuccess(
    {
      records: records.map((r) => ({
        id: String(r._id),
        title: r.title,
        description: r.description,
        content: r.content,
        type: r.type,
        tags: r.tags,
        metadata: r.metadata,
        version: r.version,
        updatedAt: r.updatedAt.toISOString(),
      })),
      scope: actor.scopes,
      notice:
        "Only records you explicitly granted to this application are included. Grants are revocable at any time by the user.",
    },
    { meta: { total: records.length } },
  );
});
