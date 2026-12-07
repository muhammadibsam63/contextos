import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { SettingsPanels } from "@/components/app/settings-panels";
import { getCurrentUser } from "@/lib/auth/session";
import { listSessions } from "@/lib/services/user";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const sessions = await listSessions(user.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Profile, credentials, active sessions and data controls. Every action here is audited."
      />
      <SettingsPanels
        user={{ id: user.id, name: user.name, email: user.email, plan: user.plan, role: user.role }}
        sessions={sessions}
      />
    </div>
  );
}
