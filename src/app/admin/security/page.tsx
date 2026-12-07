import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, ShieldCheck, UserX } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ActivityLog } from "@/lib/models/activity";
import { Session } from "@/lib/models/user";
import { AccessToken, Consent } from "@/lib/models/exchange";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Security" };
export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  await connectDB();
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);

  const [denied, failures, failedLogins, sessions, tokens, consents, recentDenied] = await Promise.all([
    ActivityLog.countDocuments({ status: "denied", createdAt: { $gte: weekAgo } }),
    ActivityLog.countDocuments({ status: "failure", createdAt: { $gte: weekAgo } }),
    ActivityLog.countDocuments({ action: "auth.login", status: "failure", createdAt: { $gte: weekAgo } }),
    Session.countDocuments({ revokedAt: null, expiresAt: { $gt: new Date() } }),
    AccessToken.countDocuments({ revokedAt: null, expiresAt: { $gt: new Date() } }),
    Consent.countDocuments({ revokedAt: null }),
    ActivityLog.find({ status: { $in: ["denied", "failure"] } }).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Security"
        description="Access denials, credential failures and live session counts. This view contains identifiers and actions only — never context content."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Denied requests (7d)" value={denied} hint="Authorization failures" icon={ShieldAlert} tone="accent" />
        <StatCard label="Failed operations (7d)" value={failures} hint="Errors and rejected actions" icon={ShieldAlert} />
        <StatCard label="Failed sign-ins (7d)" value={failedLogins} hint="Invalid credentials or throttled" icon={UserX} />
        <StatCard label="Active sessions" value={sessions} hint={`${tokens} app tokens · ${consents} consents`} icon={ShieldCheck} />
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <div className="border-b border-border bg-white/[0.02] px-4 py-2.5">
          <h2 className="text-[0.8125rem] font-medium text-primary">Recent denials and failures</h2>
        </div>
        <ul className="divide-y divide-border">
          {recentDenied.length === 0 ? (
            <li className="px-4 py-6 text-center text-[0.75rem] text-tertiary">No denials or failures recorded.</li>
          ) : (
            recentDenied.map((row) => (
              <li key={String(row._id)} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                <Badge tone={row.status === "denied" ? "warning" : "danger"}>{row.status}</Badge>
                <code className="font-mono text-[0.6875rem] text-secondary">{row.action}</code>
                <span className="truncate font-mono text-[0.5625rem] text-tertiary">
                  {row.actorLabel ?? row.ip ?? "unknown"}
                </span>
                <span className="ml-auto font-mono text-[0.5625rem] text-tertiary">{relativeTime(row.createdAt)}</span>
              </li>
            ))
          )}
        </ul>
      </div>

      <p className="text-[0.6875rem] leading-relaxed text-tertiary">
        Administrators cannot read private context records or decrypted integration credentials. Security review is
        limited to metadata, counts and audit identifiers by design.
      </p>
    </div>
  );
}
