import type { Metadata } from "next";
import { ArrowRight, CircleDashed, Github, Link2, Webhook } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Integrations",
  description: "CONTEXTOS connectors: GitHub, REST endpoints and signed webhooks — with real connection states.",
};

const CONNECTORS = [
  {
    icon: Github,
    name: "GitHub",
    kind: "Source & sync",
    state: "Configuration required",
    tone: "warning" as const,
    body: "Connect a repository to index issues, discussions and files as context records. Requires a GitHub token configured on the server; OAuth credentials are not provisioned in this deployment.",
    scopes: ["context:read", "context:write"],
  },
  {
    icon: Link2,
    name: "REST endpoint",
    kind: "Pull",
    state: "Available",
    tone: "accent" as const,
    body: "Point CONTEXTOS at a JSON endpoint and map fields to records. Credentials are encrypted with AES-256-GCM before storage.",
    scopes: ["context:read"],
  },
  {
    icon: Webhook,
    name: "Outbound webhook",
    kind: "Push",
    state: "Available",
    tone: "accent" as const,
    body: "Deliver signed events to your own service. Endpoints are registered per application with an individual secret.",
    scopes: ["context:read"],
  },
];

export default function IntegrationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Integrations"
        title={<>Connect the tools you already use.</>}
        description="A connector is only listed as connected when a credential is stored and the last sync succeeded. There are no placeholder logos or simulated connections."
      >
        <ButtonLink href="/register" size="md">
          Connect a source
          <ArrowRight className="size-4" />
        </ButtonLink>
        <ButtonLink href="/documentation" size="md" variant="secondary">
          Connector docs
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page">
          <SectionHeading
            eyebrow="Directory"
            title="Three connector types, three honest states."
            description="Configuration-required connectors stay visibly blocked until the operator provides credentials. Nothing is marked connected without a verified sync."
          />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {CONNECTORS.map((connector) => (
              <article key={connector.name} className="panel flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-md border border-border bg-surface-elevated">
                    <connector.icon className="size-4 text-accent" strokeWidth={1.6} />
                  </span>
                  <Badge tone={connector.tone}>{connector.state}</Badge>
                </div>
                <h3 className="mt-4 text-[0.9375rem] font-medium text-primary">{connector.name}</h3>
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">{connector.kind}</p>
                <p className="mt-2 flex-1 text-[0.75rem] leading-relaxed text-secondary">{connector.body}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {connector.scopes.map((scope) => (
                    <code key={scope} className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.5rem] text-tertiary">
                      {scope}
                    </code>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1fr]">
          <SectionHeading
            eyebrow="Design"
            title="A connector cannot read more than you granted."
            description="Each sync runs under the stored grant, and every record it writes is owned by your account. Removing the integration deletes its credential immediately."
          />
          <div className="space-y-3">
            {[
              ["Credential handling", "Secrets are encrypted at rest with a deployment key; they are never returned to the browser."],
              ["Failure visibility", "A failed sync records the error code and leaves the connection in an error state instead of silently retrying."],
              ["Disconnect", "Disconnecting revokes the credential and stops future syncs. Records already created remain yours to delete."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-lg border border-border bg-surface p-4">
                <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-primary">
                  <CircleDashed className="size-3.5 text-accent" /> {title}
                </p>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
