import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none " +
  "transition-[background,border-color,color,box-shadow,transform] duration-200 ease-[var(--ease-out-quart)] " +
  "disabled:pointer-events-none disabled:opacity-45 active:translate-y-[0.5px] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const variants: Record<Variant, string> = {
  primary:
    "bg-[linear-gradient(100deg,#FF7939_0%,#FF5722_46%,#F43F83_100%)] text-[#1a0a05] font-semibold hover:brightness-[1.08] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_12px_34px_-14px_rgba(255,87,34,0.65)]",
  secondary:
    "bg-surface-elevated text-primary border border-border hover:border-border-strong hover:bg-surface-active",
  ghost: "bg-transparent text-secondary hover:text-primary hover:bg-white/[0.04]",
  outline: "bg-transparent text-primary border border-border hover:border-accent/40 hover:text-accent",
  danger: "bg-danger/12 text-danger border border-danger/25 hover:bg-danger/20",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.8125rem] rounded-md",
  md: "h-10 px-4 text-sm rounded-md",
  lg: "h-12 px-6 text-[0.9375rem] rounded-lg",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-[1.5px] border-current border-t-transparent opacity-70"
        />
      )}
      {children}
    </button>
  );
});

export interface ButtonLinkProps extends React.ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}

export function ButtonLink({ variant = "primary", size = "md", className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </Link>
  );
}
