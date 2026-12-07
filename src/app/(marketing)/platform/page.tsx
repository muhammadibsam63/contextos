import type { Metadata } from "next";
import { ArrowRight, Database, KeyRound, Network, ShieldCheck, Waypoints } from "lucide-react";
import { PageHero, SectionHeading, Prose } from "@/components/marketing/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { CodeTabs } from "@/components/marketing/code-tabs";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "CONTEXTOS platform architecture: MongoDB data model, retrieval pipeline, policy order and Context Exchange protocol.",
};

const MODELS = [
  ["User / Session", "Account, role, plan; hashed session tokens with TTL expiry."],
  ["Organization / Membership", "Tenant with role hierarchy: owner, admin, member, viewer."],
  ["Context / ContextVersion", "Record plus immutable snapshots on every save."],
  ["ContextRelationship", "Typed edge with source (user | ai_suggested) and status."],
  ["Document", "Uploaded file metadata, checksum, extraction state and text."],
  ["Application / AuthorizationCode", "OAuth client, redirect URIs, PKCE codes with TTL."],
  ["AccessToken / Consent / Permission", "Scoped tokens, consent state and per-record grants."],
  ["APIKey", "SHA-256 digest and prefix — the plaintext is never stored."],
  ["ActivityLog", "Append-only audit entries with actor, action, status."],
  ["AIConversation / AIMessage / UsageRecord", "Grounded answers, citations and token metering."],
  ["Integration / Webhook", "Encrypted credentials, delivery state and error tracking."],
  ["Subscription", "Plan state from the configured billing provider."],
];

export default function PlatformPage() {
  return (
    <>
      <PageHero
        eyebrow="Platform"
        title={<>How the context layer is actually constructed.</>}
        description="A request-path view of CONTEXTOS: the data model it persists, the order in which policy runs, and the boundaries that keep tenants separate."
      >
        <ButtonLink href="/documentation" size="md">
          API documentation
          <ArrowRight className="size-4" />
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Data model"
              title="Strict schemas with explicit indexes."
              description="Every collection is a Mongoose schema with validation, enums, timestamping and compound indexes for the queries the product actually issues."
            />
            <div className="mt-8 divide-y divide-border border-y border-border">
              {MODELS.map(([name, body], i) => (
                <Reveal key={name} delay={i * 25}>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
                    <p className="w-full shrink-0 font-mono text-[0.6875rem] text-primary sm:w-64">{name}</p>
                    <p className="text-[0.75rem] leading-relaxed text-secondary">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={80}>
            <div className="sticky top-24 space-y-3">
              <div className="rounded-lg border border-border bg-surface p-5">
                <div className="flex items-center gap-2">
                  <Database className="size-4 text-accent" strokeWidth={1.6} />
                  <p className="text-[0.8125rem] font-medium text-primary">Persistence guarantees</p>
                </div>
                <ul className="mt-4 space-y-2 font-mono text-[0.625rem] leading-relaxed text-tertiary">
                  <li>· UNIQUE (email), (slug), (token hash), (client id)</li>
                  <li>· UNIQUE (context, version) — snapshots never collide</li>
                  <li>· UNIQUE (from, to, type) — no duplicate edges</li>
                  <li>· TTL on sessions, auth codes and access tokens</li>
                  <li>· COMPOUND (owner, status, updatedAt) for lists</li>
                  <li>· TEXT index on title, description, content, tags</li>
                </ul>
              </div>
              <div className="rounded-lg border border-border bg-surface p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-accent" strokeWidth={1.6} />
                  <p className="text-[0.8125rem] font-medium text-primary">Policy order</p>
                </div>
                <ol className="mt-4 space-y-1.5 font-mono text-[0.625rem] leading-relaxed text-tertiary">
                  <li>1 · credential type + revocation</li>
                  <li>2 · scope presence</li>
                  <li>3 · ownership / grant</li>
                  <li>4 · organization membership + role</li>
                  <li>5 · visibility (private | organization | exchange)</li>
                  <li>6 · record status (active | archived)</li>
                </ol>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-y border-t border-border" id="retrieval">
        <div className="container-page">
          <SectionHeading
            eyebrow="Retrieval"
            title="A bounded pipeline, not a search box over everything."
            description="Retrieval cannot see beyond the caller's visibility filter. Candidates are filtered before ranking, and the returned set is re-checked against policy."
          />
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <Prose>
              <h2>Hybrid ranking</h2>
              <p>
                Each candidate receives a keyword score (title, tag and body frequency weighted by field) and a
                semantic score (cosine similarity over stored embeddings). The hybrid score is a weighted blend.
                When <code>ATLAS_VECTOR_INDEX</code> is configured, the semantic arm queries Atlas Vector Search;
                otherwise similarity is computed in-application over the authorized candidate pool.
              </p>
              <h2>Graph expansion</h2>
              <p>
                Confirmed relationships can pull a directly connected record into the result set. The expansion
                is re-filtered against the visibility query, so a neighbour you cannot read is never surfaced.
              </p>
              <h2>Grounded answers</h2>
              <p>
                The prompt contains only the numbered excerpts the caller may read. The system instruction
                requires inline citation markers and forbids inventing records. The response includes the citation
                list and the retrieved snippet for each source.
              </p>
            </Prose>
            <Reveal delay={60}>
              <CodeTabs
                samples={[
                  {
                    id: "pipeline",
                    label: "Pipeline",
                    language: "text",
                    code: `REQUEST
  → AUTHENTICATION      session | api key | oauth token
  → POLICY CHECK        scope, ownership, tenant, status
  → QUERY UNDERSTANDING tokenise, embed
  → CANDIDATES          visible set only (max 400)
  → AUTHORIZATION       re-filter candidates
  → RANKING             keyword × 0.55 + vector × 0.45
  → GRAPH EXPANSION     confirmed edges, re-filtered
  → RESPONSE            envelope + request id
  → AUDIT               activity record (no content)`,
                  },
                  {
                    id: "response",
                    label: "Response",
                    language: "json",
                    code: `{
  "ok": true,
  "data": {
    "query": "rollback plan",
    "mode": "hybrid",
    "candidates": 42,
    "results": [
      {
        "id": "66f1…",
        "title": "Atlas migration plan",
        "snippet": "…",
        "score": 0.8123,
        "signals": { "keyword": 0.7, "semantic": 0.9, "graph": 0 }
      }
    ]
  },
  "meta": { "requestId": "req_…" }
}`,
                  },
                ]}
              />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border" id="exchange">
        <div className="container-page">
          <SectionHeading
            eyebrow="Context Exchange"
            title="A token is a request, never an entitlement."
            description="An application token carries scopes, not data access. Each record it receives must carry an explicit grant created by the user's approval."
          />
          <div className="mt-10 grid gap-3 md:grid-cols-3">
            {[
              {
                icon: KeyRound,
                title: "Registration",
                body: "Client id plus a hashed client secret. Redirect URIs are exact-matched at authorize time.",
              },
              {
                icon: Waypoints,
                title: "Approval",
                body: "The user sees every requested scope in plain language, selects records, and may deny all.",
              },
              {
                icon: Network,
                title: "Enforcement",
                body: "Grants are checked on every read. Revoking consent removes grants and tokens in one action.",
              },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 50}>
                <div className="h-full rounded-lg border border-border bg-surface p-5">
                  <item.icon className="size-4 text-accent" strokeWidth={1.6} />
                  <p className="mt-4 text-[0.875rem] font-medium text-primary">{item.title}</p>
                  <p className="mt-1.5 text-[0.75rem] leading-relaxed text-secondary">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
