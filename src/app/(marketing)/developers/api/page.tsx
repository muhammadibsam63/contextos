import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { SCOPE_DESCRIPTIONS, SCOPES } from "@/lib/domain";

export const metadata: Metadata = {
  title: "API reference",
  description: "Scopes, objects and error codes for the CONTEXTOS v1 API.",
};

const OBJECTS = [
  { name: "Context", fields: "id, title, description, content, type, tags, visibility, version, status, timestamps" },
  { name: "Relationship", fields: "id, fromId, toId, type, note, createdAt" },
  { name: "Permission", fields: "id, applicationId, contextId, scopes, expiresAt, revokedAt" },
  { name: "Collection", fields: "id, name, slug, description, contextIds, timestamps" },
  { name: "Webhook", fields: "id, applicationId, url, events, active, failureCount" },
];

const ERRORS = [
  ["UNAUTHENTICATED", "401", "Missing, invalid, revoked or expired credential."],
  ["FORBIDDEN", "403", "Authenticated but not allowed for this record or action."],
  ["INSUFFICIENT_SCOPE", "403", "The credential lacks the scope this endpoint requires."],
  ["NOT_FOUND", "404", "The record does not exist or is not visible to you."],
  ["CONFLICT", "409", "Uniqueness violation, such as a duplicate collection name."],
  ["VALIDATION_ERROR", "422", "Request body or query failed schema validation."],
  ["RATE_LIMITED", "429", "Per-credential limit exceeded for the current window."],
];

export default function ApiReferencePage() {
  return (
    <>
      <PageHero
        eyebrow="API reference"
        title={<>Deterministic objects, enforced scopes.</>}
        description="The v1 surface is stable. Authorization is evaluated per request against the stored grant, never against anything the client sends."
      >
        <ButtonLink href="/developers/playground" size="md">
          Open the playground
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Scopes" title="Least privilege by default." />
            <ul className="mt-5 space-y-2">
              {SCOPES.map((scope) => (
                <li key={scope} className="rounded-lg border border-border bg-surface p-3">
                  <code className="font-mono text-[0.6875rem] text-accent-soft">{scope}</code>
                  <p className="mt-1 text-[0.75rem] text-secondary">{SCOPE_DESCRIPTIONS[scope]}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading eyebrow="Objects" title="What a response contains." />
            <ul className="mt-5 space-y-2">
              {OBJECTS.map((obj) => (
                <li key={obj.name} className="rounded-lg border border-border bg-surface p-3">
                  <p className="text-[0.8125rem] text-primary">{obj.name}</p>
                  <p className="mt-1 font-mono text-[0.625rem] leading-relaxed text-tertiary">{obj.fields}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading eyebrow="Errors" title="Failure is explicit." />
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-white/[0.02]">
                  {["Code", "Status", "Meaning"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ERRORS.map(([code, status, meaning]) => (
                  <tr key={code} className="border-b border-border last:border-0">
                    <td className="px-4 py-2.5 font-mono text-[0.6875rem] text-primary">{code}</td>
                    <td className="px-4 py-2.5 font-mono text-[0.6875rem] text-tertiary">{status}</td>
                    <td className="px-4 py-2.5 text-[0.75rem] text-secondary">{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
