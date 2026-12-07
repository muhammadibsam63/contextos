import type { Metadata } from "next";
import { ArrowRight, Braces, KeyRound, Terminal, Webhook } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { SCOPE_DESCRIPTIONS, SCOPES } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Developers",
  description: "CONTEXTOS developer platform: API keys, scopes, OAuth applications, webhooks and API reference.",
};

export default function DevelopersPage() {
  return (
    <>
      <PageHero
        eyebrow="Developers"
        title={<>Build against the context layer.</>}
        description="A versioned HTTP API with a consistent envelope, request ids, hashed credentials and the same policy engine that protects the dashboard."
      >
        <ButtonLink href="/register" size="md">
          Create a workspace
          <ArrowRight className="size-4" />
        </ButtonLink>
        <ButtonLink href="/documentation" size="md" variant="secondary">
          API reference
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div>
            <SectionHeading
              eyebrow="Quickstart"
              title="Three calls to a grounded answer."
              description="Create a context record, search it, then ask a question. Every response carries a request id you can match to the audit trail."
            />
            <div className="mt-6 space-y-3">
              {[
                { icon: KeyRound, title: "Create an API key", body: "Settings → API keys. The secret is shown once; only its SHA-256 digest is stored." },
                { icon: Terminal, title: "Call the API", body: "Bearer authentication. Scopes are enforced per key, per endpoint." },
                { icon: Webhook, title: "Receive webhooks", body: "Registered per application with an HMAC secret; delivery failures are recorded." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-lg border border-border bg-surface p-4">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.6} />
                  <div>
                    <p className="text-[0.8125rem] font-medium text-primary">{item.title}</p>
                    <p className="mt-0.5 text-[0.75rem] leading-relaxed text-secondary">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Reveal delay={60}>
            <CodeTabs
              samples={[
                {
                  id: "js",
                  label: "JavaScript",
                  language: "ts",
                  code: `const CONTEXTOS = "https://your-contextos.app";
const KEY = process.env.CONTEXTOS_KEY;

const created = await fetch(\`\${CONTEXTOS}/api/v1/contexts\`, {
  method: "POST",
  headers: {
    authorization: \`Bearer \${KEY}\`,
    "content-type": "application/json",
  },
  body: JSON.stringify({
    title: "Rollback procedure",
    type: "technical",
    tags: ["runbook"],
    content: "If read latency regresses, revert the router…",
    visibility: "private",
  }),
}).then((r) => r.json());

const answer = await fetch(\`\${CONTEXTOS}/api/v1/query\`, {
  method: "POST",
  headers: {
    authorization: \`Bearer \${KEY}\`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ question: "When do we roll back?" }),
}).then((r) => r.json());

console.log(answer.data.answer);
console.log(answer.data.citations);`,
                },
                {
                  id: "curl",
                  label: "cURL",
                  language: "bash",
                  code: `curl -X POST https://your-contextos.app/api/v1/search \\
  -H "Authorization: Bearer $CONTEXTOS_KEY" \\
  -H "content-type: application/json" \\
  -d '{"query":"rollback","mode":"hybrid"}'`,
                },
                {
                  id: "error",
                  label: "Error",
                  language: "json",
                  code: `{
  "ok": false,
  "error": {
    "code": "INSUFFICIENT_SCOPE",
    "message": "This credential lacks the \\"context:write\\" scope.",
    "details": { "required": "context:write", "granted": ["context:read"] }
  },
  "meta": { "requestId": "req_7a3f…" }
}`,
                },
              ]}
            />
          </Reveal>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading
            eyebrow="Scopes"
            title="Five scopes. Least privilege by default."
            description="Applications may only request scopes they registered. Keys are limited to what you select at creation."
          />
          <div className="mt-8 overflow-hidden rounded-lg border border-border">
            {SCOPES.map((scope) => (
              <div key={scope} className="flex flex-col gap-1 border-b border-border bg-surface p-4 last:border-0 sm:flex-row sm:items-center sm:gap-6">
                <code className="w-full shrink-0 font-mono text-[0.75rem] text-accent sm:w-40">{scope}</code>
                <p className="text-[0.75rem] leading-relaxed text-secondary">{SCOPE_DESCRIPTIONS[scope]}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="neutral">Rate limited per credential</Badge>
            <Badge tone="neutral">Idempotent by request id</Badge>
            <Badge tone="neutral">No secret in client bundles</Badge>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page rounded-lg border border-border bg-surface p-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Braces className="size-4 text-accent" />
                <p className="eyebrow">Reference</p>
              </div>
              <h2 className="heading mt-3">Every endpoint, parameter and error code.</h2>
              <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-secondary">
                Including the exchange protocol, webhook signature format and versioning policy.
              </p>
            </div>
            <ButtonLink href="/documentation" size="md">
              Open documentation
              <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
