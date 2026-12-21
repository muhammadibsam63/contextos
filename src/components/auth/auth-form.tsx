"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

type Mode = "login" | "register";

interface FieldError {
  path: string;
  message: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function strengthOf(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const level = Math.min(4, Math.max(0, score - 1));
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  return { level, label: labels[level] ?? "Weak" };
}

export function AuthForm({ mode, nextPath }: { mode: Mode; nextPath?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldError[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [capsLock, setCapsLock] = React.useState(false);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");

  const strength = strengthOf(password);
  const fieldError = (path: string) => errors.find((e) => e.path === path)?.message;

  const trackCaps = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === "function") setCapsLock(event.getModifierState("CapsLock"));
  };

  function validate(): FieldError[] {
    const found: FieldError[] = [];
    if (mode === "register" && name.trim().length < 2) {
      found.push({ path: "name", message: "Enter your name (at least 2 characters)." });
    }
    if (!EMAIL_RE.test(email.trim())) {
      found.push({ path: "email", message: "Enter a valid email address." });
    }
    if (mode === "register") {
      if (password.length < 8) found.push({ path: "password", message: "Use at least 8 characters." });
      if (confirm !== password) found.push({ path: "confirm", message: "Passwords do not match." });
    } else if (password.length === 0) {
      found.push({ path: "password", message: "Enter your password." });
    }
    return found;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const local = validate();
    if (local.length > 0) {
      setErrors(local);
      return;
    }

    setPending(true);
    setErrors([]);

    const payload =
      mode === "register"
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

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
      const destination =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.startsWith("/\\")
          ? nextPath
          : "/app";
      router.push(destination);
      router.refresh();
    } catch {
      setFormError("Network error. Check your connection and retry.");
      setPending(false);
    }
  }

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
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Ada Lovelace"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(fieldError("name")) || undefined}
            autoFocus
          />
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
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(fieldError("email")) || undefined}
          autoFocus={mode === "login"}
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyUp={trackCaps}
            onKeyDown={trackCaps}
            onBlur={() => setCapsLock(false)}
            aria-invalid={Boolean(fieldError("password")) || undefined}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-tertiary transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          >
            {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        </div>
      </Field>

      {mode === "register" && (
        <>
          <Field label="Confirm password" htmlFor="confirm" error={fieldError("confirm")} required>
            <Input
              id="confirm"
              name="confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••••"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onKeyUp={trackCaps}
              onKeyDown={trackCaps}
              onBlur={() => setCapsLock(false)}
              aria-invalid={Boolean(fieldError("confirm")) || undefined}
            />
          </Field>

          {password.length > 0 && (
            <div className="space-y-1.5" aria-live="polite">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={
                      "h-1 flex-1 rounded-full transition-colors duration-300 " +
                      (i < strength.level
                        ? strength.level <= 1
                          ? "bg-danger"
                          : strength.level === 2
                            ? "bg-warning"
                            : "bg-accent"
                        : "bg-white/[0.08]")
                    }
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 text-[0.6875rem]">
                <span className="text-tertiary">
                  Strength: <span className="text-secondary">{strength.label}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-tertiary">
                  <Check className={"size-3 " + (password.length >= 8 ? "text-accent" : "text-tertiary/50")} />
                  8+ characters
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {capsLock && (
        <p className="flex items-center gap-1.5 text-[0.75rem] text-warning">
          <ShieldAlert className="size-3.5" />
          Caps Lock is on.
        </p>
      )}

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {pending ? (mode === "register" ? "Creating…" : "Signing in…") : mode === "register" ? "Create workspace" : "Sign in"}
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
