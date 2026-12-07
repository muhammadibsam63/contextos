import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Badge } from "@/components/ui/badge";
import { Activity, FileText, KeyRound, Network } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { ActivityLog } from "@/lib/models/activity";
import { dashboardOverview } from "@/lib/services/metrics";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [overview] = await Promise.all([dashboardOverview(user)]);
  await connectDB();

  const since = new Date(Date.now() - 13 * 24 * 60 * 60 * 1000);
  since.setUTCHours(0, 0, 0, 0);
  const events = await ActivityLog.find({ actorId: user.id, createdAt: { $gte: since } })
    .select("status createdAt")
    .lean();

  const days: { day: string; label: string; success: number; denied: number }[] = [];
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(since.getTime() + i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const dayEvents = events.filter((e) => e.createdAt.toISOString().slice(0, 10) === key);
    days.push({
      day: key,
      label: d.toLocaleDateString(undefined, { day: "2-digit", month: "short" }),
      success: dayEvents.filter((e) => e.status === "success").length,
      denied: dayEvents.filter((e) => e.status !== "success").length,
    });
  }
  const max = Math.max(1, ...days.map((d) => d.success + d.denied));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Measurement"
        title="Analytics"
        description="Counts are queries over your workspace records and audit log — nothing here is estimated or seeded."
        actions={<Badge tone="neutral" mono>last 14 days</Badge>}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active records" value={overview.contexts.active} icon={FileText} tone="accent" hint={`${overview.contexts.createdThisWeek} created this week`} />
        <StatCard label="Relationships" value={overview.graph.relationships} icon={Network} hint={`${overview.graph.suggested} suggested`} />
        <StatCard label="API keys" value={overview.api.keys} icon={KeyRound} hint={`${overview.api.requests7d} events 7d`} />
        <StatCard label="Audit events (7d)" value={overview.security.events7d} icon={Activity} hint={`${overview.security.failedLogins7d} failed sign-ins`} />
      </section>

      <section className="panel p-4" aria-labelledby="activity-chart">
        <div className="flex items-center justify-between">
          <h2 id="activity-chart" className="text-[0.8125rem] font-medium text-primary">
            Audit activity
          </h2>
          <div className="flex items-center gap-3 font-mono text-[0.5rem] uppercase tracking-wide text-tertiary">
            <span className="flex items-center gap-1"><span className="size-1.5 rounded-sm bg-accent" /> success</span>
            <span className="flex items-center gap-1"><span className="size-1.5 rounded-sm bg-warning" /> denied/failure</span>
          </div>
        </div>
        <div className="mt-4 flex h-40 items-end gap-1.5">
          {days.map((d) => {
            const total = d.success + d.denied;
            return (
              <div key={d.day} className="group flex h-full flex-1 flex-col justify-end gap-0.5" title={`${d.day}: ${d.success} ok, ${d.denied} other`}>
                <div className="w-full rounded-sm bg-warning/50" style={{ height: `${(d.denied / max) * 100}%` }} />
                <div className="w-full rounded-sm bg-accent/70" style={{ height: `${(d.success / max) * 100}%` }} />
                <span className="mt-1 block truncate text-center font-mono text-[0.4375rem] text-tertiary">
                  {total > 0 ? total : ""}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[0.5rem] text-tertiary">
          <span>{days[0]?.label}</span>
          <span>{days[days.length - 1]?.label}</span>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Documents", value: overview.storage.documents },
          { label: "Integration connections", value: overview.integrations.connected },
          { label: "Assistant messages", value: overview.ai.messages },
          { label: "Organizations", value: overview.organizations.count },
        ].map((metric) => (
          <div key={metric.label} className="rounded-lg border border-border bg-surface p-4">
            <p className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">{metric.label}</p>
            <p className="mt-2 font-mono text-xl text-primary">{metric.value.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
