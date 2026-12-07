import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Activity } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { ActivityLog } from "@/lib/models/activity";
import { ACTIVITY_ACTIONS } from "@/lib/domain";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Activity" };
export const dynamic = "force-dynamic";

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; status?: string; page?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  await connectDB();

  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const pageSize = 30;
  const filter: Record<string, unknown> = { actorId: user.id };
  if (params.action && (ACTIVITY_ACTIONS as readonly string[]).includes(params.action)) filter.action = params.action;
  if (params.status === "success" || params.status === "denied" || params.status === "failure") filter.status = params.status;

  const [items, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  const buildHref = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams();
    if (params.action) next.set("action", params.action);
    if (params.status) next.set("status", params.status);
    for (const [k, v] of Object.entries(patch)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    return `/app/activity?${next.toString()}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Governance"
        title="Activity"
        description="An append-only record of consequential actions. Content and credentials are never written here."
        actions={<Badge tone="neutral" mono>{total} entries</Badge>}
      />

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface p-3">
        <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">Status</span>
        {[null, "success", "denied", "failure"].map((status) => (
          <Link
            key={String(status)}
            href={buildHref({ status, page: null })}
            className={`rounded border px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-wide transition-colors ${
              (params.status ?? null) === status
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-border text-tertiary hover:text-primary"
            }`}
          >
            {status ?? "all"}
          </Link>
        ))}
        <span className="ml-2 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">Action</span>
        <Link
          href={buildHref({ action: null, page: null })}
          className={`rounded border px-2 py-1 font-mono text-[0.5625rem] uppercase transition-colors ${
            !params.action ? "border-accent/40 bg-accent/10 text-accent" : "border-border text-tertiary hover:text-primary"
          }`}
        >
          all
        </Link>
        {["context.create", "context.update", "apikey.create", "consent.grant", "ai.query"].map((action) => (
          <Link
            key={action}
            href={buildHref({ action, page: null })}
            className={`rounded border px-2 py-1 font-mono text-[0.5625rem] transition-colors ${
              params.action === action
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-border text-tertiary hover:text-primary"
            }`}
          >
            {action}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity for this filter"
          description="Actions such as creating a context, creating a key or granting consent will appear here with a timestamp and a status."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-white/[0.02]">
                {["Action", "Status", "Resource", "Request", "When"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={String(row._id)} className="border-b border-border last:border-0 hover:bg-white/[0.015]">
                  <td className="px-4 py-2.5 font-mono text-[0.6875rem] text-primary">{row.action}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone={row.status === "success" ? "accent" : row.status === "denied" ? "warning" : "danger"}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">
                    {row.resourceType ?? "—"}
                    {row.resourceId ? `:${row.resourceId.slice(-6)}` : ""}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">{row.requestId ?? "—"}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">{relativeTime(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > pageSize && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={buildHref({ page: String(page - 1) })} className="rounded-md border border-border px-3 py-1.5 text-[0.75rem] text-secondary hover:text-primary">
              Previous
            </Link>
          )}
          <span className="font-mono text-[0.5625rem] text-tertiary">
            PAGE {page} / {Math.ceil(total / pageSize)}
          </span>
          {page * pageSize < total && (
            <Link href={buildHref({ page: String(page + 1) })} className="rounded-md border border-border px-3 py-1.5 text-[0.75rem] text-secondary hover:text-primary">
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
