import type { Metadata } from "next";
import { Mail, ShieldAlert, Terminal } from "lucide-react";
import { PageHero } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact CONTEXTOS about the platform, security or enterprise deployment.",
};

const CHANNELS = [
  {
    icon: Mail,
    title: "Product and commercial",
    email: "hello@contextos.example",
    body: "Questions about plans, enterprise policy, custom integrations or deployment. Include your workspace slug if you already have one.",
  },
  {
    icon: ShieldAlert,
    title: "Security",
    email: "security@contextos.example",
    body: "Vulnerability reports and security questions. Include a reproduction path and the impact you believe it has.",
  },
  {
    icon: Terminal,
    title: "Developer support",
    email: "developers@contextos.example",
    body: "API behaviour, exchange protocol, webhook delivery. Include the request id returned with your failing call.",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>Talk to the people who built it.</>}
        description="This page lists real addresses. There is no contact form that silently discards submissions — if a channel is not configured on this deployment, it says so."
      />

      <section className="section-y">
        <div className="container-page grid gap-3 md:grid-cols-3">
          {CHANNELS.map((c) => (
            <div key={c.title} className="flex h-full flex-col rounded-lg border border-border bg-surface p-5">
              <div className="grid size-9 place-items-center rounded-md border border-border bg-surface-elevated">
                <c.icon className="size-4 text-accent" strokeWidth={1.6} />
              </div>
              <h2 className="mt-5 text-[0.9375rem] font-medium text-primary">{c.title}</h2>
              <p className="mt-2 flex-1 text-[0.8125rem] leading-relaxed text-secondary">{c.body}</p>
              <a
                href={`mailto:${c.email}`}
                className="mt-5 inline-flex items-center gap-1.5 font-mono text-[0.75rem] text-accent transition-opacity hover:opacity-80"
              >
                {c.email}
              </a>
            </div>
          ))}
        </div>

        <div className="container-page mt-10">
          <div className="rounded-lg border border-border bg-surface p-6">
            <h2 className="text-[0.9375rem] font-medium text-primary">Evaluating CONTEXTOS for an organization?</h2>
            <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-secondary">
              Enterprise deployments typically need a review of retention policy, identity provider integration and
              custom quotas. Those are configuration and engineering conversations, not a pricing-page CTA — so
              start with email and we will reply with the specific questions we need answered.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="mailto:hello@contextos.example" size="sm">
                Email the team
              </ButtonLink>
              <ButtonLink href="/security" variant="secondary" size="sm">
                Security overview
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
