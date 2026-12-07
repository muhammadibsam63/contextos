import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Plus, Upload } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ContextFilters } from "@/components/app/context-filters";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { listContexts } from "@/lib/services/context";
import { CONTEXT_TYPES } from "@/lib/domain";
import { relativeTime, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "Contexts" };
export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  type?: string;
  status?: string;
  sort?: string;
  page?: string;
  tag?: string;
};

export default async function ContextsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  const actor = actorFromSession(user);

  const page = Number(params.page ?? "1");
  const result = await listContexts(actor, {
    q: params.q,
    type: CONTEXT_TYPES.includes(params.type as never) ? (params.type as (typeof CONTEXT_TYPES)[number]) : undefined,
    status: params.status === "archived" || params.status === "all" ? params.status : "active",
    sort: params.sort === "created" || params.sort === "title" ? params.sort : "updated",
    tag: params.tag,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: 12,
  });

  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);
  if (params.sort) query.set("sort", params.sort);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Context core"
        title="Contexts"
        description="The records everything else is built from. Every edit creates an immutable version you can restore."
        actions={
          <>
            <ButtonLink href="/app/knowledge" size="sm" variant="secondary">
              <Upload className="size-3.5" />
              Import document
            </ButtonLink>
            <ButtonLink href="/app/contexts/new" size="sm">
              <Plus className="size-3.5" />
              New context
            </ButtonLink>
          </>
        }
      />

      <ContextFilters />

      <div className="flex items-center justify-between">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-tertiary">
          {result.total} record{result.total === 1 ? "" : "s"}
          {params.q ? ` matching “${params.q}”` : ""}
        </p>
        {result.total > 0 && (
          <p className="font-mono text-[0.625rem] text-tertiary">
            PAGE {result.page} / {Math.max(1, Math.ceil(result.total / result.pageSize))}
          </p>
        )}
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={params.q ? "No records match this filter" : "No context records yet"}
          description={
            params.q
              ? "Try a broader query, or clear the type and status filters."
              : "A context record is a typed, versioned unit of knowledge: a decision, a document summary, a project brief or a preference."
          }
          action={
            <>
              <ButtonLink href="/app/contexts/new" size="sm">
                <Plus className="size-3.5" /> New context
              </ButtonLink>
              {params.q && (
                <ButtonLink href="/app/contexts" size="sm" variant="secondary">
                  Clear search
                </ButtonLink>
              )}
            </>
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {result.items.map((ctx) => (
            <li key={ctx.id}>
              <Link
                href={`/app/contexts/${ctx.id}`}
                className="group flex h-full flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/30 hover:bg-surface-elevated"
              >
                <div className="flex items-start justify-between gap-2">
                  <Badge tone="neutral">{ctx.type}</Badge>
                  <span className="font-mono text-[0.5625rem] text-tertiary">v{ctx.version}</span>
                </div>
                <h2 className="mt-3 line-clamp-2 text-[0.875rem] font-medium leading-snug text-primary">{ctx.title}</h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-[0.75rem] leading-relaxed text-secondary">
                  {ctx.description || truncate(ctx.content, 120) || "No description"}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {ctx.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.5625rem] text-tertiary">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <span className="font-mono text-[0.5625rem] text-tertiary">{relativeTime(ctx.updatedAt)}</span>
                  {ctx.status === "archived" ? (
                    <Badge tone="muted">archived</Badge>
                  ) : (
                    <ArrowRight className="size-3.5 text-tertiary transition-colors group-hover:text-accent" />
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result.total > result.pageSize && (
        <div className="flex items-center justify-center gap-2 pt-2">
          {result.page > 1 && (
            <ButtonLink
              href={`/app/contexts?${new URLSearchParams({ ...Object.fromEntries(query), page: String(result.page - 1) }).toString()}`}
              variant="secondary"
              size="sm"
            >
              Previous
            </ButtonLink>
          )}
          {result.hasMore && (
            <ButtonLink
              href={`/app/contexts?${new URLSearchParams({ ...Object.fromEntries(query), page: String(result.page + 1) }).toString()}`}
              variant="secondary"
              size="sm"
            >
              Next page
            </ButtonLink>
          )}
        </div>
      )}
    </div>
  );
}
