import { NextResponse } from "next/server";
import { withApiHandler } from "@/lib/api/response";
import { exchangeCodeForToken } from "@/lib/services/exchange";
import { AppError } from "@/lib/api/errors";
import { clientKey, rateLimit } from "@/lib/api/rate-limit";

export const dynamic = "force-dynamic";

/** Accepts application/x-www-form-urlencoded (spec) or JSON. */
export const POST = withApiHandler(async (req) => {
  rateLimit({ key: clientKey(req, "oauth.token"), limit: 30, windowMs: 60_000 });
  const contentType = req.headers.get("content-type") ?? "";
  let fields: Record<string, string> = {};

  if (contentType.includes("application/json")) {
    const json = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    fields = Object.fromEntries(Object.entries(json).map(([k, v]) => [k, String(v ?? "")]));
  } else {
    const text = await req.text();
    fields = Object.fromEntries(new URLSearchParams(text).entries());
  }

  if (fields.grant_type !== "authorization_code") {
    throw new AppError("VALIDATION_ERROR", "Only grant_type=authorization_code is supported.", 422);
  }
  for (const required of ["client_id", "client_secret", "code", "code_verifier", "redirect_uri"]) {
    if (!fields[required]) {
      throw new AppError("VALIDATION_ERROR", `Missing required field: ${required}`, 422);
    }
  }

  const token = await exchangeCodeForToken({
    clientId: fields.client_id!,
    clientSecret: fields.client_secret!,
    code: fields.code!,
    codeVerifier: fields.code_verifier!,
    redirectUri: fields.redirect_uri!,
  });

  // OAuth token responses are not wrapped: clients expect the raw shape.
  return NextResponse.json(token, {
    status: 200,
    headers: { "cache-control": "no-store", pragma: "no-cache" },
  });
});
