import { NextResponse } from "next/server";
import { z } from "zod";
import { withApiHandler } from "@/lib/api/response";
import { connectDB } from "@/lib/db";
import { Application } from "@/lib/models/exchange";
import { SCOPES } from "@/lib/domain";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

const schema = z.object({
  response_type: z.literal("code"),
  client_id: z.string().min(8).max(120),
  redirect_uri: z.string().url().max(500),
  scope: z.string().max(400),
  state: z.string().max(200).optional(),
  code_challenge: z.string().min(20).max(200),
  code_challenge_method: z.literal("S256"),
});

/**
 * Validates the request against the registered client, then hands control to
 * the in-app consent screen. No code is issued here.
 */
export const GET = withApiHandler(async (req) => {
  const params = Object.fromEntries(new URL(req.url).searchParams.entries());
  const parsed = schema.safeParse({
    ...params,
    scope: params.scope?.includes("%20") ? decodeURIComponent(params.scope) : params.scope,
    // support space-separated scopes in either encoding
    ...(params.scope && !params.scope.includes(" ") && !params.scope.includes("%20")
      ? { scope: params.scope }
      : {}),
  });
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid authorization request.", 422, {
      fields: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }
  await connectDB();
  const app = await Application.findOne({ clientId: parsed.data.client_id, status: "active" }).lean();
  if (!app) throw new AppError("NOT_FOUND", "Unknown or disabled application.", 404);
  if (!app.redirectUris.includes(parsed.data.redirect_uri)) {
    throw new AppError("VALIDATION_ERROR", "redirect_uri is not registered for this application.", 422);
  }

  const scopes = parsed.data.scope.split(/[\s+]+/).filter(Boolean);
  const invalid = scopes.filter((s) => !(SCOPES as readonly string[]).includes(s) || !app.scopes.includes(s as never));
  if (invalid.length > 0) {
    throw new AppError("FORBIDDEN", `Unsupported scopes requested: ${invalid.join(", ")}`, 403);
  }

  const target = new URL("/app/exchange/authorize", req.url);
  target.searchParams.set("client_id", parsed.data.client_id);
  target.searchParams.set("redirect_uri", parsed.data.redirect_uri);
  target.searchParams.set("scope", scopes.join(" "));
  target.searchParams.set("code_challenge", parsed.data.code_challenge);
  target.searchParams.set("code_challenge_method", "S256");
  if (parsed.data.state) target.searchParams.set("state", parsed.data.state);

  return NextResponse.redirect(target);
});
