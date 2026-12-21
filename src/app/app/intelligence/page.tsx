import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { IntelligenceChat } from "@/components/app/intelligence-chat";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { aiUsageThisMonth } from "@/lib/services/intelligence";

export const metadata: Metadata = { title: "Intelligence" };
export const dynamic = "force-dynamic";

export default async function IntelligencePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const usage = await aiUsageThisMonth(actorFromSession(user));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Context intelligence"
        title="Intelligence"
        description="Retrieval and generation over authorized records only. Every response carries citations you can open."
      />
      <IntelligenceChat
        provider={{
          name: usage.provider.name,
          label: usage.provider.label,
          model: usage.provider.model,
          local: usage.provider.local,
          configured: usage.provider.configured,
          keyMissing: usage.provider.keyMissing,
        }}
        usage={{ used: usage.used, limit: usage.limit, calls: usage.calls }}
      />
    </div>
  );
}
