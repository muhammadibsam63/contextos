import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Brain,
  Database,
  FileText,
  KeyRound,
  Network,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { ButtonLink } from "@/components/ui/button";
import { Badge, StatusDot } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getCurrentUser } from "@/lib/auth/session";
import { dashboardOverview } from "@/lib/services/metrics";
import { formatBytes, relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const overview = await dashboardOverview(user);

  const hasRecords = overview.contexts.total > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title={`Good to see you, ${user.name.split(" ")[0]}.`}
        description="Everything here is computed from records in your workspace — context, relationships, grants and access events."
        actions={
          <>
            <ButtonLink href="/app/contexts/new" size="sm">
              <Plus className="size-3.5" />
              New context
            </ButtonLink>
            <ButtonLink href="/app/intelligence" size="sm" variant="secondary">
              <Brain className="size-3.5" />
              Ask intelligence
            </ButtonLink>
          </>
        }
      />

      {!hasRecords && (
        <div className="grid gap-4 rounded-lg border border-accent/25 bg-accent/[0.035] p-5 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <StatusDot />
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-accent">Start here</p>
            </div>
            <h2 className="mt-3 text-lg tracking-tight text-primary">Your context layer is empty.</h2>
            <p className="mt-1.5 max-w-lg text-[0.8125rem] leading-relaxed text-secondary">
              Add a first record and the rest of the platform becomes observable: the graph gets nodes, retrieval
              has something to rank, and exchange can share it under a scope you control.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/app/contexts/new" size="sm">
                Create first context
                <ArrowRight className="size-3.5" />
              </ButtonLink>
              <ButtonLink href="/app/knowledge" size="sm" variant="secondary">
                Upload a document
              </ButtonLink>
            </div>
          </div>
          <ol className="space-y-2 self-center">
            {[
              "Create a context record",
              "Relate it to something else",
              "Issue a scoped API key",
              "Register an application",
            ].map((step, i) => (
              <li key={step} className="flex items-center gap-3 rounded-md border border-border bg-surface/60 px-3 py-2">
                <span className="font-mono text-[0.5625rem] text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[0.75rem] text-secondary">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <section aria-label="Workspace metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Context records"
          value={overview.contexts.active}
          hint={`${overview.contexts.archived} archived · ${overview.contexts.createdThisWeek} new this week`}
          icon={FileText}
          tone="accent"
        />
        <StatCard
          label="Relationships"
          value={overview.graph.relationships}
          hint={`${overview.graph.suggested} AI suggestion${overview.graph.suggested === 1 ? "" : "s"} awaiting review`}
          icon={Network}
        />
        <StatCard
          label="API surface"
          value={overview.api.keys}
          hint={`${overview.api.activeTokens} active app token${overview.api.activeTokens === 1 ? "" : "s"} · ${overview.api.requests7d} events 7d`}
          icon={KeyRound}
        />
        <StatCard
          label="Storage"
          value={overview.storage.bytes}
          format="bytes"
          hint={`${overview.storage.documents} document${overview.storage.documents === 1 ? "" : "s"} · ${formatBytes(overview.storage.bytes)} used`}
          icon={Database}
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <section className="panel overflow-hidden" aria-labelledby="recent-context">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 id="recent-context" className="text-[0.8125rem] font-medium text-primary">
              Recent context
            </h2>
            <Link href="/app/contexts" className="inline-flex items-center gap-1 text-[0.6875rem] text-secondary transition-colors hover:text-primary">
              All contexts <ArrowRight className="size-3" />
            </Link>
          </div>
          {overview.recentContexts.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={FileText}
                compact
                title="No records yet"
                description="Create a context record to see it here with its type, version and last update."
                action={
                  <ButtonLink href="/app/contexts/new" size="sm">
                    New context
                  </ButtonLink>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {overview.recentContexts.map((ctx) => (
                <li key={ctx.id}>
                  <Link
                    href={`/app/contexts/${ctx.id}`}
                    className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.025]"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-surface-elevated">
                      <FileText className="size-3.5 text-accent" strokeWidth={1.6} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8125rem] text-primary">{ctx.title}</p>
                      <p className="mt-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">
                        {ctx.type} · {relativeTime(ctx.updatedAt)}
                      </p>
                    </div>
                    <Badge tone={ctx.status === "active" ? "accent" : "muted"}>{ctx.status}</Badge>
                    <ArrowUpRight className="size-3.5 text-tertiary transition-colors group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="panel p-4" aria-labelledby="intelligence">
            <div className="flex items-center justify-between">
              <h2 id="intelligence" className="text-[0.8125rem] font-medium text-primary">
                Intelligence
              </h2>
              <Badge tone="neutral">This month</Badge>
            </div>
            <dl className="mt-4 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <dt className="text-[0.75rem] text-secondary">AI tokens used</dt>
                <dd className="font-mono text-[0.75rem] text-primary">{overview.ai.tokensThisMonth.toLocaleString()}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-[0.75rem] text-secondary">Assistant messages</dt>
                <dd className="font-mono text-[0.75rem] text-primary">{overview.ai.messages.toLocaleString()}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-[0.75rem] text-secondary">Connected integrations</dt>
                <dd className="font-mono text-[0.75rem] text-primary">{overview.integrations.connected}</dd>
              </div>
            </dl>
            <Link
              href="/app/intelligence"
              className="mt-4 inline-flex items-center gap-1.5 text-[0.6875rem] text-accent transition-opacity hover:opacity-80"
            >
              <Sparkles className="size-3" /> Open intelligence
            </Link>
          </section>

          <section className="panel p-4" aria-labelledby="security">
            <div className="flex items-center justify-between">
              <h2 id="security" className="text-[0.8125rem] font-medium text-primary">
                Security
              </h2>
              <ShieldCheck className="size-3.5 text-tertiary" />
            </div>
            <dl className="mt-4 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <dt className="text-[0.75rem] text-secondary">Access events (7d)</dt>
                <dd className="font-mono text-[0.75rem] text-primary">{overview.security.events7d}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-[0.75rem] text-secondary">Failed sign-ins (7d)</dt>
                <dd className="font-mono text-[0.75rem] text-primary">{overview.security.failedLogins7d}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-[0.75rem] text-secondary">Organizations</dt>
                <dd className="font-mono text-[0.75rem] text-primary">{overview.organizations.count}</dd>
              </div>
            </dl>
            <Link
              href="/app/activity"
              className="mt-4 inline-flex items-center gap-1.5 text-[0.6875rem] text-secondary transition-colors hover:text-primary"
            >
              <Activity className="size-3" /> View activity log
            </Link>
          </section>
        </div>
      </div>

      <section className="panel overflow-hidden" aria-labelledby="recent-activity">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 id="recent-activity" className="text-[0.8125rem] font-medium text-primary">
            Recent activity
          </h2>
          <Link href="/app/activity" className="text-[0.6875rem] text-secondary transition-colors hover:text-primary">
            Full log
          </Link>
        </div>
        {overview.recentActivity.length === 0 ? (
          <p className="p-6 text-center text-[0.8125rem] text-tertiary">
            No activity recorded yet. Actions you take will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {overview.recentActivity.map((event) => (
              <li key={event.id} className="flex items-center gap-3 px-4 py-2.5">
                <span
                  className={`size-1.5 rounded-full ${
                    event.status === "success" ? "bg-accent" : event.status === "denied" ? "bg-warning" : "bg-danger"
                  }`}
                />
                <code className="font-mono text-[0.6875rem] text-secondary">{event.action}</code>
                <span className="ml-auto font-mono text-[0.5625rem] text-tertiary">{relativeTime(event.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
