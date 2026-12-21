import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Prose } from "@/components/marketing/page-shell";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Documentation",
  description: "CONTEXTOS API reference: authentication, contexts, search, query, exchange, errors and versioning.",
};

const TOC = [
  ["overview", "Overview"],
  ["auth", "Authentication"],
  ["contexts", "Contexts"],
  ["search", "Search"],
  ["query", "Query"],
  ["graph", "Graph"],
  ["exchange", "Context Exchange"],
  ["documents", "Documents"],
  ["developer", "Keys & applications"],
  ["errors", "Errors"],
  ["limits", "Rate limits & quotas"],
  ["versioning", "Versioning"],
];

const ENDPOINTS = [
  ["POST", "/api/v1/contexts", "context:write", "Create a context record"],
  ["GET", "/api/v1/contexts", "context:read", "List with filters and pagination"],
  ["GET", "/api/v1/contexts/:id", "context:read", "Read one record"],
  ["PATCH", "/api/v1/contexts/:id", "context:write", "Update (creates a version)"],
  ["DELETE", "/api/v1/contexts/:id", "context:write", "Owner-only permanent delete"],
  ["GET", "/api/v1/contexts/:id/versions", "context:read", "Version history"],
  ["POST", "/api/v1/search", "search:read", "Hybrid retrieval"],
  ["POST", "/api/v1/query", "context:read", "Grounded answer with citations"],
  ["POST", "/api/v1/exchange/request", "context:read", "Authorized context for an application"],
  ["GET", "/api/v1/graph", "graph:read", "Nodes and edges"],
  ["GET / POST", "/api/v1/integrations", "—", "Connected integrations"],
  ["GET", "/api/v1/activity", "activity:read", "Audit trail"],
  ["GET / POST", "/api/v1/documents", "context:read", "List or upload documents"],
];

export default function DocumentationPage() {
  return (
    <>
      <PageHero
        eyebrow="Documentation"
        title={<>API reference, v1.</>}
        description="Everything the platform exposes. Responses share one envelope; every request carries an id that appears in the audit trail."
      />

      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-24 space-y-1">
              <p className="eyebrow mb-3">Contents</p>
              {TOC.map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="block rounded px-2 py-1 text-[0.75rem] text-secondary transition-colors hover:bg-white/[0.04] hover:text-primary"
                >
                  {label}
                </a>
              ))}
            </nav>
          </aside>

          <div className="min-w-0">
            <Prose className="max-w-none">
              <section id="overview" className="scroll-mt-24">
                <h2 className="!mt-0">Overview</h2>
                <p>
                  Base URL: your deployment origin. All endpoints are prefixed with <code>/api/v1</code> and
                  return JSON. Successful responses use <code>{`{ ok: true, data, meta }`}</code>; failures use{" "}
                  <code>{`{ ok: false, error: { code, message, details? }, meta }`}</code>.
                </p>
                <div className="not-prose mt-4 overflow-hidden rounded-lg border border-border">
                  <div className="grid grid-cols-[80px_1fr_100px] gap-3 border-b border-border bg-white/[0.02] px-4 py-2 font-mono text-[0.5625rem] uppercase tracking-wider text-tertiary">
                    <span>Method</span>
                    <span>Path</span>
                    <span>Scope</span>
                  </div>
                  {ENDPOINTS.map(([method, path, scope, description]) => (
                    <div key={path} className="border-b border-border px-4 py-2.5 last:border-0">
                      <div className="grid grid-cols-[80px_1fr_100px] items-center gap-3">
                        <span className="font-mono text-[0.5625rem] text-accent">{method}</span>
                        <code className="truncate font-mono text-[0.6875rem] text-primary">{path}</code>
                        <span className="font-mono text-[0.5625rem] text-tertiary">{scope}</span>
                      </div>
                      <p className="mt-0.5 text-[0.6875rem] text-tertiary">{description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section id="auth" className="scroll-mt-24">
                <h2>Authentication</h2>
                <p>
                  Three credential types are accepted. The server resolves them in this order and never accepts a
                  user id from the request body or query string.
                </p>
                <ul>
                  <li>
                    <strong>Session cookie</strong> — <code>ctx_session</code>, HTTP-only, SameSite=Lax. Used by the
                    dashboard. Mutations additionally verify the request origin.
                  </li>
                  <li>
                    <strong>API key</strong> — <code>Authorization: Bearer ctx_live_…</code>. Scopes are fixed at
                    creation; only the prefix and a SHA-256 digest are stored.
                  </li>
                  <li>
                    <strong>Application token</strong> — <code>Authorization: Bearer ctx_at_…</code>. Issued by the
                    exchange flow, valid for one hour, limited to the approved scopes.
                  </li>
                </ul>
                <div className="not-prose mt-4">
                  <CodeTabs
                    samples={[
                      {
                        id: "h",
                        label: "Authenticated request",
                        language: "bash",
                        code: `curl https://your-contextos.app/api/v1/contexts \\
  -H "Authorization: Bearer ctx_live_…"`,
                      },
                      {
                        id: "fail",
                        label: "Denied",
                        language: "json",
                        code: `{
  "ok": false,
  "error": { "code": "FORBIDDEN", "message": "You do not have access to this resource." },
  "meta": { "requestId": "req_…" }
}`,
                      },
                    ]}
                  />
                </div>
              </section>

              <section id="contexts" className="scroll-mt-24">
                <h2>Contexts</h2>
                <h3>Create</h3>
                <p>
                  <code>POST /api/v1/contexts</code> — requires <code>context:write</code>. Fields:{" "}
                  <code>title</code> (required, ≤200), <code>description</code>, <code>content</code>,{" "}
                  <code>type</code> (one of eight), <code>tags</code> (≤20), <code>metadata</code>,{" "}
                  <code>visibility</code> (<code>private</code> | <code>organization</code> |{" "}
                  <code>exchange</code>), <code>organizationId</code>.
                </p>
                <p>
                  A successful create writes version 1, generates an embedding (unless the provider is unavailable)
                  and appends a <code>context.create</code> activity record.
                </p>
                <h3>List and filter</h3>
                <p>
                  <code>GET /api/v1/contexts?q=&amp;type=&amp;status=&amp;tag=&amp;sort=&amp;page=&amp;pageSize=</code>{" "}
                  — results are always bounded by the caller&apos;s visibility filter. Archived records are excluded
                  unless <code>status=archived</code> or <code>status=all</code>.
                </p>
                <h3>Update</h3>
                <p>
                  <code>PATCH /api/v1/contexts/:id</code> increments <code>version</code>, writes an immutable
                  snapshot and returns the updated record. Passing <code>{'status: "archived"'}</code> archives it;
                  restoring is the same call with <code>{'status: "active"'}</code>.
                </p>
                <h3>Delete</h3>
                <p>
                  <code>DELETE /api/v1/contexts/:id</code> is owner-only and permanent. It also removes versions,
                  relationships referencing the record and associated grants.
                </p>
              </section>

              <section id="search" className="scroll-mt-24">
                <h2>Search</h2>
                <p>
                  <code>POST /api/v1/search</code> with{" "}
                  <code>{`{ query, mode?: "hybrid" | "keyword" | "semantic", limit?, types? }`}</code>. The response
                  reports candidate and authorized counts plus per-signal scores so ranking is explainable.
                </p>
              </section>

              <section id="query" className="scroll-mt-24">
                <h2>Query</h2>
                <p>
                  <code>POST /api/v1/query</code> with <code>{`{ question, limit?, conversationId? }`}</code>. The
                  answer is generated only from authorized excerpts, returns <code>citations[]</code>, and records
                  token usage against your monthly quota. Missing information produces an explicit “not in your
                  records” response rather than a fabricated one.
                </p>
                <p>
                  Provider selection is deployment-level: <code>AI_PROVIDER=basic</code> (local grounded answers,
                  no key needed), <code>openai</code> (requires <code>OPENAI_API_KEY</code>) or{" "}
                  <code>openrouter</code> (requires <code>OPENROUTER_API_KEY</code>). A selected provider without
                  its key falls back to Basic mode instead of failing.
                </p>
              </section>

              <section id="graph" className="scroll-mt-24">
                <h2>Graph</h2>
                <p>
                  <code>GET /api/v1/graph?includeSuggestions=true</code> returns{" "}
                  <code>{`{ nodes, edges, truncated }`}</code>. Edges carry <code>source</code> (
                  <code>user</code> | <code>ai_suggested</code>), <code>status</code> and{" "}
                  <code>confidence</code>. Any edge whose endpoints are not both visible is dropped.
                </p>
              </section>

              <section id="exchange" className="scroll-mt-24">
                <h2>Context Exchange</h2>
                <ol>
                  <li>
                    Register an application in the dashboard. You receive a <code>client_id</code> and a one-time{" "}
                    <code>client_secret</code>.
                  </li>
                  <li>
                    Redirect the user to <code>GET /api/oauth/authorize</code> with{" "}
                    <code>response_type=code</code>, <code>client_id</code>, exact <code>redirect_uri</code>,{" "}
                    <code>scope</code>, <code>state</code>, <code>code_challenge</code> and{" "}
                    <code>code_challenge_method=S256</code>.
                  </li>
                  <li>
                    After approval, the user is redirected to your URI with <code>code</code> and{" "}
                    <code>state</code>. Codes expire in 10 minutes and are single-use.
                  </li>
                  <li>
                    <code>POST /api/oauth/token</code> with form fields{" "}
                    <code>grant_type=authorization_code</code>, <code>client_id</code>,{" "}
                    <code>client_secret</code>, <code>code</code>, <code>code_verifier</code>,{" "}
                    <code>redirect_uri</code>.
                  </li>
                  <li>
                    Call <code>POST /api/v1/exchange/request</code> with the bearer token. Only records with an
                    active grant are returned.
                  </li>
                  <li>
                    <code>POST /api/oauth/revoke</code> revokes a token. Revoking consent in the dashboard revokes
                    grants and tokens together.
                  </li>
                </ol>
                <div className="not-prose mt-4">
                  <CodeTabs
                    samples={[
                      {
                        id: "token",
                        label: "Token exchange",
                        language: "bash",
                        code: `curl -X POST https://your-contextos.app/api/oauth/token \\
  -d grant_type=authorization_code \\
  -d client_id=ctx_client_… \\
  -d client_secret=ctx_secret_… \\
  -d code=ctx_code_… \\
  -d code_verifier=… \\
  -d redirect_uri=https://app.example.com/callback`,
                      },
                      {
                        id: "resp",
                        label: "Response",
                        language: "json",
                        code: `{
  "access_token": "ctx_at_…",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "context:read search:read"
}`,
                      },
                    ]}
                  />
                </div>
              </section>

              <section id="documents" className="scroll-mt-24">
                <h2>Documents</h2>
                <p>
                  <code>POST /api/v1/documents</code> accepts <code>multipart/form-data</code> with a{" "}
                  <code>file</code> field (≤10 MB) and an optional <code>contextId</code>. Allowed types: TXT,
                  Markdown, CSV, JSON, PDF, DOCX. Text extraction is enabled for text formats; binary extraction
                  returns a clear failure state instead of silently storing an empty document.
                </p>
                <p>
                  <code>POST /api/v1/documents/:id/context</code> converts a processed document into a context
                  record.
                </p>
              </section>

              <section id="developer" className="scroll-mt-24">
                <h2>Keys and applications</h2>
                <p>
                  API keys are created in the dashboard or via <code>POST /api/v1/api-keys</code>. The plaintext
                  secret is returned exactly once. Applications are managed through{" "}
                  <code>/api/v1/applications</code>; rotating a client secret revokes outstanding tokens for that
                  application.
                </p>
              </section>

              <section id="errors" className="scroll-mt-24">
                <h2>Errors</h2>
                <div className="not-prose overflow-hidden rounded-lg border border-border">
                  {[
                    ["VALIDATION_ERROR", "422", "Field-level validation failed; details.fields lists each issue."],
                    ["UNAUTHENTICATED", "401", "Missing, invalid, expired or revoked credential."],
                    ["FORBIDDEN", "403", "Authenticated but not permitted (ownership, tenant, visibility)."],
                    ["INSUFFICIENT_SCOPE", "403", "Credential lacks the required scope."],
                    ["NOT_FOUND", "404", "Resource does not exist or is not visible to you."],
                    ["CONFLICT", "409", "Uniqueness conflict (e.g. email already registered)."],
                    ["QUOTA_EXCEEDED", "402", "Plan or AI quota reached."],
                    ["RATE_LIMITED", "429", "Too many requests; details.retryAfterMs is provided."],
                    ["PROVIDER_ERROR", "502", "Upstream AI or billing provider failed."],
                    ["INTERNAL_ERROR", "500", "Unexpected failure; the request id is logged."],
                  ].map(([code, status, meaning]) => (
                    <div key={code} className="flex flex-col gap-1 border-b border-border px-4 py-2.5 last:border-0 sm:flex-row sm:items-start sm:gap-4">
                      <code className="w-48 shrink-0 font-mono text-[0.6875rem] text-danger">{code}</code>
                      <span className="w-10 shrink-0 font-mono text-[0.625rem] text-tertiary">{status}</span>
                      <span className="text-[0.75rem] leading-relaxed text-secondary">{meaning}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section id="limits" className="scroll-mt-24">
                <h2>Rate limits and quotas</h2>
                <p>
                  Authentication endpoints are limited per IP; registration and login additionally apply per-email
                  throttling. Plan quotas bound active context records, storage, AI tokens and API keys, and are
                  enforced server-side before writes.
                </p>
              </section>

              <section id="versioning" className="scroll-mt-24">
                <h2>Versioning</h2>
                <p>
                  The contract is versioned in the path (<code>/api/v1</code>). Additive fields may appear without a
                  version bump; breaking changes ship under a new path prefix with an overlap period. Error codes
                  and the response envelope are stable within a version.
                </p>
                <p className="not-prose mt-6 flex flex-wrap gap-2">
                  <Badge tone="neutral">JSON only</Badge>
                  <Badge tone="neutral">Private, no-store responses</Badge>
                  <Badge tone="neutral">Request ids on every response</Badge>
                </p>
                <p className="mt-6 text-[0.8125rem]">
                  Need something not covered here?{" "}
                  <Link href="/contact">Tell us what you are building</Link>.
                </p>
              </section>
            </Prose>
          </div>
        </div>
      </div>
    </>
  );
}
