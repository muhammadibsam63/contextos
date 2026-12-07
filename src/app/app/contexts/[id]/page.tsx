import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ContextDetailActions } from "@/components/app/context-detail-actions";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { getContext, listVersions } from "@/lib/services/context";
import { neighbours } from "@/lib/services/retrieval";
import { listMemberships } from "@/lib/services/organization";
import { formatDate, relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) return { title: "Context" };
  const { id } = await params;
  try {
    const ctx = await getContext(actorFromSession(user), id);
    return { title: ctx.title };
  } catch {
    return { title: "Context" };
  }
}

export default async function ContextDetailPage({ params }: Params) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { id } = await params;
  const actor = actorFromSession(user);

  let ctx;
  try {
    ctx = await getContext(actor, id);
  } catch {
    notFound();
  }

  const [versions, related, memberships] = await Promise.all([
    listVersions(actor, id).catch(() => []),
    neighbours(actor, id).catch(() => []),
    listMemberships(user.id).catch(() => []),
  ]);
  const organizations = memberships.map((m) => ({ id: m.organization.id, name: m.organization.name }));

  return (
    <div className="space-y-5">
      <Link href="/app/contexts" className="inline-flex items-center gap-1.5 text-[0.75rem] text-secondary transition-colors hover:text-primary">
        <ArrowLeft className="size-3.5" /> Back to contexts
      </Link>

      <PageHeader
        eyebrow={`${ctx.type} · v${ctx.version}`}
        title={ctx.title}
        description={ctx.description || "No description."}
        actions={<ContextDetailActions context={ctx} organizations={organizations} versions={versions} related={related} />}
      />

      <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <section className="panel overflow-hidden" aria-labelledby="context-body">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <h2 id="context-body" className="text-[0.75rem] font-medium text-primary">
              Content
            </h2>
            <div className="flex items-center gap-2">
              <Badge tone={ctx.visibility === "private" ? "neutral" : ctx.visibility === "exchange" ? "accent" : "info"}>
                {ctx.visibility}
              </Badge>
              {ctx.status === "archived" && <Badge tone="warning">archived</Badge>}
            </div>
          </div>
          <div className="p-4">
            {ctx.content.trim() ? (
              <pre className="max-h-[560px] overflow-auto whitespace-pre-wrap break-words font-sans text-[0.8125rem] leading-relaxed text-secondary">
                {ctx.content}
              </pre>
            ) : (
              <p className="text-[0.8125rem] text-tertiary">This record has no content yet. Edit it to add substance.</p>
            )}
          </div>
        </section>

        <div className="space-y-4">
          <section className="panel p-4" aria-labelledby="context-meta">
            <h2 id="context-meta" className="text-[0.75rem] font-medium text-primary">
              Record
            </h2>
            <dl className="mt-3 space-y-2.5">
              {[
                ["Owner", ctx.access === "owner" ? "You" : "Another member"],
                ["Organization", ctx.organizationId ? organizations.find((o) => o.id === ctx.organizationId)?.name ?? "Organization" : "—"],
                ["Version", `v${ctx.version}`],
                ["Created", formatDate(ctx.createdAt)],
                ["Updated", relativeTime(ctx.updatedAt)],
                ["Access", ctx.access],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">{k}</dt>
                  <dd className="text-right text-[0.75rem] text-secondary">{v}</dd>
                </div>
              ))}
            </dl>
            {ctx.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1 border-t border-border pt-3">
                {ctx.tags.map((tag) => (
                  <span key={tag} className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.5625rem] text-tertiary">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {ctx.visibility === "private" && (
              <p className="mt-3 flex items-start gap-1.5 border-t border-border pt-3 text-[0.6875rem] leading-relaxed text-tertiary">
                <Lock className="mt-0.5 size-3 shrink-0" />
                Private records are excluded from organization queries, including for administrators.
              </p>
            )}
          </section>

          <section className="panel overflow-hidden" aria-labelledby="context-versions">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <h2 id="context-versions" className="text-[0.75rem] font-medium text-primary">
                Versions
              </h2>
              <span className="font-mono text-[0.5625rem] text-tertiary">{versions.length}</span>
            </div>
            {versions.length === 0 ? (
              <p className="p-4 text-[0.75rem] text-tertiary">No versions recorded.</p>
            ) : (
              <ul className="max-h-64 divide-y divide-border overflow-y-auto">
                {versions.map((v) => (
                  <li key={v.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="font-mono text-[0.6875rem] text-primary">v{v.version}</p>
                      <p className="truncate text-[0.6875rem] text-tertiary">{v.changeNote ?? "Edited"}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[0.5625rem] text-tertiary">{relativeTime(v.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel overflow-hidden" aria-labelledby="context-related">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <h2 id="context-related" className="text-[0.75rem] font-medium text-primary">
                Relationships
              </h2>
              <Link href="/app/graph" className="text-[0.625rem] text-secondary transition-colors hover:text-primary">
                Open graph
              </Link>
            </div>
            {related.length === 0 ? (
              <p className="p-4 text-[0.75rem] leading-relaxed text-tertiary">
                No relationships yet. Open the graph to connect this record to another.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {related.map((rel) => (
                  <li key={rel.id} className="px-4 py-2.5">
                    <Link href={`/app/contexts/${rel.contextId}`} className="text-[0.75rem] text-primary hover:text-accent">
                      {rel.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[0.5625rem] uppercase tracking-wide text-tertiary">
                      {rel.type} · {rel.source === "ai_suggested" ? `suggested (${rel.confidence ?? "—"})` : "confirmed"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
