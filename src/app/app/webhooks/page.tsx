import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { WebhookManager } from "@/components/app/webhook-manager";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { listApplications } from "@/lib/services/exchange";
import { listWebhooks } from "@/lib/services/webhook";

export const metadata: Metadata = { title: "Webhooks" };
export const dynamic = "force-dynamic";

export default async function WebhooksPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const actor = actorFromSession(user);

  const [hooks, applications] = await Promise.all([listWebhooks(actor), listApplications(user.id)]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Developer platform"
        title="Webhooks"
        description="Event endpoints owned by your applications. Secrets are hashed at rest and displayed once at creation."
      />
      <WebhookManager
        initial={hooks}
        applications={applications.map((a) => ({ id: a.id, name: a.name }))}
      />
      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="text-[0.8125rem] font-medium text-primary">Delivery contract</p>
        <ul className="mt-2 space-y-1.5 text-[0.75rem] leading-relaxed text-secondary">
          <li>· Requests are <code className="text-accent-soft">POST</code> with a JSON body carrying the event name and record id.</li>
          <li>· The signature header is computed over the raw body with the endpoint secret.</li>
          <li>· Non-2xx responses increment the failure count; paused endpoints receive nothing.</li>
          <li>· Delivery is synchronous in this build — there is no retry queue (see known limitations).</li>
        </ul>
      </div>
    </div>
  );
}
