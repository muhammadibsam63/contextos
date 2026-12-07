import "server-only";
import type { SessionUser } from "@/lib/auth/session";
import type { Actor } from "@/lib/api/actor";
import { ALL_SCOPES } from "@/lib/api/actor";

/**
 * Server components act as the signed-in user. The same policy functions the
 * HTTP API uses are called with this actor, so page rendering can never widen
 * access beyond what the API would allow.
 */
export function actorFromSession(user: SessionUser): Actor {
  return {
    kind: "session",
    userId: user.id,
    organizationId: null,
    scopes: ALL_SCOPES,
    isAdmin: user.role === "admin",
    label: user.email,
  };
}
