import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db";
import { ActivityLog } from "@/lib/models/activity";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit" };
export const dynamic = "force-dynamic";

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; actor?: string }>;
}) {
  await connectDB();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const pageSize = 50;
  const filter: Record<string, unknown> = {};
  if (params.actor) filter.actorId = params.actor;

  const [rows, total] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    ActivityLog.countDocuments(filter),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Audit records"
        description="Append-only platform audit trail. Entries record actors, actions, resources, status and request ids — never content."
        actions={<Badge tone="neutral" mono>{total} entries</Badge>}
      />

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-white/[0.02]">
              {["Action", "Status", "Actor", "Resource", "Request", "Time"].map((h) => (
                <th key={h} scope="col" className="px-3 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row._id)} className="border-b border-border last:border-0 hover:bg-white/[0.015]">
                <td className="px-3 py-2 font-mono text-[0.6875rem] text-primary">{row.action}</td>
                <td className="px-3 py-2">
                  <Badge tone={row.status === "success" ? "accent" : row.status === "denied" ? "warning" : "danger"}>
                    {row.status}
                  </Badge>
                </td>
                <td className="max-w-[180px] truncate px-3 py-2 font-mono text-[0.5625rem] text-tertiary">
                  {row.actorLabel ?? row.actorType}
                </td>
                <td className="px-3 py-2 font-mono text-[0.5625rem] text-tertiary">
                  {row.resourceType ?? "—"}
                </td>
                <td className="px-3 py-2 font-mono text-[0.5625rem] text-tertiary">{row.requestId ?? "—"}</td>
                <td className="px-3 py-2 font-mono text-[0.5625rem] text-tertiary">{relativeTime(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <span className="font-mono text-[0.5625rem] text-tertiary">
          PAGE {page} / {Math.max(1, Math.ceil(total / pageSize))}
        </span>
        <div className="flex gap-2">
          {page > 1 && (
            <a href={`/admin/audit?page=${page - 1}`} className="rounded border border-border px-2.5 py-1 text-[0.6875rem] text-secondary hover:text-primary">
              Previous
            </a>
          )}
          {page * pageSize < total && (
            <a href={`/admin/audit?page=${page + 1}`} className="rounded border border-border px-2.5 py-1 text-[0.6875rem] text-secondary hover:text-primary">
              Next
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
