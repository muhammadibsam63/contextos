import { cn } from "@/lib/utils";

export function LogoMark({ className, size = 26 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8.5" stroke="currentColor" strokeOpacity="0.28" />
      <path
        d="M16 6.5a9.5 9.5 0 1 1-6.72 2.78"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M9 22.5V26" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.5" />
      <path d="M23 9.5V6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.5" />
      <circle cx="16" cy="16" r="2.6" fill="#FF5722" />
    </svg>
  );
}

export function Logo({ className, size = 26, showRegistered = true }: { className?: string; size?: number; showRegistered?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-primary", className)}>
      <LogoMark size={size} />
      <span className="flex items-baseline">
        <span className="text-[0.9375rem] font-semibold tracking-[-0.02em]">CONTEXTOS</span>
        {showRegistered && (
          <span className="ml-0.5 align-super font-mono text-[0.5rem] text-tertiary">®</span>
        )}
      </span>
    </span>
  );
}
