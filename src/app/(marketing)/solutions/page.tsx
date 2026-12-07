import type { Metadata } from "next";
import { ArrowRight, Boxes, FileStack, GitBranch, Fingerprint } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Solutions",
  description: "CONTEXTOS for personal knowledge, development teams, business workspaces and research.",
};

const SOLUTIONS = [
  {
    id: "personal",
    icon: Fingerprint,
    eyebrow: "Personal",
    title: "Your own context, under your control.",
    body: "Store the facts, preferences and history that applications keep asking you to repeat. Grant an assistant access to one project instead of your entire archive, and revoke it the moment you change your mind.",
    points: [
      "Typed personal records with tags and metadata",
      "Private by default — never visible to a tenant",
      "Export everything as JSON whenever you want",
      "Delete the account and its records permanently",
    ],
    flow: ["Create context", "Connect an assistant", "Select records", "Revoke when done"],
  },
  {
    id: "development",
    icon: GitBranch,
    eyebrow: "Development",
    title: "Decisions, runbooks and research in one graph.",
    body: "Link the reasoning behind an architecture decision to the runbook, the incident and the migration project. An agent answering “why did we do this?” can cite the decision record rather than guessing.",
    points: [
      "Scoped API keys for CI and internal tooling",
      "Relationship types for references and dependencies",
      "Version history with restore",
      "Hybrid retrieval over technical context",
    ],
    flow: ["Import documents", "Relate records", "Query with citations", "Audit every read"],
  },
  {
    id: "business",
    icon: Boxes,
    eyebrow: "Business",
    title: "A workspace where shared context is a decision.",
    body: "Create an organization, invite members and publish only the context that belongs to the team. Personal records stay outside tenant scope, even for administrators.",
    points: [
      "Role hierarchy: owner, admin, member, viewer",
      "Organization-visible context, separate from private",
      "Tenant-scoped queries on every request",
      "Activity records for membership changes",
    ],
    flow: ["Create organization", "Invite members", "Publish shared context", "Review activity"],
  },
  {
    id: "research",
    icon: FileStack,
    eyebrow: "Research",
    title: "Sources stay attached to findings.",
    body: "Process text documents into searchable context, then explore how findings relate. Answers carry citations back to the record and its version, so a claim can always be traced.",
    points: [
      "TXT, Markdown, CSV and JSON extraction",
      "Document → context conversion with embeddings",
      "Research context type and tagging",
      "Suggested relationships you confirm or reject",
    ],
    flow: ["Upload source", "Convert to context", "Ask questions", "Trace citations"],
  },
];

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Solutions"
        title={<>Four ways to structure a digital world.</>}
        description="Each solution uses the same platform primitives — context records, relationships, permissions and audit. Nothing here depends on a specific integration being connected."
      >
        <ButtonLink href="/register" size="md">
          Start free
          <ArrowRight className="size-4" />
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page space-y-4">
          {SOLUTIONS.map((s, i) => (
            <Reveal key={s.id} delay={i * 50}>
              <article id={s.id} className="scroll-mt-24 rounded-lg border border-border bg-surface p-6 sm:p-8">
                <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="grid size-10 place-items-center rounded-md border border-border bg-surface-elevated">
                        <s.icon className="size-4 text-accent" strokeWidth={1.6} />
                      </div>
                      <span className="eyebrow">{s.eyebrow}</span>
                    </div>
                    <h2 className="heading mt-5">{s.title}</h2>
                    <p className="mt-3 max-w-xl text-[0.875rem] leading-relaxed text-secondary">{s.body}</p>
                    <ol className="mt-6 flex flex-wrap items-center gap-2">
                      {s.flow.map((step, idx) => (
                        <li key={step} className="flex items-center gap-2">
                          <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-wide text-secondary">
                            {step}
                          </span>
                          {idx < s.flow.length - 1 && <ArrowRight className="size-3 text-tertiary" />}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {s.points.map((p) => (
                      <li
                        key={p}
                        className="rounded-md border border-border bg-bg/40 p-3 text-[0.75rem] leading-relaxed text-secondary"
                      >
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading
            eyebrow="Not listed?"
            title="If the primitives fit, the solution fits."
            description="Context records, typed relationships, scoped access and grounded retrieval cover most knowledge-heavy workflows. If you need an integration that does not exist yet, the adapter interface is documented rather than simulated."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/contact" variant="secondary">
              Discuss your workflow
            </ButtonLink>
            <ButtonLink href="/documentation" variant="outline">
              Read the docs
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
