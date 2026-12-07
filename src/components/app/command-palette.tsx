"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Blocks,
  Brain,
  Command,
  FileText,
  KeyRound,
  LayoutDashboard,
  Network,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import { cn } from "@/lib/utils";

const ACTIONS = [
  { id: "overview", label: "Overview", href: "/app", icon: LayoutDashboard, group: "Navigate" },
  { id: "contexts", label: "Contexts", href: "/app/contexts", icon: FileText, group: "Navigate" },
  { id: "new", label: "New context", href: "/app/contexts/new", icon: Plus, group: "Create" },
  { id: "graph", label: "Context graph", href: "/app/graph", icon: Network, group: "Navigate" },
  { id: "knowledge", label: "Knowledge base", href: "/app/knowledge", icon: Blocks, group: "Navigate" },
  { id: "intelligence", label: "Intelligence", href: "/app/intelligence", icon: Brain, group: "Navigate" },
  { id: "exchange", label: "Context exchange", href: "/app/exchange", icon: Sparkles, group: "Navigate" },
  { id: "integrations", label: "Integrations", href: "/app/integrations", icon: Blocks, group: "Navigate" },
  { id: "api-keys", label: "API keys", href: "/app/api-keys", icon: KeyRound, group: "Developers" },
  { id: "developers", label: "Developer portal", href: "/app/developers", icon: Command, group: "Developers" },
  { id: "permissions", label: "Permissions", href: "/app/permissions", icon: ShieldCheck, group: "Governance" },
  { id: "activity", label: "Activity log", href: "/app/activity", icon: Activity, group: "Governance" },
  { id: "organizations", label: "Organizations", href: "/app/organizations", icon: Users, group: "Governance" },
  { id: "billing", label: "Billing & usage", href: "/app/billing", icon: BarChart3, group: "Account" },
  { id: "settings", label: "Settings", href: "/app/settings", icon: Settings, group: "Account" },
];

interface ContextHit {
  id: string;
  title: string;
  type: string;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [hits, setHits] = React.useState<ContextHit[]>([]);
  const [index, setIndex] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setHits([]);
      setIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (!open) return;
    const term = query.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const data = await apiFetch<{ items: ContextHit[] }>(
          `/api/v1/contexts?q=${encodeURIComponent(term)}&pageSize=5`,
        );
        if (!cancelled) setHits(data.items ?? []);
      } catch {
        if (!cancelled) setHits([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  const filteredActions = ACTIONS.filter((a) =>
    query ? a.label.toLowerCase().includes(query.toLowerCase()) : true,
  ).slice(0, 7);

  const results = [
    ...filteredActions.map((a) => ({
      key: a.id,
      label: a.label,
      hint: a.group,
      icon: a.icon,
      run: () => router.push(a.href),
    })),
    ...hits.map((h) => ({
      key: `ctx-${h.id}`,
      label: h.title,
      hint: h.type,
      icon: FileText,
      run: () => router.push(`/app/contexts/${h.id}`),
    })),
  ];

  const run = (i: number) => {
    const item = results[i];
    if (!item) return;
    onOpenChange(false);
    item.run();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-95 flex items-start justify-center px-4 pt-[12vh]">
          <motion.button
            aria-label="Close command palette"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
            tabIndex={-1}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg overflow-hidden rounded-xl border border-border-strong bg-surface-elevated shadow-lg"
          >
            <div className="flex items-center gap-2.5 border-b border-border px-4">
              <Search className="size-4 text-tertiary" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setIndex((i) => Math.min(i + 1, results.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    run(index);
                  }
                }}
                placeholder="Search contexts and actions…"
                aria-label="Search"
                className="h-12 flex-1 bg-transparent text-sm text-primary outline-none placeholder:text-tertiary"
              />
              {loading && <span className="size-3 animate-spin rounded-full border border-accent border-t-transparent" />}
              <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[0.5625rem] text-tertiary">ESC</kbd>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-1.5">
              {results.length === 0 ? (
                <p className="px-3 py-6 text-center text-[0.8125rem] text-tertiary">No matches.</p>
              ) : (
                results.map((item, i) => (
                  <button
                    key={item.key}
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => run(i)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors",
                      i === index ? "bg-white/[0.06]" : "hover:bg-white/[0.03]",
                    )}
                  >
                    <item.icon className={cn("size-3.5", i === index ? "text-accent" : "text-tertiary")} />
                    <span className="flex-1 truncate text-[0.8125rem] text-primary">{item.label}</span>
                    <span className="font-mono text-[0.5625rem] uppercase tracking-wide text-tertiary">{item.hint}</span>
                    {i === index && <ArrowRight className="size-3 text-accent" />}
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border px-4 py-2">
              <span className="font-mono text-[0.5625rem] text-tertiary">↑↓ NAVIGATE · ↵ OPEN</span>
              <span className="font-mono text-[0.5625rem] text-tertiary">CONTEXTOS PALETTE</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
