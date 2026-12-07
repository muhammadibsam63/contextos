import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/app");

  return (
    <AuthShell
      title="Create your workspace"
      description="Free plan, no card. You control every record and every grant."
      footer={
        <p className="text-[0.6875rem] leading-relaxed text-tertiary">
          By creating an account you accept the{" "}
          <Link href="/terms" className="text-secondary underline decoration-border underline-offset-2 hover:decoration-accent">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-secondary underline decoration-border underline-offset-2 hover:decoration-accent">
            privacy notice
          </Link>
          . The first account created on a fresh deployment becomes the administrator.
        </p>
      }
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
