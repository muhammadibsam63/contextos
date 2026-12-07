import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Onboarding" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/onboarding");
  if (user.onboardedAt) redirect("/app");

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: "radial-gradient(circle at 50% 0%, rgba(255,87,34,0.10), transparent 55%)" }}
      />
      <div className="relative w-full max-w-xl">
        <p className="mb-6 font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-tertiary">
          CONTEXTOS® · setup
        </p>
        <OnboardingFlow name={user.name} initialStep={user.onboardingStep ?? 0} />
      </div>
    </main>
  );
}
