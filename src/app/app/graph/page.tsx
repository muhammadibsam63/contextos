import type { Metadata } from "next";
import { Network, Plus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { GraphCanvas } from "@/components/app/graph-canvas";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { getGraph } from "@/lib/services/graph";

export const metadata: Metadata = { title: "Context graph" };
export const dynamic = "force-dynamic";

export default async function GraphPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const graph = await getGraph(actorFromSession(user), { includeSuggestions: true });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Context graph"
        title="Relationships"
        description="Every node is a record you are allowed to read. Every edge has an owner, a type and a provenance state."
        actions={
          <ButtonLink href="/app/contexts/new" size="sm" variant="secondary">
            <Plus className="size-3.5" /> New context
          </ButtonLink>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent" mono>
          {graph.nodes.length} nodes
        </Badge>
        <Badge tone="neutral" mono>
          {graph.edges.filter((e) => e.status === "confirmed").length} confirmed edges
        </Badge>
        <Badge tone="warning" mono>
          {graph.edges.filter((e) => e.status === "suggested").length} suggested
        </Badge>
        {graph.truncated && <Badge tone="muted">Showing the most recent 300 records</Badge>}
        <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[0.5625rem] text-tertiary">
          <Network className="size-3" /> GROUNDED IN PERSISTED RECORDS
        </span>
      </div>

      <GraphCanvas nodes={graph.nodes} edges={graph.edges} />

      <p className="text-[0.6875rem] leading-relaxed text-tertiary">
        Suggested edges are labelled <span className="text-warning">AI_SUGGESTED</span> and dashed. They never appear as
        verified relationships until you accept them; rejecting one records the decision and removes it from the graph.
      </p>
    </div>
  );
}
