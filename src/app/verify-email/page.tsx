import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = { title: "Verify email" };

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Email verification"
      description="This deployment does not send verification email."
      footer={
        <p className="text-[0.6875rem] text-tertiary">
          Account access works without it; the gap is documented rather than simulated.
        </p>
      }
    >
      <div className="space-y-4 text-[0.8125rem] leading-relaxed text-secondary">
        <p>
          There is no mail transport configured, so this build cannot send or verify an address. Registration and
          sign-in work without it. Adding a provider means implementing the transport and the token flow — the
          interface is not faked here.
        </p>
        <Link href="/app" className="inline-block text-accent hover:opacity-80">
          Continue to the workspace →
        </Link>
      </div>
    </AuthShell>
  );
}
