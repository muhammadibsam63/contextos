import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ApiKeyManager } from "@/components/app/api-key-manager";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { getCurrentUser } from "@/lib/auth/session";
import { listApiKeys } from "@/lib/services/api-keys";

export const metadata: Metadata = { title: "API keys" };
export const dynamic = "force-dynamic";

export default async function ApiKeysPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const keys = await listApiKeys(user.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Developer credentials"
        title="API keys"
        description="Scoped bearer credentials for server-to-server calls. Hashed at rest, shown once, revocable immediately."
      />

      <ApiKeyManager initial={keys} />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-[0.8125rem] font-medium text-primary">Use a key</p>
          <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
            Send the secret as a bearer token. The API resolves the key, checks its scopes and applies the same
            authorization rules as the dashboard.
          </p>
          <div className="mt-3">
            <CodeTabs
              samples={[
                {
                  id: "curl",
                  label: "cURL",
                  language: "bash",
                  code: `curl https://your-contextos.app/api/v1/contexts \\
  -H "Authorization: Bearer ctx_live_…"

# 401 unauthenticated  · key unknown, revoked or expired
# 403 insufficient_scope · key lacks context:read`,
                },
              ]}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-[0.8125rem] font-medium text-primary">Key lifecycle</p>
          <ul className="mt-2 space-y-2 text-[0.75rem] leading-relaxed text-secondary">
            <li>· Secrets are 24 random bytes, prefixed <code className="text-accent-soft">ctx_live_</code>.</li>
            <li>· Only a SHA-256 digest and an 18-character prefix are stored.</li>
            <li>· Expiry is optional; expired keys fail with 401.</li>
            <li>· Revocation takes effect on the next request; last use is recorded.</li>
            <li>· Keys inherit your visibility rules — they never see other tenants&apos; context.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
