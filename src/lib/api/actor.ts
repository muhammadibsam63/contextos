import "server-only";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { AppError } from "@/lib/api/errors";
import { sha256 } from "@/lib/crypto";
import { User } from "@/lib/models/user";
import { Session } from "@/lib/models/user";
import { APIKey } from "@/lib/models/api-key";
import { AccessToken, Application } from "@/lib/models/exchange";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { SCOPES, type Scope } from "@/lib/domain";

export interface Actor {
  kind: "session" | "api_key" | "application";
  userId: string;
  organizationId: string | null;
  scopes: Scope[];
  isAdmin: boolean;
  label: string;
  applicationId?: string;
  apiKeyId?: string;
  sessionId?: string;
}

export const ALL_SCOPES: Scope[] = [...SCOPES];

/**
 * Resolve the caller from (in order): API key, OAuth access token, session cookie.
 * Every protected route funnels through this — no route trusts a body/query userId.
 */
export async function resolveActor(req: Request): Promise<Actor | null> {
  await connectDB();
  const auth = req.headers.get("authorization");

  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice(7).trim();
    if (token.startsWith("ctx_live_")) return resolveApiKey(token);
    if (token.startsWith("ctx_at_")) return resolveAccessToken(token);
    throw new AppError("UNAUTHENTICATED", "Unrecognised bearer token.", 401);
  }

  const store = await cookies();
  const sessionToken = store.get(SESSION_COOKIE)?.value;
  if (!sessionToken) return null;

  const session = await Session.findOne({ tokenHash: sha256(sessionToken), revokedAt: null }).lean();
  if (!session || session.expiresAt.getTime() < Date.now()) return null;
  const user = await User.findOne({ _id: session.userId, deletedAt: null }).lean();
  if (!user) return null;

  return {
    kind: "session",
    userId: String(user._id),
    organizationId: null,
    scopes: ALL_SCOPES,
    isAdmin: user.role === "admin",
    label: user.email,
    sessionId: String(session._id),
  };
}

async function resolveApiKey(raw: string): Promise<Actor> {
  const key = await APIKey.findOne({ keyHash: sha256(raw), revokedAt: null }).lean();
  if (!key) throw new AppError("UNAUTHENTICATED", "Invalid or revoked API key.", 401);
  if (key.expiresAt && key.expiresAt.getTime() < Date.now()) {
    throw new AppError("UNAUTHENTICATED", "This API key has expired.", 401);
  }
  const user = await User.findOne({ _id: key.userId, deletedAt: null }).lean();
  if (!user) throw new AppError("UNAUTHENTICATED", "API key owner no longer exists.", 401);
  await APIKey.updateOne({ _id: key._id }, { $set: { lastUsedAt: new Date() } });

  return {
    kind: "api_key",
    userId: String(user._id),
    organizationId: key.organizationId ? String(key.organizationId) : null,
    scopes: key.scopes.filter((s): s is Scope => (SCOPES as readonly string[]).includes(s)),
    isAdmin: false,
    label: `apikey:${key.prefix}`,
    apiKeyId: String(key._id),
  };
}

async function resolveAccessToken(raw: string): Promise<Actor> {
  const token = await AccessToken.findOne({ tokenHash: sha256(raw), revokedAt: null }).lean();
  if (!token) throw new AppError("UNAUTHENTICATED", "Invalid or revoked access token.", 401);
  if (token.expiresAt.getTime() < Date.now()) {
    throw new AppError("UNAUTHENTICATED", "Access token expired.", 401);
  }
  const application = await Application.findOne({ _id: token.applicationId, status: "active" }).lean();
  if (!application) throw new AppError("UNAUTHENTICATED", "Application is disabled.", 401);

  await AccessToken.updateOne({ _id: token._id }, { $set: { lastUsedAt: new Date() } });

  return {
    kind: "application",
    userId: String(token.userId),
    organizationId: null,
    scopes: token.scopes.filter((s): s is Scope => (SCOPES as readonly string[]).includes(s)),
    isAdmin: false,
    label: `app:${application.name}`,
    applicationId: String(application._id),
  };
}

export async function requireActor(req: Request): Promise<Actor> {
  const actor = await resolveActor(req);
  if (!actor) throw new AppError("UNAUTHENTICATED", "Authentication required.", 401);
  return actor;
}

export function requireScope(actor: Actor, scope: Scope): void {
  if (actor.kind === "session") return;
  if (!actor.scopes.includes(scope)) {
    throw new AppError("INSUFFICIENT_SCOPE", `This credential lacks the "${scope}" scope.`, 403, {
      required: scope,
      granted: actor.scopes,
    });
  }
}

/**
 * CSRF defence for cookie-authenticated mutations: the Origin must match the
 * request's own host or the configured app origin. Bearer credentials are
 * immune (they are not ambient).
 */
export function assertSameOrigin(req: Request): void {
  if (req.method === "GET" || req.method === "HEAD") return;
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return;

  const origin = req.headers.get("origin");
  if (!origin) return; // same-origin fetches from server components / tests omit Origin
  const host = req.headers.get("host");
  const allowed = new Set<string>();
  if (host) allowed.add(host);
  const appUrl = process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      allowed.add(new URL(appUrl).host);
    } catch {
      /* ignore malformed config */
    }
  }
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new AppError("FORBIDDEN", "Invalid request origin.", 403);
  }
  if (!allowed.has(originHost)) {
    throw new AppError("FORBIDDEN", "Cross-origin request rejected.", 403);
  }
}
