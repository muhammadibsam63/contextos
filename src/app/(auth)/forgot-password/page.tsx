import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset a password"
      description="Automated reset requires an email provider, which this deployment does not have configured."
    >
      <div className="space-y-5">
        <div className="rounded-lg border border-warning/25 bg-warning/[0.06] p-4">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-warning">Not configured</p>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-secondary">
            There is no mail provider in this environment, so a reset link cannot be delivered. Rather than show a
            form that silently does nothing, the supported recovery path is documented here.
          </p>
        </div>

        <div>
          <p className="text-[0.8125rem] font-medium text-primary">If you operate this deployment</p>
          <ol className="mt-2 space-y-2 text-[0.8125rem] leading-relaxed text-secondary">
            <li>
              1. Run <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[0.75rem] text-accent-soft">npm run reset-password -- you@example.com</code> on
              the host.
            </li>
            <li>2. Enter a new password when prompted; all of that account&apos;s sessions are revoked.</li>
            <li>3. Sign in and change the password again from settings if you want to keep control of it.</li>
          </ol>
        </div>

        <div>
          <p className="text-[0.8125rem] font-medium text-primary">If you are a workspace member</p>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-secondary">
            Ask the operator of your CONTEXTOS deployment to run the command above for your account.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <ButtonLink href="/login" size="md">
            Back to sign in
          </ButtonLink>
          <Link
            href="/contact"
            className="inline-flex h-10 items-center rounded-md px-4 text-[0.8125rem] text-secondary transition-colors hover:text-primary"
          >
            Contact support
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
