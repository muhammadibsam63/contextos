import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Braces, KeyRound, Sparkles, Webhook } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { listApplications } from "@/lib/services/exchange";
import { listApiKeys } from "@/lib/services/api-keys";

export const metadata: Metadata = { title: "Developer portal" };
export const dynamic = "force-dynamic";

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://127.0.0.1:3000";

export default async function DevelopersPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [keys, apps] = await Promise.all([listApiKeys(user.id), listApplications(user.id)]);
  const activeKeys = keys.filter((k) => !k.revokedAt);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Developer portal"
        title="Developers"
        description="Credentials, applications and the request path. The API and the dashboard share one authorization engine."
        actions={
          <ButtonLink href="/documentation" size="sm" variant="secondary">
            API reference <ArrowRight className="size-3.5" />
          </ButtonLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Active API keys", value: activeKeys.length, href: "/app/api-keys", icon: KeyRound },
          { label: "Applications", value: apps.length, href: "/app/exchange", icon: Sparkles },
          { label: "Exchange grants", value: "—", href: "/app/permissions", icon: Webhook },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/30"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">{item.label}</span>
              <item.icon className="size-3.5 text-tertiary group-hover:text-accent" />
            </div>
            <p className="mt-3 text-2xl font-medium text-primary">{item.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center gap-2">
            <Braces className="size-3.5 text-accent" />
            <p className="text-[0.8125rem] font-medium text-primary">Quickstart</p>
            <Badge tone="neutral" mono>v1</Badge>
          </div>
          <div className="mt-3">
            <CodeTabs
              samples={[
                {
                  id: "create",
                  label: "Create",
                  language: "bash",
                  code: `curl -X POST ${BASE}/api/v1/contexts \\
  -H "Authorization: Bearer $CONTEXTOS_KEY" \\
  -H "content-type: application/json" \\
  -d '{"title":"Runbook","type":"technical","content":"…"}'`,
                },
                {
                  id: "query",
                  label: "Query",
                  language: "bash",
                  code: `curl -X POST ${BASE}/api/v1/query \\
  -H "Authorization: Bearer $CONTEXTOS_KEY" \\
  -H "content-type: application/json" \\
  -d '{"question":"What is the rollback plan?"}'`,
                },
              ]}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-[0.8125rem] font-medium text-primary">Endpoint surface</p>
          <ul className="mt-3 space-y-1.5">
            {[
              ["POST", "/api/v1/contexts"],
              ["GET", "/api/v1/contexts"],
              ["GET", "/api/v1/contexts/:id"],
              ["PATCH", "/api/v1/contexts/:id"],
              ["DELETE", "/api/v1/contexts/:id"],
              ["POST", "/api/v1/search"],
              ["POST", "/api/v1/query"],
              ["POST", "/api/v1/exchange/request"],
              ["GET", "/api/v1/integrations"],
              ["GET", "/api/v1/activity"],
            ].map(([method, path]) => (
              <li key={path} className="flex items-center gap-2 font-mono text-[0.625rem]">
                <span className="w-12 text-accent">{method}</span>
                <span className="text-secondary">{path}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-border pt-2 font-mono text-[0.5rem] leading-relaxed text-tertiary">
            ALL RESPONSES: {"{ ok, data, meta.requestId }"} · PRIVATE, NO-STORE
          </p>
        </div>
      </div>
    </div>
  );
}
