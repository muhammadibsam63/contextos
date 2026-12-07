import type { Metadata } from "next";
import Link from "next/link";
import { History } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getCurrentUser } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { Context, ContextVersion } from "@/lib/models/context";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "History" };
export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  await connectDB();

  const owned = await Context.find({ ownerId: user.id }).select("_id title").lean();
  const titles = new Map(owned.map((c) => [String(c._id), c.title]));
  const versions = await ContextVersion.find({ contextId: { $in: owned.map((c) => c._id) } })
    .sort({ createdAt: -1 })
    .limit(80)
    .lean();

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Version control"
        title="History"
        description="Every update writes an immutable version snapshot. Open a record to compare or restore one."
        actions={<Badge tone="neutral" mono>{versions.length} versions</Badge>}
      />

      {versions.length === 0 ? (
        <EmptyState
          icon={History}
          title="No versions recorded"
          description="Create or edit a context record and its previous state is stored here with the change note and author."
          action={
            <Link href="/app/contexts/new" className="rounded-md border border-border px-3 py-1.5 text-[0.75rem] text-secondary hover:text-primary">
              New context
            </Link>
          }
        />
      ) : (
        <ol className="relative space-y-2 border-l border-border pl-4">
          {versions.map((version) => (
            <li key={String(version._id)} className="relative">
              <span className="absolute -left-[1.32rem] top-3 size-1.5 rounded-full bg-accent" />
              <div className="panel px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/app/contexts/${String(version.contextId)}`}
                    className="text-[0.8125rem] text-primary hover:text-accent"
                  >
                    {titles.get(String(version.contextId)) ?? version.title}
                  </Link>
                  <Badge tone="neutral" mono>
                    v{version.version}
                  </Badge>
                </div>
                <p className="mt-1 text-[0.75rem] text-secondary">
                  {version.changeNote || "No change note"}
                </p>
                <p className="mt-1 font-mono text-[0.5625rem] text-tertiary">
                  {version.title} · {relativeTime(version.createdAt)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
