import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { WEBHOOK_EVENTS } from "@/lib/services/webhook";

export const metadata: Metadata = {
  title: "Webhooks",
  description: "Signed CONTEXTOS event delivery for your applications.",
};

export default function DeveloperWebhooksPage() {
  return (
    <>
      <PageHero
        eyebrow="Webhooks"
        title={<>React when context changes.</>}
        description="Register an https endpoint per application, choose events, and verify each delivery with the endpoint's own secret."
      >
        <ButtonLink href="/app/webhooks" size="md">
          Configure endpoints
          <ArrowRight className="size-4" />
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHeading eyebrow="Events" title="Six event types today." />
            <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WEBHOOK_EVENTS.map((event) => (
                <li key={event} className="rounded-md border border-border bg-surface px-3 py-2 font-mono text-[0.6875rem] text-secondary">
                  {event}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.75rem] leading-relaxed text-tertiary">
              Delivery is synchronous in this build and there is no retry queue. Failures increment the failure count for
              that endpoint, which is visible in the workspace.
            </p>
          </div>
          <CodeTabs
            samples={[
              {
                id: "payload",
                label: "Payload",
                language: "json",
                code: `{
  "event": "context.created",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "data": { "contextId": "…", "type": "personal" }
}

// Header
x-contextos-signature: sha256=…`,
              },
              {
                id: "verify",
                label: "Verify",
                language: "js",
                code: `import { createHmac } from "node:crypto";

const expected = createHmac("sha256", process.env.WEBHOOK_SECRET)
  .update(rawBody)
  .digest("hex");

if (signature !== \`sha256=\${expected}\`) return res.status(401).end();`,
              },
            ]}
          />
        </div>
      </section>
    </>
  );
}
