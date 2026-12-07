import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { connectDB } from "@/lib/db";
import { AccessToken, Application } from "@/lib/models/exchange";
import { sha256, safeEqual } from "@/lib/crypto";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

const schema = z.object({
  token: z.string().min(10).max(200),
  client_id: z.string().min(8),
  client_secret: z.string().min(10),
});

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const contentType = req.headers.get("content-type") ?? "";
  const raw = contentType.includes("application/json")
    ? ((await req.json().catch(() => ({}))) as Record<string, unknown>)
    : Object.fromEntries(new URLSearchParams(await req.text()).entries());

  const parsed = schema.safeParse({
    token: String(raw.token ?? ""),
    client_id: String(raw.client_id ?? ""),
    client_secret: String(raw.client_secret ?? ""),
  });
  if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid revocation request.", 422);

  await connectDB();
  const app = await Application.findOne({ clientId: parsed.data.client_id }).lean();
  if (!app || !safeEqual(app.clientSecretHash, sha256(parsed.data.client_secret))) {
    throw new AppError("UNAUTHENTICATED", "Invalid client credentials.", 401);
  }

  await AccessToken.updateOne(
    { tokenHash: sha256(parsed.data.token), applicationId: app._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  return apiSuccess({ revoked: true });
});
