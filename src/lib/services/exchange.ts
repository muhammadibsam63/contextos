import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { AppError, forbidden, notFound } from "@/lib/api/errors";
import { AccessToken, Application, AuthorizationCode, Consent, type ApplicationDoc } from "@/lib/models/exchange";
import { generateToken, sha256, verifyPkce, safeEqual } from "@/lib/crypto";
import { SCOPES, type Scope } from "@/lib/domain";
import { recordActivity } from "@/lib/services/audit";
import { grantPermission, revokeApplicationGrants } from "@/lib/services/permission";
import { Permission } from "@/lib/models/exchange";
import { User } from "@/lib/models/user";
import { logger } from "@/lib/logger";

const CODE_TTL_MS = 10 * 60 * 1000;
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour, re-authorise afterwards

export interface ApplicationView {
  id: string;
  name: string;
  description: string;
  websiteUrl: string | null;
  clientId: string;
  redirectUris: string[];
  scopes: string[];
  status: "active" | "disabled";
  createdAt: string;
  ownerId: string;
}

export function toApplicationView(doc: ApplicationDoc): ApplicationView {
  return {
    id: String(doc._id),
    name: doc.name,
    description: doc.description,
    websiteUrl: doc.websiteUrl,
    clientId: doc.clientId,
    redirectUris: doc.redirectUris,
    scopes: doc.scopes,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    ownerId: String(doc.ownerId),
  };
}

export async function registerApplication(
  userId: string,
  input: { name: string; description?: string; websiteUrl?: string | null; redirectUris: string[]; scopes: Scope[] },
) {
  await connectDB();
  const clientId = generateToken("ctx_client_", 12);
  const clientSecret = generateToken("ctx_secret_", 32);
  const doc = await Application.create({
    name: input.name,
    description: input.description ?? "",
    websiteUrl: input.websiteUrl || null,
    ownerId: userId,
    clientId,
    clientSecretHash: sha256(clientSecret),
    redirectUris: input.redirectUris,
    scopes: input.scopes,
  });
  await recordActivity({
    actorId: userId,
    action: "application.register",
    resourceType: "application",
    resourceId: String(doc._id),
    metadata: { scopes: input.scopes },
  });
  // The plaintext secret is returned exactly once and never stored.
  return { application: toApplicationView(doc.toObject() as unknown as ApplicationDoc), clientSecret };
}

export async function listApplications(userId: string) {
  await connectDB();
  const docs = await Application.find({ ownerId: userId }).sort({ createdAt: -1 }).lean();
  return docs.map((d) => toApplicationView(d as unknown as ApplicationDoc));
}

export async function rotateClientSecret(userId: string, applicationId: string) {
  await connectDB();
  const app = await Application.findOne({ _id: applicationId, ownerId: userId });
  if (!app) throw notFound("Application");
  const clientSecret = generateToken("ctx_secret_", 32);
  app.clientSecretHash = sha256(clientSecret);
  await app.save();
  // Rotating the secret invalidates existing tokens for that application.
  await AccessToken.updateMany({ applicationId: app._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  return { clientSecret };
}

export async function disableApplication(userId: string, applicationId: string) {
  await connectDB();
  const app = await Application.findOne({ _id: applicationId, ownerId: userId });
  if (!app) throw notFound("Application");
  app.status = app.status === "active" ? "disabled" : "active";
  await app.save();
  if (app.status === "disabled") {
    await AccessToken.updateMany({ applicationId: app._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  }
  return { status: app.status };
}

export interface AuthorizeInput {
  clientId: string;
  redirectUri: string;
  scopes: string[];
  codeChallenge: string;
  codeChallengeMethod: string;
  state?: string;
  userId: string;
}

/** Called only after the resource owner has explicitly approved the request. */
export async function createAuthorizationCode(input: AuthorizeInput) {
  await connectDB();
  const app = await Application.findOne({ clientId: input.clientId, status: "active" }).lean();
  if (!app) throw new AppError("NOT_FOUND", "Unknown or disabled application.", 404);
  if (!app.redirectUris.includes(input.redirectUri)) {
    throw new AppError("VALIDATION_ERROR", "redirect_uri is not registered for this application.", 422);
  }
  if (input.codeChallengeMethod !== "S256") {
    throw new AppError("VALIDATION_ERROR", "Only PKCE S256 is supported.", 422);
  }
  const requested = input.scopes.filter((s): s is Scope => (SCOPES as readonly string[]).includes(s));
  const unregistered = requested.filter((s) => !app.scopes.includes(s));
  if (unregistered.length > 0) {
    throw new AppError("FORBIDDEN", `The application is not registered for: ${unregistered.join(", ")}`, 403);
  }
  if (requested.length === 0) throw new AppError("VALIDATION_ERROR", "At least one scope is required.", 422);

  const code = generateToken("ctx_code_", 32);
  await AuthorizationCode.create({
    codeHash: sha256(code),
    applicationId: app._id,
    userId: input.userId,
    scopes: requested,
    redirectUri: input.redirectUri,
    codeChallenge: input.codeChallenge,
    codeChallengeMethod: "S256",
    expiresAt: new Date(Date.now() + CODE_TTL_MS),
  });
  return code;
}

export interface TokenResponse {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  scope: string;
}

/** Authorization-code exchange with client authentication + PKCE verification. */
export async function exchangeCodeForToken(params: {
  clientId: string;
  clientSecret: string;
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<TokenResponse> {
  await connectDB();
  const app = await Application.findOne({ clientId: params.clientId, status: "active" }).lean();
  if (!app) throw new AppError("UNAUTHENTICATED", "Invalid client credentials.", 401);
  if (!safeEqual(app.clientSecretHash, sha256(params.clientSecret))) {
    logger.warn("exchange.client_auth_failed", { clientId: params.clientId });
    throw new AppError("UNAUTHENTICATED", "Invalid client credentials.", 401);
  }

  const record = await AuthorizationCode.findOne({ codeHash: sha256(params.code) });
  if (!record) throw new AppError("UNAUTHENTICATED", "Authorization code is invalid.", 401);
  if (record.usedAt) {
    // Replay of a used code: revoke everything issued from that grant.
    await AccessToken.updateMany(
      { applicationId: record.applicationId, userId: record.userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    throw new AppError("UNAUTHENTICATED", "Authorization code has already been used.", 401);
  }
  if (String(record.applicationId) !== String(app._id)) {
    throw new AppError("UNAUTHENTICATED", "Authorization code does not belong to this client.", 401);
  }
  if (record.expiresAt.getTime() < Date.now()) {
    throw new AppError("UNAUTHENTICATED", "Authorization code expired.", 401);
  }
  if (record.redirectUri !== params.redirectUri) {
    throw new AppError("VALIDATION_ERROR", "redirect_uri mismatch.", 422);
  }
  if (!verifyPkce(params.codeVerifier, record.codeChallenge)) {
    throw new AppError("UNAUTHENTICATED", "PKCE verification failed.", 401);
  }

  const consent = await Consent.findOne({ applicationId: app._id, userId: record.userId, revokedAt: null }).lean();
  if (!consent) throw new AppError("FORBIDDEN", "Consent was revoked. Ask the user to authorize again.", 403);

  record.usedAt = new Date();
  await record.save();

  const token = generateToken("ctx_at_", 32);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);
  await AccessToken.create({
    tokenHash: sha256(token),
    applicationId: app._id,
    userId: record.userId,
    scopes: record.scopes,
    expiresAt,
  });

  await recordActivity({
    actorType: "application",
    actorId: String(record.userId),
    actorLabel: `app:${app.name}`,
    action: "exchange.approved",
    resourceType: "application",
    resourceId: String(app._id),
    metadata: { scopes: record.scopes },
  });

  return {
    access_token: token,
    token_type: "Bearer",
    expires_in: Math.floor(TOKEN_TTL_MS / 1000),
    scope: record.scopes.join(" "),
  };
}

export async function getApplicationForConsent(clientId: string) {
  await connectDB();
  const app = await Application.findOne({ clientId, status: "active" }).lean();
  if (!app) throw notFound("Application");
  return toApplicationView(app as unknown as ApplicationDoc);
}

/** Records the owner's decision, narrows grants to chosen contexts. */
export async function recordConsentDecision(
  userId: string,
  input: { applicationId: string; scopes: Scope[]; contextIds: string[]; decision: "approve" | "deny" },
) {
  await connectDB();
  const app = await Application.findOne({ _id: input.applicationId, status: "active" }).lean();
  if (!app) throw notFound("Application");

  if (input.decision === "deny") {
    await revokeApplicationGrants(input.applicationId, userId);
    await AccessToken.updateMany(
      { applicationId: input.applicationId, userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    await Consent.updateMany(
      { applicationId: input.applicationId, userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    await recordActivity({
      actorId: userId,
      action: "exchange.denied",
      resourceType: "application",
      resourceId: input.applicationId,
    });
    return { granted: 0, scopes: [] };
  }

  const scopes = input.scopes.filter((s): s is Scope => (SCOPES as readonly string[]).includes(s));
  if (scopes.length === 0) throw new AppError("VALIDATION_ERROR", "Select at least one scope to approve.", 422);
  const notRegistered = scopes.filter((s) => !app.scopes.includes(s));
  if (notRegistered.length > 0) throw forbidden(`Application is not registered for: ${notRegistered.join(", ")}`);

  await Consent.findOneAndUpdate(
    { applicationId: input.applicationId, userId },
    { $set: { scopes, grantedAt: new Date(), revokedAt: null } },
    { upsert: true },
  );

  // Only contexts the user actually owns can be granted.
  const { Context } = await import("@/lib/models/context");
  const contexts = await Context.find({ _id: { $in: input.contextIds.map((id) => new Types.ObjectId(id)) }, ownerId: userId })
    .select("_id organizationId")
    .lean();

  for (const ctx of contexts) {
    await grantPermission({
      resourceType: "context",
      resourceId: ctx._id,
      subjectType: "application",
      subjectId: app._id,
      actions: ["read"],
      organizationId: ctx.organizationId ? String(ctx.organizationId) : null,
      grantedBy: userId,
    });
  }

  await recordActivity({
    actorId: userId,
    action: "consent.grant",
    resourceType: "application",
    resourceId: input.applicationId,
    metadata: { scopes, contexts: contexts.length },
  });

  return { granted: contexts.length, scopes };
}

export async function revokeConsent(userId: string, applicationId: string) {
  await connectDB();
  await Consent.updateMany(
    { applicationId, userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  await revokeApplicationGrants(applicationId, userId);
  const result = await AccessToken.updateMany(
    { applicationId, userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  await recordActivity({
    actorId: userId,
    action: "consent.revoke",
    resourceType: "application",
    resourceId: applicationId,
    metadata: { tokensRevoked: result.modifiedCount },
  });
  return { tokensRevoked: result.modifiedCount };
}

export async function listConsents(userId: string) {
  await connectDB();
  const consents = await Consent.find({ userId, revokedAt: null }).sort({ grantedAt: -1 }).lean();
  if (consents.length === 0) return [];
  const apps = await Application.find({ _id: { $in: consents.map((c) => c.applicationId) } }).lean();
  const byId = new Map(apps.map((a) => [String(a._id), a]));
  const counts = await Permission.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { subjectType: "application", subjectId: { $in: apps.map((a) => a._id) }, revokedAt: null } },
    { $group: { _id: "$subjectId", count: { $sum: 1 } } },
  ]);
  const countById = new Map(counts.map((c) => [String(c._id), c.count]));
  return consents.map((c) => {
    const app = byId.get(String(c.applicationId));
    return {
      id: String(c._id),
      applicationId: String(c.applicationId),
      applicationName: app?.name ?? "Unknown application",
      clientId: app?.clientId ?? "",
      scopes: c.scopes,
      grantedAt: c.grantedAt.toISOString(),
      sharedContexts: countById.get(String(c.applicationId)) ?? 0,
    };
  });
}

export async function listActiveTokens(userId: string) {
  await connectDB();
  const tokens = await AccessToken.find({ userId, revokedAt: null, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  const apps = await Application.find({ _id: { $in: tokens.map((t) => t.applicationId) } })
    .select("name")
    .lean();
  const byId = new Map(apps.map((a) => [String(a._id), a.name]));
  return tokens.map((t) => ({
    id: String(t._id),
    applicationName: byId.get(String(t.applicationId)) ?? "Unknown",
    scopes: t.scopes,
    expiresAt: t.expiresAt.toISOString(),
    lastUsedAt: t.lastUsedAt ? t.lastUsedAt.toISOString() : null,
  }));
}

export async function emailForUser(userId: string): Promise<string> {
  const u = await User.findById(userId).select("email").lean();
  return u?.email ?? "";
}
