import type { Metadata } from "next";
import { ArrowRight, KeyRound, ShieldCheck, TimerReset } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "API keys",
  description: "Create scoped CONTEXTOS API keys. Secrets are shown once and hashed at rest.",
};

export default function DeveloperKeysPage() {
  return (
    <>
      <PageHero
        eyebrow="API keys"
        title={<>Credentials you can revoke in one click.</>}
        description="Keys are generated server-side, returned exactly once, and stored only as a SHA-256 digest with an 18-character prefix for identification."
      >
        <ButtonLink href="/app/api-keys" size="md">
          Manage keys
          <ArrowRight className="size-4" />
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1fr]">
          <SectionHeading
            eyebrow="Lifecycle"
            title="Scoped, expiring, auditable."
            description="A key is a bearer credential for machine-to-machine calls. It never inherits more access than the scopes you ticked, and it never exposes another tenant's records."
          />
          <div className="space-y-3">
            {[
              { icon: KeyRound, title: "Shown once", body: "The plaintext secret exists only in the creation response. Copy it into a secret manager immediately." },
              { icon: ShieldCheck, title: "Scopes enforced per request", body: "context:read, context:write, search:read, graph:read and activity:read are checked on every call." },
              { icon: TimerReset, title: "Expiry and revocation", body: "Optional expiry dates and immediate revocation. Last use is recorded for each key." },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-border bg-surface p-4">
                <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-primary">
                  <item.icon className="size-3.5 text-accent" /> {item.title}
                </p>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
