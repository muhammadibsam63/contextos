import type { Metadata } from "next";
import { Database, FileText, KeyRound, Network, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Badge } from "@/components/ui/badge";
import { platformMetrics } from "@/lib/services/metrics";
import { dbHealth } from "@/lib/db";
import { providerStatus } from "@/lib/ai/provider";
import { formatBytes, relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [metrics, db] = await Promise.all([platformMetrics(), dbHealth()]);
  const ai = providerStatus();

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Platform overview"
        description="Aggregate platform state. Administrators cannot read private context content from this interface."
        actions={<Badge tone={db.connected ? "accent" : "danger"}>{db.connected ? "database connected" : "database unavailable"}</Badge>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Users" value={metrics.users} hint={`${metrics.organizations} organizations`} icon={Users} tone="accent" />
        <StatCard label="Context records" value={metrics.contexts} hint={`${metrics.relationships} confirmed edges`} icon={FileText} />
        <StatCard label="Applications" value={metrics.applications} hint={`${metrics.activeTokens} live tokens`} icon={KeyRound} />
        <StatCard label="Documents" value={metrics.documents} hint={formatBytes(metrics.storageBytes)} icon={Database} />
        <StatCard label="Sign-ins (7d)" value={metrics.logins7d} hint="Successful authentications" icon={Network} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="panel overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-[0.8125rem] font-medium text-primary">Recent platform activity</h2>
          </div>
          <ul className="divide-y divide-border">
            {metrics.recent.map((event) => (
              <li key={event.id} className="flex items-center gap-3 px-4 py-2.5">
                <span
                  className={`size-1.5 rounded-full ${
                    event.status === "success" ? "bg-accent" : event.status === "denied" ? "bg-warning" : "bg-danger"
                  }`}
                />
                <code className="font-mono text-[0.6875rem] text-secondary">{event.action}</code>
                <span className="truncate font-mono text-[0.5625rem] text-tertiary">{event.actorLabel ?? "system"}</span>
                <span className="ml-auto shrink-0 font-mono text-[0.5625rem] text-tertiary">
                  {relativeTime(event.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-4">
          <section className="panel p-4">
            <h2 className="text-[0.8125rem] font-medium text-primary">System</h2>
            <dl className="mt-3 space-y-2">
              {[
                ["Database", db.connected ? `connected · ${db.latencyMs}ms` : db.configured ? "unreachable" : "unconfigured"],
                ["AI provider", `${ai.name}${ai.configured ? "" : " · missing key"}`],
                ["Embeddings", ai.embeddingModel],
                ["Environment", process.env.NODE_ENV ?? "development"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">{k}</dt>
                  <dd className="text-right text-[0.75rem] text-secondary">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="panel p-4">
            <h2 className="text-[0.8125rem] font-medium text-primary">Actions this week</h2>
            <ul className="mt-3 space-y-1.5">
              {metrics.actionBreakdown.map((row) => (
                <li key={row.action} className="flex items-center justify-between gap-3">
                  <code className="truncate font-mono text-[0.625rem] text-secondary">{row.action}</code>
                  <span className="font-mono text-[0.625rem] text-tertiary">{row.count}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
