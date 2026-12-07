import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/app");
  const { next } = await searchParams;

  return (
    <AuthShell
      title="Sign in to CONTEXTOS"
      description="Use the email and password for your workspace."
      footer={
        <div className="flex items-center justify-between text-[0.75rem] text-tertiary">
          <Link href="/forgot-password" className="transition-colors hover:text-secondary">
            Forgotten password?
          </Link>
          <Link href="/security" className="transition-colors hover:text-secondary">
            Security
          </Link>
        </div>
      }
    >
      <AuthForm mode="login" nextPath={next} />
    </AuthShell>
  );
}
