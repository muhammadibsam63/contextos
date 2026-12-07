import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "warning" | "danger" | "info" | "muted";

const tones: Record<Tone, string> = {
  neutral: "border-border bg-white/[0.03] text-secondary",
  accent: "border-accent/25 bg-accent/10 text-accent",
  warning: "border-warning/25 bg-warning/10 text-warning",
  danger: "border-danger/25 bg-danger/10 text-danger",
  info: "border-info/25 bg-info/10 text-info",
  muted: "border-transparent bg-white/[0.03] text-tertiary",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  mono,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
  mono?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[0.6875rem] font-medium leading-5",
        mono && "font-mono tracking-tight",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusDot({ tone = "accent" }: { tone?: "accent" | "warning" | "danger" | "muted" }) {
  const colors = {
    accent: "bg-accent",
    warning: "bg-warning",
    danger: "bg-danger",
    muted: "bg-tertiary",
  };
  return <span aria-hidden className={cn("inline-block size-1.5 rounded-full", colors[tone])} />;
}
