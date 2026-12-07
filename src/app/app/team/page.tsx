import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { listMembers, listMemberships } from "@/lib/services/organization";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Team" };
export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const memberships = await listMemberships(user.id).catch(() => []);
  const teams = await Promise.all(
    memberships.map(async (membership) => ({
      membership,
      members: await listMembers(membership.organization.id).catch(() => []),
    })),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Collaboration"
        title="Team"
        description="Members of the organizations you belong to. Roles are enforced server-side on every request."
        actions={
          <Link href="/app/organizations" className="rounded-md border border-border px-3 py-1.5 text-[0.75rem] text-secondary hover:text-primary">
            Manage organizations
          </Link>
        }
      />

      {teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No shared workspace yet"
          description="Create an organization to invite collaborators. Personal records stay private unless you attach them to the organization."
          action={
            <Link href="/app/organizations" className="rounded-md border border-border px-3 py-1.5 text-[0.75rem] text-secondary hover:text-primary">
              Create organization
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {teams.map(({ membership, members }) => (
            <section key={membership.organization.id} className="panel overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <p className="text-[0.875rem] text-primary">{membership.organization.name}</p>
                  <p className="font-mono text-[0.5625rem] text-tertiary">{membership.organization.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral" mono>{membership.role}</Badge>
                  <Badge tone="accent" mono>{members.length} member{members.length === 1 ? "" : "s"}</Badge>
                </div>
              </div>
              <ul className="divide-y divide-border">
                {members.map((member) => (
                  <li key={member.id} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8125rem] text-primary">{member.name}</p>
                      <p className="font-mono text-[0.5625rem] text-tertiary">{member.email}</p>
                    </div>
                    <Badge tone="neutral" mono>{member.role}</Badge>
                    <Badge tone={member.status === "active" ? "accent" : "warning"}>{member.status}</Badge>
                    <span className="hidden font-mono text-[0.5rem] text-tertiary sm:block">
                      {relativeTime(member.joinedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
