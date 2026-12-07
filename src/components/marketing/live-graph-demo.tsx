"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, MousePointer2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoNode {
  id: string;
  label: string;
  kind: "context" | "document" | "project" | "application";
  x: number;
  y: number;
  detail: string;
}

interface DemoEdge {
  from: string;
  to: string;
  type: "REFERENCES" | "BELONGS_TO" | "USED_BY" | "RELATED_TO";
}

/** Sample data for the marketing demonstration only — never presented as a customer record. */
const NODES: DemoNode[] = [
  { id: "n1", label: "Q4 platform strategy", kind: "context", x: 24, y: 30, detail: "Strategy record · project context · version 7" },
  { id: "n2", label: "Architecture review.pdf", kind: "document", x: 62, y: 18, detail: "Document · 24 pages · processed into 6 chunks" },
  { id: "n3", label: "Atlas migration", kind: "project", x: 42, y: 54, detail: "Project context · linked to 4 records" },
  { id: "n4", label: "Retrieval spec", kind: "context", x: 76, y: 42, detail: "Technical context · referenced by the migration project" },
  { id: "n5", label: "Analyst assistant", kind: "application", x: 16, y: 66, detail: "Registered application · scope: context:read" },
  { id: "n6", label: "Latency findings", kind: "context", x: 60, y: 76, detail: "Research context · created from a document" },
  { id: "n7", label: "Team workspace", kind: "project", x: 86, y: 66, detail: "Organization context · shared with 8 members" },
];

const EDGES: DemoEdge[] = [
  { from: "n2", to: "n3", type: "BELONGS_TO" },
  { from: "n1", to: "n3", type: "RELATED_TO" },
  { from: "n3", to: "n4", type: "REFERENCES" },
  { from: "n5", to: "n1", type: "USED_BY" },
  { from: "n6", to: "n3", type: "RELATED_TO" },
  { from: "n7", to: "n4", type: "BELONGS_TO" },
  { from: "n2", to: "n4", type: "REFERENCES" },
];

const KIND_COLORS: Record<DemoNode["kind"], string> = {
  context: "bg-accent",
  document: "bg-info",
  project: "bg-accent-soft",
  application: "bg-warning",
};

export function LiveGraphDemo() {
  const [selected, setSelected] = React.useState<string | null>("n1");
  const [kindFilter, setKindFilter] = React.useState<"all" | DemoNode["kind"]>("all");

  const visibleNodes = NODES.filter((n) => kindFilter === "all" || n.kind === kindFilter);
  const visibleIds = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = EDGES.filter((e) => visibleIds.has(e.from) && visibleIds.has(e.to));
  const selectedNode = NODES.find((n) => n.id === selected) ?? null;

  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Filter className="size-3.5 text-tertiary" />
          <span className="font-mono text-[0.625rem] tracking-[0.12em] text-tertiary">FILTER</span>
          <div className="flex flex-wrap gap-1">
            {(["all", "context", "document", "project", "application"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setKindFilter(k)}
                className={cn(
                  "rounded-full border px-2 py-0.5 font-mono text-[0.5625rem] uppercase tracking-wide transition-colors",
                  kindFilter === k
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-border text-tertiary hover:text-primary",
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[0.5625rem] text-tertiary">
          <MousePointer2 className="size-3" />
          SELECT A NODE
        </div>
      </div>

      <div className="relative h-[380px] w-full sm:h-[440px]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
          <defs>
            <pattern id="demo-grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="0.2" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#demo-grid)" />
          {visibleEdges.map((edge) => {
            const from = NODES.find((n) => n.id === edge.from);
            const to = NODES.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const active = selected === edge.from || selected === edge.to;
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={active ? "rgba(255,121,57,0.7)" : "rgba(255,121,57,0.18)"}
                  strokeWidth={active ? 0.32 : 0.22}
                />
                <circle r="0.45" fill="#FF5722" opacity={active ? 0.95 : 0.4}>
                  <animateMotion
                    dur={`${4 + (edge.type.length % 3)}s`}
                    repeatCount="indefinite"
                    path={`M${from.x},${from.y} L${to.x},${to.y}`}
                  />
                </circle>
              </g>
            );
          })}
        </svg>

        {visibleNodes.map((node) => {
          const active = selected === node.id;
          return (
            <button
              key={node.id}
              onClick={() => setSelected(node.id)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
              aria-pressed={active}
            >
              <span className="group flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    "relative grid size-2.5 place-items-center rounded-full transition-transform duration-300",
                    KIND_COLORS[node.kind],
                    active ? "scale-150" : "group-hover:scale-125",
                  )}
                >
                  {active && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-40" />
                  )}
                </span>
                <span
                  className={cn(
                    "max-w-[130px] truncate rounded border px-1.5 py-0.5 text-[0.625rem] leading-tight backdrop-blur transition-colors",
                    active
                      ? "border-accent/40 bg-accent/10 text-primary"
                      : "border-border bg-bg/70 text-secondary group-hover:text-primary",
                  )}
                >
                  {node.label}
                </span>
              </span>
            </button>
          );
        })}

        <div className="absolute bottom-3 right-3 rounded-md border border-border bg-bg/85 px-2 py-1 font-mono text-[0.5625rem] tracking-wide text-tertiary backdrop-blur">
          ILLUSTRATIVE SAMPLE DATA
        </div>
      </div>

      <div className="border-t border-border p-4">
        <AnimatePresence mode="wait">
          {selectedNode ? (
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className={cn("size-1.5 rounded-full", KIND_COLORS[selectedNode.kind])} />
                  <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-tertiary">
                    {selectedNode.kind}
                  </span>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center gap-1 font-mono text-[0.5625rem] text-tertiary transition-colors hover:text-primary"
                >
                  <RotateCcw className="size-2.5" /> RESET
                </button>
              </div>
              <p className="mt-1.5 text-[0.875rem] text-primary">{selectedNode.label}</p>
              <p className="mt-0.5 text-[0.75rem] leading-relaxed text-secondary">{selectedNode.detail}</p>
            </motion.div>
          ) : (
            <p className="text-[0.75rem] text-tertiary">Select a node to inspect its stored record and relationship type.</p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
