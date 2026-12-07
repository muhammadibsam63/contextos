import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-border text-center",
        compact ? "px-5 py-8" : "px-6 py-16",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 0%, rgba(255,121,57,0.09), transparent 60%)",
        }}
      />
      <div className="relative mb-4 grid size-11 place-items-center rounded-lg border border-border bg-surface-elevated">
        <Icon className="size-[18px] text-accent" />
      </div>
      <h3 className="relative text-[0.9375rem] font-medium text-primary">{title}</h3>
      <p className="relative mt-1.5 max-w-sm text-[0.8125rem] leading-relaxed text-secondary">{description}</p>
      {action && <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
