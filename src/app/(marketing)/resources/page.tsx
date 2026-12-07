import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero, SectionHeading, Prose } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Resources",
  description: "Guides, reference material and design notes for building on the CONTEXTOS context layer.",
};

const LIBRARY = [
  {
    group: "Start here",
    items: [
      { title: "What a context layer is", href: "/documentation#concepts", note: "The problem, the model and the boundaries." },
      { title: "Platform overview", href: "/platform", note: "How the five engines share one data model." },
      { title: "Your first context record", href: "/register", note: "Create an account and a record in a minute." },
    ],
  },
  {
    group: "Build",
    items: [
      { title: "API reference", href: "/developers/api", note: "Authentication, envelopes, pagination, errors." },
      { title: "Developer docs", href: "/developers/docs", note: "Keys, scopes, rate limits and request logs." },
      { title: "Interactive playground", href: "/developers/playground", note: "Call retrieval against your own session." },
      { title: "Webhooks", href: "/developers/webhooks", note: "Signed events, retry semantics and secrets." },
    ],
  },
  {
    group: "Trust",
    items: [
      { title: "Security architecture", href: "/security", note: "Hashing, audit, tenancy, revocation." },
      { title: "Permission scopes", href: "/security#permissions", note: "Every scope and what it permits." },
      { title: "Known limitations", href: "/documentation#limitations", note: "What this release does not do." },
      { title: "Privacy", href: "/privacy", note: "What is stored and for how long." },
    ],
  },
];

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Resources"
        title={
          <>
            Everything needed to build on <span className="serif-accent text-gradient">context.</span>
          </>
        }
        description="Reference material written against this implementation — not a roadmap. If a mechanism is described here, it exists in the codebase; where a capability depends on credentials, that dependency is stated."
      >
        <ButtonLink href="/developers/docs">Open the docs</ButtonLink>
        <ButtonLink href="/documentation" variant="secondary">
          Read the concepts
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page">
          <SectionHeading
            eyebrow="Library"
            title="Three tracks: understand, build, verify."
            description="Each entry links to a page in this deployment. No gated PDFs and no dead links."
          />
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {LIBRARY.map((track) => (
              <div key={track.group}>
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.22em] text-[#FF7939]">{track.group}</p>
                <ul className="mt-4 space-y-2">
                  {track.items.map((item) => (
                    <li key={item.title}>
                      <Link
                        href={item.href}
                        className="group block rounded-xl border border-[rgba(255,247,239,0.09)] bg-[rgba(21,18,17,0.7)] p-4 transition-colors hover:border-[rgba(255,121,57,0.35)] hover:bg-[rgba(30,24,22,0.9)]"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="text-[0.875rem] font-medium text-[#FFF7EF]">{item.title}</span>
                          <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-[#8D7A75] transition-colors group-hover:text-[#FF7939]" />
                        </span>
                        <span className="mt-1 block text-[0.75rem] leading-relaxed text-[#B9A29B]">{item.note}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHeading
            eyebrow="Method"
            title="How this product is documented."
            description="Three documents in the repository define the truth of the build. Marketing copy follows them; it never leads them."
          />
          <Prose>
            <h2 className="!mt-0">PROJECT_STATUS.md</h2>
            <p>
              The verification record: which commands passed, which routes compile, which phases are complete and
              which design decisions deviated from the original brief.
            </p>
            <h2>KNOWN_LIMITATIONS.md</h2>
            <p>
              An explicit list of what is missing — email delivery, document text extraction, billing provider,
              federated sign-in, multi-region and real-time collaboration — so nobody has to infer it from missing UI.
            </p>
            <h2>API.md and DATABASE.md</h2>
            <p>
              Endpoint shapes, scopes and error codes; collections, indexes and the relationship between records,
              versions, memberships and grants.
            </p>
          </Prose>
        </div>
      </section>
    </>
  );
}
