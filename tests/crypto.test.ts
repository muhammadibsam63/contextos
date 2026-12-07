import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import {
  decryptSecret,
  encryptSecret,
  hashPassword,
  sha256,
  verifyPassword,
  verifyPkce,
  generateToken,
} from "@/lib/crypto";

describe("password hashing", () => {
  it("verifies a correct password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct-horse-battery");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct-horse-battery", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("produces a unique salt per password", async () => {
    const a = await hashPassword("same-password");
    const b = await hashPassword("same-password");
    expect(a).not.toBe(b);
  });

  it("rejects malformed stored hashes", async () => {
    expect(await verifyPassword("x", "plaintext")).toBe(false);
    expect(await verifyPassword("x", "scrypt$abc")).toBe(false);
  });
});

describe("tokens", () => {
  it("generates prefixed url-safe secrets", () => {
    const token = generateToken("ctx_live_", 16);
    expect(token.startsWith("ctx_live_")).toBe(true);
    expect(token.length).toBeGreaterThan(20);
    expect(sha256(token)).toHaveLength(64);
  });

  it("verifies PKCE S256 challenges", () => {
    const verifier = "a".repeat(50);
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    expect(verifyPkce(verifier, challenge)).toBe(true);
    expect(verifyPkce("b".repeat(50), challenge)).toBe(false);
  });
});

describe("secret encryption", () => {
  it("round-trips AES-256-GCM and rejects tampering", () => {
    const encrypted = encryptSecret("ghp_token_value");
    expect(encrypted.startsWith("v1.")).toBe(true);
    expect(encrypted).not.toContain("ghp_token_value");
    expect(decryptSecret(encrypted)).toBe("ghp_token_value");
    const tampered = `${encrypted.slice(0, -4)}AAAA`;
    expect(() => decryptSecret(tampered)).toThrow();
  });
});
