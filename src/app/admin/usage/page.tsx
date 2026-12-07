import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { BarChart3, Database, Sparkles, Zap } from "lucide-react";
import { connectDB } from "@/lib/db";
import { UsageRecord } from "@/lib/models/ai";
import { Context } from "@/lib/models/context";
import { Document } from "@/lib/models/document";

export const metadata: Metadata = { title: "Usage" };
export const dynamic = "force-dynamic";

export default async function AdminUsagePage() {
  await connectDB();
  const since = new Date(Date.now() - 30 * 86_400_000);

  const [tokenRows, byModel, storage, contextCount, perDay] = await Promise.all([
    UsageRecord.aggregate<{ total: number; calls: number }>([
      { $match: { metric: "tokens", createdAt: { $gte: since } } },
      { $group: { _id: null, total: { $sum: "$quantity" }, calls: { $sum: 1 } } },
    ]),
    UsageRecord.aggregate<{ _id: string | null; tokens: number }>([
      { $match: { metric: "tokens", createdAt: { $gte: since } } },
      { $group: { _id: "$model", tokens: { $sum: "$quantity" } } },
      { $sort: { tokens: -1 } },
    ]),
    Document.aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: "$size" } } }]),
    Context.countDocuments({ status: "active" }),
    UsageRecord.aggregate<{ _id: string; tokens: number }>([
      { $match: { metric: "tokens", createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          tokens: { $sum: "$quantity" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const maxDay = Math.max(...perDay.map((d) => d.tokens), 1);
  const totalTokens = tokenRows[0]?.total ?? 0;
  const totalCalls = tokenRows[0]?.calls ?? 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Usage"
        description="AI token consumption, storage footprint and active record counts over the last 30 days."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="AI tokens (30d)" value={totalTokens} hint={`${totalCalls} metered calls`} icon={Zap} tone="accent" />
        <StatCard label="Storage" value={storage[0]?.total ?? 0} format="bytes" hint="All uploaded documents" icon={Database} />
        <StatCard label="Active context" value={contextCount} hint="Across all tenants" icon={BarChart3} />
        <StatCard label="Models used" value={byModel.length} hint="Distinct models recorded" icon={Sparkles} />
      </div>

      <section className="panel p-4">
        <h2 className="text-[0.8125rem] font-medium text-primary">Token usage by day</h2>
        {perDay.length === 0 ? (
          <p className="mt-3 text-[0.75rem] text-tertiary">No AI usage recorded in this window.</p>
        ) : (
          <div className="mt-4 flex h-40 items-end gap-1">
            {perDay.map((day) => (
              <div key={day._id} className="group relative flex-1">
                <div
                  className="w-full rounded-t bg-accent/40 transition-colors group-hover:bg-accent/70"
                  style={{ height: `${Math.max(2, (day.tokens / maxDay) * 150)}px` }}
                />
                <span className="pointer-events-none absolute -top-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded border border-border bg-surface px-1 py-0.5 font-mono text-[0.5rem] text-secondary group-hover:block">
                  {day.tokens.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="mt-2 flex justify-between font-mono text-[0.5rem] text-tertiary">
          <span>{perDay[0]?._id ?? "—"}</span>
          <span>{perDay[perDay.length - 1]?._id ?? "—"}</span>
        </div>
      </section>

      <section className="panel p-4">
        <h2 className="text-[0.8125rem] font-medium text-primary">By model</h2>
        {byModel.length === 0 ? (
          <p className="mt-3 text-[0.75rem] text-tertiary">No model usage recorded.</p>
        ) : (
          <ul className="mt-3 space-y-1.5">
            {byModel.map((row) => (
              <li key={row._id ?? "unrecorded"} className="flex items-center justify-between">
                <code className="font-mono text-[0.625rem] text-secondary">{row._id ?? "unrecorded"}</code>
                <span className="font-mono text-[0.625rem] text-tertiary">
                  {row.tokens.toLocaleString()} tokens
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
