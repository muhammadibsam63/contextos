"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import { Select } from "@/components/ui/field";
import { CONTEXT_TYPES, CONTEXT_TYPES as TYPES } from "@/lib/domain";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Newest" },
  { value: "title", label: "Title A–Z" },
];

export function ContextFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = React.useState(params.get("q") ?? "");

  const update = React.useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (!value) next.delete(key);
        else next.set(key, value);
      }
      next.delete("page");
      router.push(`${pathname}?${next.toString()}`);
    },
    [params, pathname, router],
  );

  React.useEffect(() => {
    const term = q.trim();
    const current = params.get("q") ?? "";
    if (term === current) return;
    const timer = window.setTimeout(() => update({ q: term || null }), 320);
    return () => window.clearTimeout(timer);
  }, [q, params, update]);

  const status = params.get("status") ?? "active";
  const type = params.get("type") ?? "";
  const sort = params.get("sort") ?? "updated";

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-tertiary" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, description, tags or content…"
          aria-label="Search contexts"
          className="h-9 w-full rounded-md border border-border bg-[#0c1013] pl-9 pr-8 text-[0.8125rem] text-primary outline-none transition-colors placeholder:text-tertiary hover:border-border-strong focus:border-accent/50"
        />
        {q && (
          <button
            onClick={() => setQ("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-tertiary hover:text-primary"
          >
            <X className="size-3" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-md border border-border p-0.5">
          {(["active", "archived", "all"] as const).map((s) => (
            <button
              key={s}
              onClick={() => update({ status: s === "active" ? null : s })}
              className={cn(
                "rounded px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-wide transition-colors",
                status === s ? "bg-white/[0.07] text-primary" : "text-tertiary hover:text-secondary",
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <Select
          aria-label="Filter by type"
          value={type}
          onChange={(e) => update({ type: e.target.value || null })}
          className="h-9 w-[130px] text-[0.75rem]"
        >
          <option value="">All types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Sort"
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
          className="h-9 w-[140px] text-[0.75rem]"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>

        {(type || status !== "active" || sort !== "updated" || q) && (
          <button
            onClick={() => {
              setQ("");
              router.push(pathname);
            }}
            className="text-[0.6875rem] text-tertiary underline decoration-border underline-offset-2 hover:text-primary"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

export const CONTEXT_TYPE_OPTIONS = CONTEXT_TYPES;
