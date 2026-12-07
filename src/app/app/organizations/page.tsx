import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { OrganizationManager, type OrganizationView } from "@/components/app/organization-manager";
import { getCurrentUser } from "@/lib/auth/session";
import { listMembers, listMemberships } from "@/lib/services/organization";

export const metadata: Metadata = { title: "Organizations" };
export const dynamic = "force-dynamic";

export default async function OrganizationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const memberships = await listMemberships(user.id).catch(() => []);

  const organizations: OrganizationView[] = await Promise.all(
    memberships.map(async (m) => {
      const members = await listMembers(m.organization.id).catch(() => []);
      return {
        id: m.organization.id,
        name: m.organization.name,
        slug: m.organization.slug,
        role: m.role,
        plan: m.organization.plan,
        memberCount: members.length,
        createdAt: m.organization.createdAt,
        members: members.map((mem) => ({
          id: mem.id,
          name: mem.name,
          email: mem.email,
          role: mem.role,
          status: mem.status,
        })),
      };
    }),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Multi-tenant"
        title="Organizations"
        description="Shared workspaces with server-enforced roles. Organization visibility never exposes private records — including to administrators."
      />
      <OrganizationManager initial={organizations} />
      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Role capabilities</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                {["Capability", "Viewer", "Member", "Admin", "Owner"].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-4 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Read organization context", true, true, true, true],
                ["Create own context", true, true, true, true],
                ["Edit shared context", false, false, true, true],
                ["Add or remove members", false, false, true, true],
                ["Delete the organization", false, false, false, false],
              ].map(([label, ...flags]) => (
                <tr key={String(label)} className="border-b border-border last:border-0">
                  <td className="py-2 pr-4 text-[0.75rem] text-secondary">{label as string}</td>
                  {flags.map((flag, i) => (
                    <td key={i} className="py-2 pr-4 font-mono text-[0.625rem] text-tertiary">
                      {flag ? <span className="text-accent">yes</span> : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-tertiary">
          Organization deletion is intentionally not exposed in this build; it requires an operator action.
        </p>
      </div>
    </div>
  );
}
