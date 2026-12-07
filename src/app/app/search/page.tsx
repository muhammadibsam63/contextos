import type { Metadata } from "next";
import Link from "next/link";
import { Search as SearchIcon, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { retrieve } from "@/lib/services/retrieval";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; mode?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const mode = params.mode === "keyword" || params.mode === "semantic" ? params.mode : "hybrid";

  const actor = actorFromSession(user);
  const result = query ? await retrieve(actor, query, { limit: 20, mode, expandGraph: true }) : null;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Retrieval"
        title="Search"
        description="Candidates are drawn only from records you can already read, then ranked by keyword, semantic and graph signals."
      />

      <form action="/app/search" method="get" className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-tertiary" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Search your context…"
            className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-3 text-[0.8125rem] text-primary outline-none focus:border-accent/60"
          />
        </div>
        <select
          name="mode"
          defaultValue={mode}
          className="h-10 rounded-md border border-border bg-surface px-3 text-[0.75rem] text-secondary outline-none focus:border-accent/60"
        >
          <option value="hybrid">Hybrid</option>
          <option value="keyword">Keyword</option>
          <option value="semantic">Semantic</option>
        </select>
        <Button type="submit" size="sm" className="h-10">
          Search
        </Button>
      </form>

      {!result ? (
        <EmptyState
          icon={SearchIcon}
          title="Search across everything you own"
          description="Try a topic, a person, a project name or a phrase. Results include the score signals so you can see why a record ranked."
        />
      ) : result.results.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={`No matches for “${result.query}”`}
          description={`Scanned ${result.candidates} candidate records (${result.authorized} authorized). Try broader terms or keyword mode.`}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">
            <Badge tone="accent">{result.results.length} results</Badge>
            <span>{result.candidates} candidates</span>
            <span>·</span>
            <span>{result.authorized} authorized</span>
            <span>·</span>
            <span>{result.vectorIndexUsed ? "vector index" : "in-app vectors"}</span>
          </div>
          <ul className="space-y-2">
            {result.results.map((hit) => (
              <li key={hit.id} className="panel p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/app/contexts/${hit.id}`} className="text-[0.875rem] text-primary hover:text-accent">
                      {hit.title}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-[0.75rem] leading-relaxed text-secondary">{hit.snippet}</p>
                  </div>
                  <span className="font-mono text-[0.5625rem] text-accent">{(hit.score * 100).toFixed(0)}%</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[0.5rem] uppercase tracking-wide text-tertiary">
                  <span>{hit.type}</span>
                  <span>·</span>
                  <span>kw {hit.signals.keyword.toFixed(2)}</span>
                  <span>·</span>
                  <span>sem {hit.signals.semantic.toFixed(2)}</span>
                  <span>·</span>
                  <span>graph {hit.signals.graph.toFixed(2)}</span>
                  <span>·</span>
                  <span>{relativeTime(hit.updatedAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
