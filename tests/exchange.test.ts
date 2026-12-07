import { describe, expect, it } from "vitest";
import {
  createAuthorizationCode,
  exchangeCodeForToken,
  recordConsentDecision,
  registerApplication,
  revokeConsent,
} from "@/lib/services/exchange";
import { resolveActor } from "@/lib/api/actor";
import { makeContext, makeUser, pkcePair } from "./helpers";

async function setupApp(userId: string) {
  const { application, clientSecret } = await registerApplication(userId, {
    name: "Test app",
    redirectUris: ["https://app.example.com/callback"],
    scopes: ["context:read", "search:read"],
  });
  return { application, clientSecret };
}

describe("context exchange", () => {
  it("registers an application with a hashed secret", async () => {
    const user = await makeUser("dev@example.com");
    const { application, clientSecret } = await setupApp(String(user._id));
    expect(application.clientId.startsWith("ctx_client_")).toBe(true);
    expect(clientSecret.startsWith("ctx_secret_")).toBe(true);
    expect(JSON.stringify(application)).not.toContain(clientSecret);
  });

  it("issues a token only after consent, with correct PKCE", async () => {
    const user = await makeUser("dev2@example.com");
    const { application, clientSecret } = await setupApp(String(user._id));
    const record = await makeContext(String(user._id), { title: "Shareable", visibility: "exchange" });

    await recordConsentDecision(String(user._id), {
      applicationId: application.id,
      scopes: ["context:read"],
      contextIds: [String(record._id)],
      decision: "approve",
    });

    const { verifier, challenge } = pkcePair();
    const code = await createAuthorizationCode({
      clientId: application.clientId,
      redirectUri: "https://app.example.com/callback",
      scopes: ["context:read"],
      codeChallenge: challenge,
      codeChallengeMethod: "S256",
      userId: String(user._id),
    });

    const token = await exchangeCodeForToken({
      clientId: application.clientId,
      clientSecret,
      code,
      codeVerifier: verifier,
      redirectUri: "https://app.example.com/callback",
    });

    expect(token.token_type).toBe("Bearer");
    expect(token.expires_in).toBe(3600);

    const actor = await resolveActor(
      new Request("http://localhost/api/v1/exchange/request", {
        headers: { authorization: `Bearer ${token.access_token}` },
      }),
    );
    expect(actor?.kind).toBe("application");
    expect(actor?.scopes).toEqual(["context:read"]);
  });

  it("rejects an invalid PKCE verifier", async () => {
    const user = await makeUser("dev3@example.com");
    const { application, clientSecret } = await setupApp(String(user._id));
    await recordConsentDecision(String(user._id), {
      applicationId: application.id,
      scopes: ["context:read"],
      contextIds: [],
      decision: "approve",
    });
    const { challenge } = pkcePair();
    const code = await createAuthorizationCode({
      clientId: application.clientId,
      redirectUri: "https://app.example.com/callback",
      scopes: ["context:read"],
      codeChallenge: challenge,
      codeChallengeMethod: "S256",
      userId: String(user._id),
    });

    await expect(
      exchangeCodeForToken({
        clientId: application.clientId,
        clientSecret,
        code,
        codeVerifier: "wrong-verifier-value-that-is-long-enough-to-pass",
        redirectUri: "https://app.example.com/callback",
      }),
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("rejects authorization-code replay", async () => {
    const user = await makeUser("dev4@example.com");
    const { application, clientSecret } = await setupApp(String(user._id));
    await recordConsentDecision(String(user._id), {
      applicationId: application.id,
      scopes: ["context:read"],
      contextIds: [],
      decision: "approve",
    });
    const { verifier, challenge } = pkcePair();
    const code = await createAuthorizationCode({
      clientId: application.clientId,
      redirectUri: "https://app.example.com/callback",
      scopes: ["context:read"],
      codeChallenge: challenge,
      codeChallengeMethod: "S256",
      userId: String(user._id),
    });

    await exchangeCodeForToken({
      clientId: application.clientId,
      clientSecret,
      code,
      codeVerifier: verifier,
      redirectUri: "https://app.example.com/callback",
    });

    await expect(
      exchangeCodeForToken({
        clientId: application.clientId,
        clientSecret,
        code,
        codeVerifier: verifier,
        redirectUri: "https://app.example.com/callback",
      }),
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("refuses an unregistered redirect URI", async () => {
    const user = await makeUser("dev5@example.com");
    const { application } = await setupApp(String(user._id));
    const { challenge } = pkcePair();
    await expect(
      createAuthorizationCode({
        clientId: application.clientId,
        redirectUri: "https://attacker.example/callback",
        scopes: ["context:read"],
        codeChallenge: challenge,
        codeChallengeMethod: "S256",
        userId: String(user._id),
      }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });

  it("invalidates tokens when consent is revoked", async () => {
    const user = await makeUser("dev6@example.com");
    const { application, clientSecret } = await setupApp(String(user._id));
    await recordConsentDecision(String(user._id), {
      applicationId: application.id,
      scopes: ["context:read"],
      contextIds: [],
      decision: "approve",
    });
    const { verifier, challenge } = pkcePair();
    const code = await createAuthorizationCode({
      clientId: application.clientId,
      redirectUri: "https://app.example.com/callback",
      scopes: ["context:read"],
      codeChallenge: challenge,
      codeChallengeMethod: "S256",
      userId: String(user._id),
    });
    const token = await exchangeCodeForToken({
      clientId: application.clientId,
      clientSecret,
      code,
      codeVerifier: verifier,
      redirectUri: "https://app.example.com/callback",
    });

    await revokeConsent(String(user._id), application.id);
    await expect(
      resolveActor(
        new Request("http://localhost/api/v1/contexts", {
          headers: { authorization: `Bearer ${token.access_token}` },
        }),
      ),
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("rejects an unknown client secret", async () => {
    const user = await makeUser("dev7@example.com");
    const { application } = await setupApp(String(user._id));
    const { challenge } = pkcePair();
    const code = await createAuthorizationCode({
      clientId: application.clientId,
      redirectUri: "https://app.example.com/callback",
      scopes: ["context:read"],
      codeChallenge: challenge,
      codeChallengeMethod: "S256",
      userId: String(user._id),
    });
    await expect(
      exchangeCodeForToken({
        clientId: application.clientId,
        clientSecret: "ctx_secret_wrong",
        code,
        codeVerifier: "x".repeat(50),
        redirectUri: "https://app.example.com/callback",
      }),
    ).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
