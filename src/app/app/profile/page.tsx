import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { ProfileForm } from "@/components/app/profile-form";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { listSessions } from "@/lib/services/user";
import { formatDate, initials, relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const sessions = await listSessions(user.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Your identity as it appears across the workspace and to authorized applications."
      />

      <section className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="grid size-14 shrink-0 place-items-center rounded-full border border-accent/30 bg-accent/10 font-mono text-lg text-accent">
          {initials(user.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-lg tracking-tight text-primary">{user.name}</p>
          <p className="font-mono text-[0.6875rem] text-tertiary">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="accent" mono>{user.plan}</Badge>
            <Badge tone="neutral" mono>{user.role}</Badge>
            {user.onboardedAt && <Badge tone="muted" mono>onboarded {formatDate(user.onboardedAt)}</Badge>}
          </div>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="text-[0.875rem] font-medium text-primary">Details</h2>
        <div className="mt-4">
          <ProfileForm name={user.name} email={user.email} />
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="text-[0.875rem] font-medium text-primary">Active sessions</h2>
          <Link href="/app/settings" className="text-[0.6875rem] text-secondary hover:text-primary">
            Manage in settings
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {sessions.map((session) => (
            <li key={session.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.75rem] text-primary">
                  {session.userAgent ? session.userAgent.split(")")[0]?.slice(0, 60) : "Unknown client"}
                </p>
                <p className="font-mono text-[0.5625rem] text-tertiary">
                  {session.ip ?? "local"} · created {relativeTime(session.createdAt)}
                </p>
              </div>
              {session.current && <Badge tone="accent">current</Badge>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
