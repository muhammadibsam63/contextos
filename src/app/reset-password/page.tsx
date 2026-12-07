import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Password reset by email is not enabled in this deployment."
      footer={
        <p className="text-[0.6875rem] leading-relaxed text-tertiary">
          If you administer this instance, the recovery path is documented in{" "}
          <Link href="/documentation" className="text-secondary underline decoration-border underline-offset-2">
            the docs
          </Link>
          .
        </p>
      }
    >
      <div className="space-y-4 text-[0.8125rem] leading-relaxed text-secondary">
        <p>
          No email provider is configured, so a reset link cannot be delivered from this build. Rather than pretend
          a message was sent, this page tells you plainly.
        </p>
        <div className="rounded-md border border-border bg-surface p-3">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">Operator command</p>
          <code className="mt-2 block break-all font-mono text-[0.6875rem] text-accent-soft">
            npm run reset-password -- --email you@example.com
          </code>
        </div>
        <p>
          The command prompts for a new password and revokes every existing session for that account.
        </p>
        <p>
          Back to{" "}
          <Link href="/login" className="text-accent hover:opacity-80">
            sign in
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}
