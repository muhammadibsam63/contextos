"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export interface CodeSample {
  id: string;
  label: string;
  language: string;
  code: string;
}

export function CodeTabs({ samples }: { samples: CodeSample[] }) {
  const [active, setActive] = React.useState(samples[0]?.id ?? "");
  const current = samples.find((s) => s.id === active) ?? samples[0];

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-[#0b0f12]">
      <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
        <div role="tablist" aria-label="Code examples" className="flex gap-0.5">
          {samples.map((s) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={s.id === active}
              onClick={() => setActive(s.id)}
              className={cn(
                "rounded px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.1em] transition-colors",
                s.id === active ? "bg-white/[0.06] text-primary" : "text-tertiary hover:text-secondary",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        {current && <CopyButton value={current.code} label="Copy" />}
      </div>
      <AnimatePresence mode="wait">
        <motion.pre
          key={current?.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="max-h-[420px] overflow-auto p-4 font-mono text-[0.6875rem] leading-relaxed text-secondary sm:text-[0.75rem]"
        >
          <code>{current?.code}</code>
        </motion.pre>
      </AnimatePresence>
    </div>
  );
}
