import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { GrantList, type GrantRow } from "@/components/app/grant-list";
import { getCurrentUser } from "@/lib/auth/session";
import { listGrants } from "@/lib/services/permission";
import { connectDB } from "@/lib/db";
import { Application } from "@/lib/models/exchange";
import { Context } from "@/lib/models/context";

export const metadata: Metadata = { title: "Permissions" };
export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  await connectDB();

  const grants = await listGrants(user.id);
  const appIds = grants.filter((g) => g.subjectType === "application").map((g) => g.subjectId);
  const contextIds = grants.map((g) => g.resourceId);

  const [apps, contexts] = await Promise.all([
    Application.find({ _id: { $in: appIds } }).select("name").lean(),
    Context.find({ _id: { $in: contextIds } }).select("title").lean(),
  ]);
  const appById = new Map(apps.map((a) => [String(a._id), a.name]));
  const ctxById = new Map(contexts.map((c) => [String(c._id), c.title]));

  const rows: GrantRow[] = grants.map((g) => ({
    id: String(g._id),
    subjectType: g.subjectType,
    subjectLabel:
      g.subjectType === "application"
        ? appById.get(String(g.subjectId)) ?? "Application"
        : g.subjectType === "organization"
          ? "Organization members"
          : "A CONTEXTOS user",
    resourceTitle: ctxById.get(String(g.resourceId)) ?? "Deleted record",
    resourceId: String(g.resourceId),
    resourceType: g.resourceType,
    actions: g.actions,
    expiresAt: g.expiresAt ? g.expiresAt.toISOString() : null,
    createdAt: g.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Governance"
        title="Permissions"
        description="Every explicit grant outside your own account. Removing one takes effect on the next request — there is no cached access."
      />
      <GrantList initial={rows} />
      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Authorization model</p>
        <ul className="mt-2 space-y-1.5 text-[0.75rem] leading-relaxed text-secondary">
          <li>· Absence of a grant means deny. There is no implicit public or organization-wide access.</li>
          <li>· Application tokens also require a grant — a scope alone never returns a record.</li>
          <li>· Organization context is readable by members when visibility is organization, never when private.</li>
          <li>· Expired or revoked grants are excluded at query time, not filtered after retrieval.</li>
        </ul>
      </div>
    </div>
  );
}
