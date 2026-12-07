import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-border bg-[#0c1013] px-3 text-sm text-primary placeholder:text-tertiary " +
  "transition-[border-color,box-shadow] duration-200 outline-none " +
  "hover:border-border-strong focus:border-accent/50 focus:ring-2 focus:ring-accent/15 " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

export interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, hint, error, required, children, className }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[0.8125rem] font-medium text-primary">
          {label}
          {required && <span className="ml-0.5 text-accent">*</span>}
        </label>
        {hint && <span className="text-[0.6875rem] text-tertiary">{hint}</span>}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-[0.75rem] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(control, "h-10", className)} {...props} />;
  },
);

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn(control, "py-2.5 leading-relaxed", className)} {...props} />;
  },
);

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn(control, "h-10 appearance-none pr-8", className)} {...props}>
        {children}
      </select>
    );
  },
);

export function Checkbox({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="checkbox"
      className={cn(
        "size-4 shrink-0 cursor-pointer appearance-none rounded-[4px] border border-border-strong bg-transparent",
        "checked:border-accent checked:bg-accent checked:shadow-[inset_0_0_0_2px_var(--color-bg)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
      {...props}
    />
  );
}
