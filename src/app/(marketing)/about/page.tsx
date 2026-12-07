import type { Metadata } from "next";
import { PageHero, SectionHeading, Prose } from "@/components/marketing/page-shell";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Why CONTEXTOS exists: user-controlled, interoperable, permission-aware context infrastructure.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={<>The internet has no context layer.</>}
        description="Applications accumulate fragments of who you are, what you are working on and what you have decided. None of them share a model, a permission system or a record of access. CONTEXTOS is an attempt to build that missing layer properly."
      />

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <Prose>
            <h2 className="!mt-0">Why a layer, not another app</h2>
            <p>
              Another notes app does not fix fragmentation — it adds a silo. The useful abstraction is below the
              application: a durable store for context, a graph of how it relates, a retrieval engine that respects
              authorization, and a consent protocol applications can implement.
            </p>
            <h2>What we refuse to do</h2>
            <p>
              We do not claim interoperability with systems that have no working integration. We do not display
              customer logos, testimonials or usage statistics we cannot verify. We do not describe a feature as
              complete when it is a placeholder, and we do not simulate a successful payment or a live connection.
            </p>
            <p>
              Where a capability depends on credentials this deployment does not have — an AI provider, a mail
              provider, object storage, a billing provider — the interface exists and the configuration gap is
              documented in the product itself.
            </p>
            <h2>How it is built</h2>
            <p>
              A single Next.js application with server-rendered routes, a MongoDB data layer modelled with Mongoose,
              a service layer that owns every policy decision, and a versioned HTTP API. The design system is built
              on explicit tokens rather than a component template, and motion is used to explain state changes
              rather than to decorate them.
            </p>
          </Prose>

          <div className="space-y-3">
            {[
              ["01", "User control", "You own the records. Access is granted, scoped and revocable."],
              ["02", "Interoperability", "A protocol and an API, not a private format."],
              ["03", "Permission-aware retrieval", "Ranking never runs over data you cannot read."],
              ["04", "Portability", "Structured export of records, versions and relationships."],
              ["05", "Traceability", "Every consequential action produces an audit record."],
              ["06", "Honesty", "No fabricated metrics, logos, integrations or certifications."],
            ].map(([num, title, body]) => (
              <div key={num} className="rounded-lg border border-border bg-surface p-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[0.5625rem] text-accent">{num}</span>
                  <p className="text-[0.875rem] font-medium text-primary">{title}</p>
                </div>
                <p className="mt-1 pl-8 text-[0.75rem] leading-relaxed text-secondary">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading
            eyebrow="Status"
            title="A working platform, documented as it is."
            description="The implementation status of every engine, test coverage and known limitation is published in the repository rather than asserted in marketing copy."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/documentation" variant="secondary">
              Read the documentation
              <ArrowRight className="size-3.5" />
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              Contact
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
