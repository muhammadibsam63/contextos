import type { LucideIcon } from "lucide-react";
import { Counter } from "@/components/ui/counter";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  format,
  tone = "default",
}: {
  label: string;
  value: number;
  hint?: string;
  icon: LucideIcon;
  format?: "number" | "bytes" | "compact";
  tone?: "default" | "accent";
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border p-4 transition-colors",
        tone === "accent"
          ? "border-accent/25 bg-accent/[0.045]"
          : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">{label}</p>
        <Icon className={cn("size-3.5", tone === "accent" ? "text-accent" : "text-tertiary")} strokeWidth={1.7} />
      </div>
      <p className="mt-3 text-[1.75rem] font-medium leading-none tracking-tight text-primary">
        <Counter value={value} format={format} />
      </p>
      {hint && <p className="mt-2 text-[0.6875rem] leading-relaxed text-tertiary">{hint}</p>}
    </div>
  );
}
