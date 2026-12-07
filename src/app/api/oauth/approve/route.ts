import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/actor";
import { requireUser } from "@/lib/auth/session";
import { parseJson } from "@/lib/api/validate";
import {
  createAuthorizationCode,
  getApplicationForConsent,
  recordConsentDecision,
} from "@/lib/services/exchange";
import { SCOPES } from "@/lib/domain";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

const schema = z.object({
  clientId: z.string().min(8),
  redirectUri: z.string().url(),
  scopes: z.array(z.enum(SCOPES)).min(1),
  codeChallenge: z.string().min(20),
  state: z.string().max(200).optional(),
  contextIds: z.array(z.string().regex(/^[a-f0-9]{24}$/)).max(200).default([]),
  decision: z.enum(["approve", "deny"]),
});

export const POST = withApiHandler(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const body = await parseJson(req, schema);
  const app = await getApplicationForConsent(body.clientId);

  const result = await recordConsentDecision(user.id, {
    applicationId: app.id,
    scopes: body.scopes,
    contextIds: body.contextIds,
    decision: body.decision,
  });

  const redirect = new URL(body.redirectUri);
  if (body.state) redirect.searchParams.set("state", body.state);

  if (body.decision === "deny") {
    redirect.searchParams.set("error", "access_denied");
    return apiSuccess({ redirectTo: redirect.toString(), granted: 0, scopes: result.scopes });
  }

  if (body.codeChallenge.length < 43) {
    throw new AppError("VALIDATION_ERROR", "PKCE code_challenge must be at least 43 characters.", 422);
  }

  const code = await createAuthorizationCode({
    clientId: body.clientId,
    redirectUri: body.redirectUri,
    scopes: body.scopes,
    codeChallenge: body.codeChallenge,
    codeChallengeMethod: "S256",
    state: body.state,
    userId: user.id,
  });
  redirect.searchParams.set("code", code);
  return apiSuccess({ redirectTo: redirect.toString(), granted: result.granted, scopes: result.scopes });
});
