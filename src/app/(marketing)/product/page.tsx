import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GitBranch, Layers, ScrollText, ShieldCheck, Sparkles, Waypoints } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Product",
  description: "The five CONTEXTOS engines: context core, graph, intelligence, exchange and governance.",
};

const ENGINES = [
  {
    code: "A",
    name: "Context Core",
    icon: Layers,
    body: "The primary record store. Each context has an owner, optional organization, type, tags, metadata, visibility and a monotonically increasing version. Edits create immutable version snapshots so any state can be restored.",
    details: ["8 context types", "Archive & restore", "Version restore", "JSON export / import"],
  },
  {
    code: "B",
    name: "Context Graph",
    icon: GitBranch,
    body: "Typed, directional relationships persisted in MongoDB. The graph endpoint returns nodes and edges filtered by the same visibility rules as context reads, so the visualisation cannot reveal a record you cannot open.",
    details: ["7 relationship types", "Suggested vs confirmed", "Confidence scores", "Broken links removed on delete"],
  },
  {
    code: "C",
    name: "Context Intelligence",
    icon: Sparkles,
    body: "A provider-abstracted AI layer. Retrieval runs over an authorized candidate set, then the answer is generated with numbered record markers. With the local provider, answers are extractive and labelled; with OpenAI configured, generation is grounded in the same excerpts.",
    details: ["Hybrid keyword + vector", "Atlas Vector Search optional", "Citations & usage metering", "Honest empty answers"],
  },
  {
    code: "D",
    name: "Context Exchange",
    icon: Waypoints,
    body: "Applications register a client, request scopes, and receive a single-use authorization code after the user approves. The code is exchanged with PKCE for a one-hour token that only reaches records carrying an explicit grant.",
    details: ["Authorization code + PKCE", "Per-record grants", "One-hour tokens", "Replay detection"],
  },
  {
    code: "E",
    name: "Context Governance",
    icon: ShieldCheck,
    body: "Ownership and tenant boundaries are evaluated server-side. Organization roles map to explicit capabilities, and every state change writes an append-only activity record with the actor, resource, status and request id.",
    details: ["Deny by default", "Role hierarchy", "Consent history", "Structured audit log"],
  },
];

export default function ProductPage() {
  return (
    <>
      <PageHero
        eyebrow="Product"
        title={<>One context infrastructure, five engines.</>}
        description="CONTEXTOS is not a dashboard with a knowledge graph attached. It is a single data model, a single policy engine and a single audit trail, exposed through five cooperating surfaces."
      >
        <ButtonLink href="/register" size="md">
          Start building
          <ArrowRight className="size-4" />
        </ButtonLink>
        <ButtonLink href="/platform" size="md" variant="secondary">
          Architecture
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page space-y-4">
          {ENGINES.map((engine, i) => (
            <Reveal key={engine.code} delay={i * 50}>
              <article className="grid gap-6 rounded-lg border border-border bg-surface p-6 md:grid-cols-[auto_1fr_260px] md:items-start md:gap-8">
                <div className="flex items-center gap-3 md:flex-col md:items-start">
                  <div className="grid size-10 place-items-center rounded-md border border-border bg-surface-elevated">
                    <engine.icon className="size-4 text-accent" strokeWidth={1.6} />
                  </div>
                  <span className="font-mono text-[0.625rem] text-tertiary">ENGINE {engine.code}</span>
                </div>
                <div>
                  <h2 className="text-lg tracking-tight text-primary">{engine.name}</h2>
                  <p className="mt-2 max-w-2xl text-[0.875rem] leading-relaxed text-secondary">{engine.body}</p>
                </div>
                <ul className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
                  {engine.details.map((d) => (
                    <li key={d} className="font-mono text-[0.625rem] leading-relaxed text-tertiary">
                      — {d}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading
            eyebrow="Lifecycle"
            title="What happens when an application asks for context."
            description="The same eight stages apply to the dashboard, an API key and an exchange token. There is no privileged shortcut."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Authenticate", "Resolve a session cookie, API key hash or application token."],
              ["Authorize", "Check ownership, tenant, visibility, scope and revocation state."],
              ["Retrieve", "Draw candidates only from the authorized set."],
              ["Rank", "Blend keyword, vector and graph signals."],
              ["Re-check", "Verify each record again before it enters the response."],
              ["Respond", "Return a consistent envelope with a request id."],
              ["Audit", "Append an activity record without content."],
              ["Meter", "Record usage against the plan quota."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 35}>
                <div className="rounded-lg border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.5625rem] text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <ScrollText className="size-3 text-tertiary" />
                  </div>
                  <p className="mt-3 text-[0.8125rem] font-medium text-primary">{title}</p>
                  <p className="mt-1 text-[0.75rem] leading-relaxed text-tertiary">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page flex flex-col items-start justify-between gap-6 rounded-lg border border-border bg-surface p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="heading">See the request path in detail.</h2>
            <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-secondary">
              The platform page documents the data model, the policy order and how failures are handled.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="accent">MongoDB + Mongoose</Badge>
              <Badge tone="neutral">Next.js App Router</Badge>
              <Badge tone="neutral">Provider-agnostic AI</Badge>
            </div>
          </div>
          <Link
            href="/platform"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-4 py-2.5 text-[0.8125rem] text-primary transition-colors hover:border-accent/40"
          >
            Platform architecture
            <ArrowRight className="size-3.5 text-accent" />
          </Link>
        </div>
      </section>
    </>
  );
}
