"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

type Mode = "login" | "register";

interface FieldError {
  path: string;
  message: string;
}

export function AuthForm({ mode, nextPath }: { mode: Mode; nextPath?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldError[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    setFormError(null);

    const data = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? {
            name: String(data.get("name") ?? ""),
            email: String(data.get("email") ?? ""),
            password: String(data.get("password") ?? ""),
          }
        : {
            email: String(data.get("email") ?? ""),
            password: String(data.get("password") ?? ""),
          };

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json?.error?.details?.fields) setErrors(json.error.details.fields as FieldError[]);
        setFormError(json?.error?.message ?? "Something went wrong. Please try again.");
        setPending(false);
        return;
      }
      toast({
        title: mode === "register" ? "Workspace created" : "Signed in",
        description: mode === "register" ? "Your CONTEXTOS account is ready." : "Welcome back.",
        tone: "success",
      });
      const destination = nextPath && nextPath.startsWith("/") ? nextPath : "/app";
      router.push(destination);
      router.refresh();
    } catch {
      setFormError("Network error. Check your connection and retry.");
      setPending(false);
    }
  }

  const fieldError = (name: string) => errors.find((e) => e.path === name)?.message;

  return (
    <motion.form
      onSubmit={onSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
      noValidate
    >
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-danger/25 bg-danger/8 px-3 py-2.5 text-[0.8125rem] text-danger"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {mode === "register" && (
        <Field label="Full name" htmlFor="name" error={fieldError("name")} required>
          <Input id="name" name="name" autoComplete="name" placeholder="Ada Lovelace" required maxLength={120} />
        </Field>
      )}

      <Field label="Email" htmlFor="email" error={fieldError("email")} required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          spellCheck={false}
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        error={fieldError("password")}
        hint={mode === "register" ? "8+ characters" : undefined}
        required
      >
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            placeholder="••••••••••"
            required
            minLength={mode === "register" ? 8 : undefined}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-tertiary transition-colors hover:text-primary"
          >
            {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        </div>
      </Field>

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {mode === "register" ? "Create workspace" : "Sign in"}
        {!pending && <ArrowRight className="size-4" />}
      </Button>

      <p className="pt-1 text-center text-[0.8125rem] text-secondary">
        {mode === "register" ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-primary underline decoration-border underline-offset-2 hover:decoration-accent">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to CONTEXTOS?{" "}
            <Link href="/register" className="text-primary underline decoration-border underline-offset-2 hover:decoration-accent">
              Create an account
            </Link>
          </>
        )}
      </p>
    </motion.form>
  );
}
