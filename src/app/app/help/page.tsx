import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Command, KeyRound, LifeBuoy, ShieldCheck, Terminal } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Help" };
export const dynamic = "force-dynamic";

const TOPICS = [
  {
    icon: BookOpen,
    title: "Create and organize context",
    body: "Records are the unit of context. Give each a title, a type and tags; add related records in the graph so retrieval can expand through them.",
    href: "/app/contexts/new",
    cta: "Create a record",
  },
  {
    icon: KeyRound,
    title: "Call the API",
    body: "Issue a scoped key, then send it as a bearer token. Keys are hashed at rest and inherit your visibility rules — they never widen access.",
    href: "/app/api-keys",
    cta: "Manage keys",
  },
  {
    icon: ShieldCheck,
    title: "Control what applications can read",
    body: "Applications request named scopes. You approve a specific set of records per consent, and revoke at any time from Exchange.",
    href: "/app/exchange",
    cta: "Review consents",
  },
  {
    icon: Terminal,
    title: "Webhooks and delivery",
    body: "Register an https endpoint per application and choose events. Paused endpoints receive nothing; signatures are verified with the endpoint secret.",
    href: "/app/webhooks",
    cta: "Configure webhooks",
  },
  {
    icon: Command,
    title: "Move faster",
    body: "Press Ctrl/⌘ + K anywhere in the workspace to jump to a page, start a record or open search.",
    href: "/app/search",
    cta: "Open search",
  },
  {
    icon: LifeBuoy,
    title: "Recover access",
    body: "Password reset email is not enabled in this build. An operator can reset a password with the documented CLI script; ask your administrator.",
    href: "/documentation",
    cta: "Read the docs",
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Support"
        title="Help"
        description="How the pieces fit together, and where to go for each task."
      />
      <div className="grid gap-3 md:grid-cols-2">
        {TOPICS.map((topic) => (
          <section key={topic.title} className="panel p-4">
            <topic.icon className="size-4 text-accent" strokeWidth={1.6} />
            <h2 className="mt-3 text-[0.875rem] font-medium text-primary">{topic.title}</h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">{topic.body}</p>
            <Link href={topic.href} className="mt-3 inline-block text-[0.6875rem] text-accent hover:opacity-80">
              {topic.cta} →
            </Link>
          </section>
        ))}
      </div>
      <section className="rounded-lg border border-border bg-surface p-4">
        <p className="text-[0.8125rem] font-medium text-primary">Known limitations</p>
        <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
          Email delivery, PDF/DOCX extraction, live billing and multi-instance rate limiting are not enabled in this
          build. The repository documents each gap in <code className="text-accent-soft">KNOWN_LIMITATIONS.md</code>.
        </p>
      </section>
    </div>
  );
}
