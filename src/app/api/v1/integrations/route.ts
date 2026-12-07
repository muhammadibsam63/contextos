import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { integrationConnectSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import { Integration } from "@/lib/models/integration";
import { encryptSecret } from "@/lib/crypto";
import { recordActivity } from "@/lib/services/audit";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  await connectDB();
  const items = await Integration.find({ userId: actor.userId }).sort({ createdAt: -1 }).lean();
  return apiSuccess({
    integrations: items.map((i) => ({
      id: String(i._id),
      provider: i.provider,
      name: i.name,
      status: i.status,
      lastSyncedAt: i.lastSyncedAt?.toISOString() ?? null,
      lastError: i.lastError,
      createdAt: i.createdAt.toISOString(),
      // credentials are never returned, only whether they exist
      hasCredentials: Boolean(i.encryptedCredentials),
    })),
  });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Integrations are connected from a session.", 403);
  rateLimit({ key: clientKey(req, "integrations.connect", actor.userId), limit: 10, windowMs: 60_000 });
  const body = await parseJson(req, integrationConnectSchema);
  await connectDB();

  const secrets = JSON.stringify({ token: body.token, endpoint: body.endpoint ?? null });
  const updated = await Integration.findOneAndUpdate(
    { userId: actor.userId, provider: body.provider },
    {
      $set: {
        name: body.name,
        encryptedCredentials: encryptSecret(secrets),
        status: "connected",
        lastError: null,
        config: { endpoint: body.endpoint ?? null },
      },
    },
    { upsert: true, new: true },
  ).lean();

  await recordActivity({
    actorId: actor.userId,
    action: "integration.connect",
    resourceType: "integration",
    resourceId: String(updated?._id),
    metadata: { provider: body.provider },
  });

  return apiSuccess({ id: String(updated?._id), provider: body.provider, status: "connected" }, { status: 201 });
});
