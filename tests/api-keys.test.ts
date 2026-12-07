import { describe, expect, it } from "vitest";
import { createApiKey, listApiKeys, revokeApiKey } from "@/lib/services/api-keys";
import { resolveActor, requireScope } from "@/lib/api/actor";
import { APIKey } from "@/lib/models/api-key";
import { makeUser } from "./helpers";

function requestWith(secret: string) {
  return new Request("http://localhost/api/v1/contexts", {
    headers: { authorization: `Bearer ${secret}` },
  });
}

describe("API keys", () => {
  it("returns the secret once and stores only a hash", async () => {
    const user = await makeUser("keys@example.com");
    const created = await createApiKey(String(user._id), { name: "CI", scopes: ["context:read"] });
    expect(created.secret.startsWith("ctx_live_")).toBe(true);

    const stored = await APIKey.findById(created.id).lean();
    expect(stored?.keyHash).not.toBe(created.secret);
    expect(stored?.keyHash).toHaveLength(64);

    const listed = await listApiKeys(String(user._id));
    expect(JSON.stringify(listed)).not.toContain(created.secret);
  });

  it("authenticates a request and enforces scopes", async () => {
    const user = await makeUser("keys2@example.com");
    const created = await createApiKey(String(user._id), { name: "Read only", scopes: ["context:read"] });
    const actor = await resolveActor(requestWith(created.secret));
    expect(actor?.kind).toBe("api_key");
    expect(actor?.userId).toBe(String(user._id));

    expect(() => requireScope(actor!, "context:read")).not.toThrow();
    expect(() => requireScope(actor!, "context:write")).toThrowError(/context:write/);
  });

  it("rejects a revoked key", async () => {
    const user = await makeUser("keys3@example.com");
    const created = await createApiKey(String(user._id), { name: "Temp", scopes: ["context:read"] });
    await revokeApiKey(String(user._id), created.id);
    await expect(resolveActor(requestWith(created.secret))).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("rejects an expired key", async () => {
    const user = await makeUser("keys4@example.com");
    const created = await createApiKey(String(user._id), {
      name: "Expiring",
      scopes: ["context:read"],
      expiresInDays: 1,
    });
    await APIKey.updateOne({ _id: created.id }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(resolveActor(requestWith(created.secret))).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("does not let one user revoke another user's key", async () => {
    const owner = await makeUser("keys5@example.com");
    const other = await makeUser("keys6@example.com");
    const created = await createApiKey(String(owner._id), { name: "Owned", scopes: ["context:read"] });
    await expect(revokeApiKey(String(other._id), created.id)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
