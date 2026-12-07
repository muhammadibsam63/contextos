import { createHash, randomBytes } from "node:crypto";
import { hashPassword } from "@/lib/crypto";
import { User } from "@/lib/models/user";
import { Context } from "@/lib/models/context";
import type { Actor } from "@/lib/api/actor";
import { ALL_SCOPES } from "@/lib/api/actor";
import type { ContextType } from "@/lib/domain";

export async function makeUser(email: string, role: "user" | "admin" = "user") {
  const user = await User.create({
    email,
    name: email.split("@")[0] ?? "User",
    passwordHash: await hashPassword("correct-horse-battery"),
    role,
  });
  return user;
}

export function sessionActor(userId: string, role: "user" | "admin" = "user"): Actor {
  return {
    kind: "session",
    userId,
    organizationId: null,
    scopes: ALL_SCOPES,
    isAdmin: role === "admin",
    label: "test@example.com",
  };
}

export async function makeContext(
  ownerId: string,
  overrides: Partial<{ title: string; content: string; type: ContextType; visibility: "private" | "organization" | "exchange"; organizationId: string | null }> = {},
) {
  return Context.create({
    ownerId,
    title: overrides.title ?? "Test context",
    description: "A test record",
    content: overrides.content ?? "The rollback plan is to revert the router first.",
    type: overrides.type ?? "technical",
    visibility: overrides.visibility ?? "private",
    organizationId: overrides.organizationId ?? null,
    searchTokens: (overrides.title ?? "test context").toLowerCase(),
    tags: ["test"],
  });
}

/** PKCE pair for the authorization-code flow. */
export function pkcePair() {
  const verifier = randomBytes(40).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}
