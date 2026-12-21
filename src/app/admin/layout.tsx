import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { ArrowLeft, Shield } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CreatorFooter } from "@/components/brand/creator-footer";
import { AdminNav } from "@/components/admin/admin-nav";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · CONTEXTOS Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    const pathname = (await headers()).get("x-contextos-pathname");
    const next = pathname?.startsWith("/admin") ? pathname : "/admin";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  if (user.role !== "admin") redirect("/app");

  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-border bg-surface/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
          <Link href="/admin" aria-label="Administration home">
            <Logo size={22} />
          </Link>
          <Badge tone="warning" mono>
            <Shield className="size-2.5" /> ADMIN
          </Badge>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden font-mono text-[0.5625rem] text-tertiary sm:block">{user.email}</span>
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[0.6875rem] text-secondary transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-3" /> Workspace
            </Link>
          </div>
        </div>
        <div className="mx-auto max-w-[1400px] px-4 pb-2 sm:px-6">
          <AdminNav />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        {children}
      </main>
      <div className="mx-auto max-w-[1400px]">
        <CreatorFooter />
      </div>
    </div>
  );
}
