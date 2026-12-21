import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { getCurrentUser } from "@/lib/auth/session";
import { listNotifications } from "@/lib/services/user";

export const metadata: Metadata = {
  title: { default: "Workspace", template: "%s · CONTEXTOS" },
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    const pathname = (await headers()).get("x-contextos-pathname");
    const next = pathname?.startsWith("/app") ? pathname : "/app";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  const notifications = await listNotifications(user.id).catch(() => []);

  return (
    <AppShell user={user} notifications={notifications}>
      {children}
    </AppShell>
  );
}
