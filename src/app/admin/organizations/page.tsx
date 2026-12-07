import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db";
import { Membership, Organization } from "@/lib/models/organization";
import { Context } from "@/lib/models/context";
import { formatDate } from "@/lib/utils";
import { Types } from "mongoose";

export const metadata: Metadata = { title: "Organizations" };
export const dynamic = "force-dynamic";

export default async function AdminOrganizationsPage() {
  await connectDB();
  const [orgs, memberCounts, contextCounts] = await Promise.all([
    Organization.find({}).sort({ createdAt: -1 }).limit(200).lean(),
    Membership.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { status: "active" } },
      { $group: { _id: "$organizationId", count: { $sum: 1 } } },
    ]),
    Context.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { organizationId: { $ne: null }, status: "active" } },
      { $group: { _id: "$organizationId", count: { $sum: 1 } } },
    ]),
  ]);
  const memberById = new Map(memberCounts.map((c) => [String(c._id), c.count]));
  const ctxById = new Map(contextCounts.map((c) => [String(c._id), c.count]));

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Administration" title="Organizations" description="Tenant inventory with aggregate counts only." />
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-white/[0.02]">
              {["Organization", "Slug", "Plan", "Members", "Shared context", "Created"].map((h) => (
                <th key={h} scope="col" className="px-4 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orgs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[0.75rem] text-tertiary">
                  No organizations yet.
                </td>
              </tr>
            ) : (
              orgs.map((org) => (
                <tr key={String(org._id)} className="border-b border-border last:border-0">
                  <td className="px-4 py-2.5 text-[0.75rem] text-primary">{org.name}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">{org.slug}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone="neutral" mono>{org.plan}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-secondary">{memberById.get(String(org._id)) ?? 0}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-secondary">{ctxById.get(String(org._id)) ?? 0}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">{formatDate(org.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
