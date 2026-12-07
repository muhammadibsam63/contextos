import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";
import { listDocuments, uploadDocument } from "@/lib/services/document";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  return apiSuccess({ documents: await listDocuments(actor) });
});

export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  rateLimit({ key: clientKey(req, "documents.upload", actor.userId), limit: 20, windowMs: 60_000 });

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    throw new AppError("VALIDATION_ERROR", "Upload must be multipart/form-data.", 415);
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new AppError("VALIDATION_ERROR", "A file field is required.", 422);
  }
  const contextId = form.get("contextId");
  const result = await uploadDocument(actor, file, typeof contextId === "string" && contextId ? contextId : null);
  return apiSuccess(result, { status: 201 });
});
