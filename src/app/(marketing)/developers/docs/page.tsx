import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Developer docs",
  description: "CONTEXTOS API quickstart: authentication, envelopes, errors and versioning.",
};

const ENDPOINTS = [
  ["GET", "/api/v1/contexts", "List visible records (pagination, filters)"],
  ["POST", "/api/v1/contexts", "Create a record"],
  ["GET", "/api/v1/contexts/:id", "Read one record"],
  ["PATCH", "/api/v1/contexts/:id", "Update and write a version"],
  ["DELETE", "/api/v1/contexts/:id", "Delete (owner only)"],
  ["POST", "/api/v1/search", "Keyword, semantic or hybrid search"],
  ["POST", "/api/v1/query", "Grounded answer with citations"],
  ["GET", "/api/v1/graph", "Nodes and relationships"],
  ["GET", "/api/v1/permissions/:id", "Inspect a grant"],
  ["GET", "/api/v1/notifications", "Account notifications"],
  ["POST", "/api/v1/webhooks", "Register an event endpoint"],
  ["POST", "/api/v1/collections", "Group records"],
];

export default function DeveloperDocsPage() {
  return (
    <>
      <PageHero
        eyebrow="Documentation"
        title={<>Everything is one envelope away.</>}
        description="Bearer authentication, JSON in and out, a request id on every response, and the same authorization policy the dashboard uses."
      >
        <Badge tone="accent" mono>
          v1
        </Badge>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading eyebrow="Quickstart" title="Authenticate, then read." />
            <div className="mt-5 space-y-4 text-[0.8125rem] leading-relaxed text-secondary">
              <p>
                Create a key in{" "}
                <a href="/app/api-keys" className="text-accent hover:opacity-80">
                  Developer credentials
                </a>
                , then send it as a bearer token. Keys carry explicit scopes; a key without{" "}
                <code className="text-accent-soft">context:read</code> receives{" "}
                <code className="text-accent-soft">403 insufficient_scope</code>.
              </p>
              <p>
                Responses are{" "}
                <code className="text-accent-soft">{`{ ok, data, meta: { requestId } }`}</code> on success and{" "}
                <code className="text-accent-soft">{`{ ok: false, error: { code, message } }`}</code> on failure.
                Status codes follow HTTP semantics: 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict,
                422 validation, 429 rate limited.
              </p>
              <p>
                Rate limits are applied per credential and endpoint. The window is one minute and the remaining
                allowance is reported in <code className="text-accent-soft">meta</code>.
              </p>
            </div>
          </div>
          <CodeTabs
            samples={[
              {
                id: "create",
                label: "Create",
                language: "bash",
                code: `curl -X POST https://your-contextos.app/api/v1/contexts \\
  -H "Authorization: Bearer ctx_live_…" \\
  -H "content-type: application/json" \\
  -d '{"title":"Working preferences","type":"preferences"}'`,
              },
              {
                id: "search",
                label: "Search",
                language: "bash",
                code: `curl -X POST https://your-contextos.app/api/v1/search \\
  -H "Authorization: Bearer ctx_live_…" \\
  -H "content-type: application/json" \\
  -d '{"query":"timezone","mode":"hybrid","limit":5}'`,
              },
            ]}
          />
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading eyebrow="Reference" title="Core endpoints" description="Every route below is implemented and exercised by the live verification suite." />
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-white/[0.02]">
                  {["Method", "Path", "Purpose"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ENDPOINTS.map(([method, path, purpose]) => (
                  <tr key={`${method} ${path}`} className="border-b border-border last:border-0">
                    <td className="px-4 py-2.5">
                      <Badge tone={method === "GET" ? "neutral" : "accent"} mono>
                        {method}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[0.6875rem] text-primary">{path}</td>
                    <td className="px-4 py-2.5 text-[0.75rem] text-secondary">{purpose}</td>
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
