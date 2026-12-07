"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowUpRight, Check, GitBranch, Link2, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { EDGE_TYPES } from "@/lib/domain";
import { cn } from "@/lib/utils";

export interface GraphDataNode {
  id: string;
  kind: string;
  label: string;
  subtitle: string | null;
  contextType?: string;
  href: string | null;
}

export interface GraphDataEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  sourceKind: "user" | "ai_suggested";
  status: "confirmed" | "suggested" | "rejected";
  confidence: number | null;
}

type ContextNode = Node<{ label: string; kind: string; subtitle: string | null; contextType?: string }>;

function ContextNodeView({ data, selected }: NodeProps<ContextNode>) {
  return (
    <div
      className={cn(
        "w-[190px] rounded-md border bg-surface px-3 py-2.5 shadow-md transition-colors",
        selected ? "border-accent" : "border-border hover:border-border-strong",
      )}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-accent">
          {data.contextType ?? data.kind}
        </span>
        <span className="size-1.5 rounded-full bg-accent/70" />
      </div>
      <p className="mt-1 line-clamp-2 text-[0.75rem] font-medium leading-snug text-primary">{data.label}</p>
      {data.subtitle && (
        <p className="mt-0.5 line-clamp-1 text-[0.625rem] leading-relaxed text-tertiary">{data.subtitle}</p>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = { contextNode: ContextNodeView };

function layout(nodes: GraphDataNode[], edges: GraphDataEdge[]): ContextNode[] {
  // deterministic radial layout: degree-weighted rings, no physics dependency
  const degree = new Map<string, number>();
  for (const e of edges) {
    degree.set(e.source, (degree.get(e.source) ?? 0) + 1);
    degree.set(e.target, (degree.get(e.target) ?? 0) + 1);
  }
  const sorted = [...nodes].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0));
  const center = sorted.slice(0, 4);
  const outer = sorted.slice(4);
  const positions = new Map<string, { x: number; y: number }>();

  center.forEach((n, i) => {
    const angle = (i / Math.max(center.length, 1)) * Math.PI * 2;
    const radius = center.length === 1 ? 0 : 150;
    positions.set(n.id, { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
  });
  outer.forEach((n, i) => {
    const angle = (i / Math.max(outer.length, 1)) * Math.PI * 2;
    const ring = 330 + (i % 2) * 130;
    positions.set(n.id, { x: Math.cos(angle) * ring, y: Math.sin(angle) * ring });
  });

  return nodes.map((n) => ({
    id: n.id,
    type: "contextNode",
    position: positions.get(n.id) ?? { x: 0, y: 0 },
    data: { label: n.label, kind: n.kind, subtitle: n.subtitle, contextType: n.contextType },
  }));
}

function CanvasInner({ nodes: rawNodes, edges: rawEdges }: { nodes: GraphDataNode[]; edges: GraphDataEdge[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const { fitView } = useReactFlow();
  const [selected, setSelected] = React.useState<string | null>(null);
  const [includeSuggestions, setIncludeSuggestions] = React.useState(false);
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [linkType, setLinkType] = React.useState("RELATED_TO");
  const [target, setTarget] = React.useState("");
  const [pending, setPending] = React.useState<string | null>(null);

  const filteredEdges = rawEdges.filter((e) =>
    includeSuggestions ? e.status !== "rejected" : e.status === "confirmed",
  );
  const visibleIds = new Set<string>();
  for (const e of filteredEdges) {
    visibleIds.add(e.source);
    visibleIds.add(e.target);
  }
  const visibleNodes = rawNodes.filter((n) => visibleIds.has(n.id) || rawNodes.length < 40);

  const nodes = React.useMemo(() => layout(visibleNodes, filteredEdges), [visibleNodes, filteredEdges]);
  const edges: Edge[] = React.useMemo(
    () =>
      filteredEdges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.type,
        animated: e.status === "suggested",
        style: {
          stroke: e.status === "suggested" ? "rgba(232,196,104,0.55)" : "rgba(255,121,57,0.32)",
          strokeWidth: 1,
          strokeDasharray: e.status === "suggested" ? "4 4" : undefined,
        },
        labelStyle: { fill: "#6B7873", fontSize: 8, fontFamily: "monospace" },
        labelBgStyle: { fill: "#101418", fillOpacity: 0.9 },
      })),
    [filteredEdges],
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => fitView({ padding: 0.22, duration: 500 }), 120);
    return () => window.clearTimeout(timer);
  }, [fitView, nodes.length]);

  const selectedNode = rawNodes.find((n) => n.id === selected) ?? null;

  const link = async () => {
    if (!selected || !target) return;
    setPending("link");
    try {
      await apiFetch("/api/v1/relationships", {
        method: "POST",
        json: { fromId: selected, toId: target, type: linkType },
      });
      toast({ title: "Relationship created", description: `${linkType} confirmed.`, tone: "success" });
      setLinkOpen(false);
      setTarget("");
      router.refresh();
    } catch (err) {
      toast({ title: "Could not create relationship", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const decide = async (edgeId: string, decision: "accept" | "reject") => {
    setPending(edgeId);
    try {
      await apiFetch(`/api/v1/relationships/${edgeId}`, { method: "PATCH", json: { decision } });
      toast({ title: decision === "accept" ? "Suggestion accepted" : "Suggestion rejected", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Decision failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const suggestions = rawEdges.filter((e) => e.status === "suggested");

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
      <div className="relative h-[520px] overflow-hidden rounded-lg border border-border bg-bg">
        {rawNodes.length === 0 ? (
          <div className="grid h-full place-items-center p-6 text-center">
            <div>
              <GitBranch className="mx-auto size-6 text-tertiary" />
              <p className="mt-3 text-[0.875rem] text-primary">The graph is empty</p>
              <p className="mt-1 max-w-xs text-[0.75rem] leading-relaxed text-secondary">
                Create at least two context records and connect them to build your first graph.
              </p>
              <Button size="sm" className="mt-4" onClick={() => router.push("/app/contexts/new")}>
                New context
              </Button>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => setSelected(node.id)}
            onPaneClick={() => setSelected(null)}
            fitView
            minZoom={0.3}
            maxZoom={1.8}
            proOptions={{ hideAttribution: true }}
            nodesDraggable
            nodesConnectable={false}
            elementsSelectable
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.06)" />
            <Controls showInteractive={false} />
            <MiniMap
              pannable
              zoomable
              nodeColor={() => "#FF5722"}
              maskColor="rgba(8,10,12,0.7)"
              style={{ width: 110, height: 78 }}
            />
          </ReactFlow>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-md border border-border bg-bg/85 px-2 py-1.5 backdrop-blur">
          <label className="flex cursor-pointer items-center gap-1.5 font-mono text-[0.5625rem] uppercase tracking-wide text-tertiary">
            <input
              type="checkbox"
              checked={includeSuggestions}
              onChange={(e) => setIncludeSuggestions(e.target.checked)}
              className="size-3 accent-[#FF5722]"
            />
            Show AI suggestions
          </label>
        </div>
      </div>

      <div className="space-y-3">
        {selectedNode ? (
          <div className="rounded-lg border border-accent/25 bg-surface p-4">
            <div className="flex items-center justify-between">
              <Badge tone="accent" mono>
                {selectedNode.contextType ?? selectedNode.kind}
              </Badge>
              <button onClick={() => setSelected(null)} aria-label="Clear selection" className="text-tertiary hover:text-primary">
                <X className="size-3.5" />
              </button>
            </div>
            <p className="mt-2 text-[0.875rem] leading-snug text-primary">{selectedNode.label}</p>
            {selectedNode.subtitle && (
              <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">{selectedNode.subtitle}</p>
            )}
            <div className="mt-4 space-y-2">
              {selectedNode.href && (
                <Button size="sm" variant="secondary" className="w-full" onClick={() => router.push(selectedNode.href!)}>
                  Open record <ArrowUpRight className="size-3" />
                </Button>
              )}
              <Button size="sm" variant="outline" className="w-full" onClick={() => setLinkOpen(true)}>
                <Link2 className="size-3" /> Relate to…
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-surface p-4">
            <p className="text-[0.8125rem] font-medium text-primary">Inspect the graph</p>
            <p className="mt-1.5 text-[0.75rem] leading-relaxed text-secondary">
              Select a node to open its record or create a relationship. Drag to rearrange; scroll to zoom.
            </p>
            <p className="mt-3 font-mono text-[0.5625rem] text-tertiary">
              {rawNodes.length} NODES · {rawEdges.length} EDGES
            </p>
          </div>
        )}

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-[0.8125rem] font-medium text-primary">AI suggestions</p>
            <span className="font-mono text-[0.5625rem] text-tertiary">{suggestions.length}</span>
          </div>
          {suggestions.length === 0 ? (
            <p className="mt-1.5 text-[0.75rem] leading-relaxed text-tertiary">
              None pending. Open a context and run “Suggest” to analyse similarity.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {suggestions.map((s) => (
                <li key={s.id} className="rounded border border-warning/25 bg-warning/[0.05] p-2.5">
                  <p className="font-mono text-[0.5625rem] text-warning">
                    {s.type} · {s.confidence ?? "—"}
                  </p>
                  <p className="mt-1 text-[0.6875rem] leading-relaxed text-secondary">
                    {rawNodes.find((n) => n.id === s.source)?.label ?? "?"} →{" "}
                    {rawNodes.find((n) => n.id === s.target)?.label ?? "?"}
                  </p>
                  <div className="mt-2 flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2"
                      onClick={() => decide(s.id, "reject")}
                      disabled={pending === s.id}
                    >
                      <X className="size-3" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      className="h-7 px-2"
                      onClick={() => decide(s.id, "accept")}
                      disabled={pending === s.id}
                    >
                      {pending === s.id ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
                      Accept
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Modal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title="Create a relationship"
        description="Relationships are directional and confirmed by you. They are stored with source=user."
        footer={
          <>
            <Button variant="ghost" onClick={() => setLinkOpen(false)}>
              Cancel
            </Button>
            <Button loading={pending === "link"} onClick={link} disabled={!target}>
              Create relationship
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">From</p>
            <p className="mt-1 rounded-md border border-border bg-bg/50 px-3 py-2 text-[0.8125rem] text-primary">
              {selectedNode?.label}
            </p>
          </div>
          <label className="block space-y-1.5">
            <span className="text-[0.8125rem] text-primary">Relationship type</span>
            <Select value={linkType} onChange={(e) => setLinkType(e.target.value)}>
              {EDGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-[0.8125rem] text-primary">Target record</span>
            <Select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="">Select a record…</option>
              {rawNodes
                .filter((n) => n.id !== selected)
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
            </Select>
          </label>
        </div>
      </Modal>
    </div>
  );
}

export function GraphCanvas({ nodes, edges }: { nodes: GraphDataNode[]; edges: GraphDataEdge[] }) {
  return (
    <ReactFlowProvider>
      <CanvasInner nodes={nodes} edges={edges} />
    </ReactFlowProvider>
  );
}
