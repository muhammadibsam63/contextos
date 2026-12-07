import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { IntegrationManager, type IntegrationRow } from "@/components/app/integration-manager";
import { getCurrentUser } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { Integration } from "@/lib/models/integration";

export const metadata: Metadata = { title: "Integrations" };
export const dynamic = "force-dynamic";

export default async function IntegrationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  await connectDB();
  const rows = await Integration.find({ userId: user.id }).sort({ createdAt: -1 }).lean();

  const integrations: IntegrationRow[] = rows.map((r) => ({
    id: String(r._id),
    provider: r.provider,
    name: r.name,
    status: r.status,
    lastSyncedAt: r.lastSyncedAt ? r.lastSyncedAt.toISOString() : null,
    lastError: r.lastError,
    createdAt: r.createdAt.toISOString(),
    hasCredentials: Boolean(r.encryptedCredentials),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Integrations"
        title="Integrations"
        description="Connect external systems through the adapter interface. Credentials are encrypted; capability is stated plainly."
      />
      <IntegrationManager initial={integrations} />
    </div>
  );
}
