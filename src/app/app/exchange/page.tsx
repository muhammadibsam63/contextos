import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ExchangeManager } from "@/components/app/exchange-manager";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { listActiveTokens, listApplications, listConsents } from "@/lib/services/exchange";

export const metadata: Metadata = { title: "Context exchange" };
export const dynamic = "force-dynamic";

export default async function ExchangePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [applications, consents, tokens] = await Promise.all([
    listApplications(user.id),
    listConsents(user.id),
    listActiveTokens(user.id),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Context exchange"
        title="Exchange"
        description="Applications request scopes. You approve a scope and the exact records. Tokens last one hour and every access is audited."
        actions={<Badge tone="neutral" mono>PKCE · S256</Badge>}
      />

      <div className="grid gap-2 rounded-lg border border-border bg-surface p-3 sm:grid-cols-5">
        {[
          ["01", "Register client"],
          ["02", "User authorizes"],
          ["03", "Select records"],
          ["04", "Exchange code"],
          ["05", "Policy enforces"],
        ].map(([num, label]) => (
          <div key={num} className="flex items-center gap-2 rounded-md border border-border bg-bg/30 px-2.5 py-2">
            <span className="font-mono text-[0.5625rem] text-accent">{num}</span>
            <span className="text-[0.6875rem] text-secondary">{label}</span>
          </div>
        ))}
      </div>

      <ExchangeManager applications={applications} consents={consents} tokens={tokens} />

      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Authorization endpoint</p>
        <code className="mt-2 block overflow-x-auto rounded bg-bg/60 p-3 font-mono text-[0.6875rem] leading-relaxed text-secondary">
          GET /api/oauth/authorize?response_type=code&amp;client_id=…&amp;redirect_uri=…&amp;scope=context:read&amp;state=…&amp;code_challenge=…&amp;code_challenge_method=S256
        </code>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-tertiary">
          A token carrying a scope is still not enough on its own: <code className="text-accent-soft">/api/v1/exchange/request</code>{" "}
          returns only records with an explicit grant created by your approval.
        </p>
      </div>
    </div>
  );
}
