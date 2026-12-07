import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/marketing/page-shell";
import { LiveGraphDemo } from "@/components/marketing/live-graph-demo";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { PricingTable } from "@/components/marketing/pricing-table";
import {
  Fa,
  faArrowRight,
  faArrowUpRightFromSquare,
  faBolt,
  faChartLine,
  faCheck,
  faCircleCheck,
  faCode,
  faCodeBranch,
  faCube,
  faCubes,
  faDatabase,
  faDiagramProject,
  faFingerprint,
  faGaugeHigh,
  faKey,
  faLayerGroup,
  faLock,
  faMagnifyingGlass,
  faNetworkWired,
  faPlug,
  faPowerOff,
  faQuoteLeft,
  faRoute,
  faSatelliteDish,
  faScroll,
  faShieldHalved,
  faSitemap,
  faTerminal,
  faWandMagicSparkles,
} from "@/components/ui/fa";

/* ═══════════════════════════════════════════════════════════════
   03 — FIVE ENGINES  ·  bento composition
   ═══════════════════════════════════════════════════════════════ */

const ENGINES = [
  {
    code: "A",
    name: "Context Core",
    icon: faLayerGroup,
    body: "Structured records with typed fields, tags, metadata, versioning and archival — the durable substrate every other engine reads from.",
    points: ["Versioned edits", "Archive / restore", "Export & import"],
  },
  {
    code: "B",
    name: "Context Graph",
    icon: faDiagramProject,
    body: "Typed relationships between records, projects, documents and applications. Suggestions stay marked as suggestions until you confirm them.",
    points: ["7 edge types", "AI suggestions flagged", "Inspectable provenance"],
  },
  {
    code: "C",
    name: "Context Intelligence",
    icon: faWandMagicSparkles,
    body: "Hybrid retrieval and grounded answers. The model only receives records you may read, and every answer cites them.",
    points: ["Semantic + keyword", "Citations on answers", "Provider abstraction"],
  },
  {
    code: "D",
    name: "Context Exchange",
    icon: faRoute,
    body: "A consent-first protocol: register, request scopes, approve, exchange a code for a short-lived scoped token.",
    points: ["PKCE authorization code", "Per-record grants", "Instant revocation"],
  },
  {
    code: "E",
    name: "Context Governance",
    icon: faShieldHalved,
    body: "Ownership, organization roles, application scopes and an append-only audit trail — enforced server-side on every request.",
    points: ["Tenant isolation", "Audit records", "Consent history"],
  },
];

export function FiveEngines() {
  const feature = ENGINES[0]!;
  const rest = ENGINES.slice(1);

  return (
    <section className="relative overflow-hidden border-t border-border py-20 sm:py-28" id="engines">
      <span
        aria-hidden
        className="background-numeral pointer-events-none absolute -left-6 top-6 select-none text-[18vw] leading-none opacity-60"
      >
        03
      </span>
      <div className="container-page relative">
        <SectionHeading
          index="03"
          eyebrow="Five intelligence engines"
          title={
            <>
              One platform, five engines that share{" "}
              <span className="editorial-italic text-gradient">the same truth.</span>
            </>
          }
          description="Each engine is a layer of the same architecture, not a separate dashboard bolted onto a landing page. They share one data model, one policy engine and one audit trail."
          action={
            <ButtonLink href="/platform" variant="outline" size="sm" className="rounded-full">
              Full architecture
              <Fa icon={faArrowRight} className="size-2.5" />
            </ButtonLink>
          }
        />

        <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {/* feature tile */}
          <Reveal className="md:col-span-2 lg:col-span-2">
            <article className="metal-edge group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-2xl bg-[linear-gradient(150deg,rgba(38,26,22,0.9),rgba(9,9,9,0.92))] p-6 sm:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full opacity-60 blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(255,87,34,0.28), transparent 70%)" }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-16 right-2 select-none font-display text-[13rem] font-medium leading-none text-[rgba(255,247,239,0.045)]"
              >
                A
              </span>

              <div className="relative flex items-start justify-between">
                <span className="grid size-11 place-items-center rounded-xl border border-[rgba(255,209,102,0.3)] bg-[rgba(255,87,34,0.1)] text-[#FFD166]">
                  <Fa icon={feature.icon} className="size-4" />
                </span>
                <span className="font-mono text-[0.5rem] uppercase tracking-[0.24em] text-[#8D7A75]">
                  Engine {feature.code} · Core
                </span>
              </div>

              <h3 className="relative mt-6 font-display text-[1.6rem] font-medium tracking-[-0.02em] text-[#FFF7EF] sm:text-[1.9rem]">
                {feature.name}
              </h3>
              <p className="relative mt-3 max-w-md text-[0.8125rem] leading-relaxed text-[#B9A29B]">
                {feature.body}
              </p>

              <ul className="relative mt-auto flex flex-wrap gap-2 pt-6">
                {feature.points.map((p) => (
                  <li
                    key={p}
                    className="rounded-full border border-[rgba(255,247,239,0.1)] px-3 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-[#C9B3AB]"
                  >
                    {p}
                  </li>
                ))}
              </ul>

              <svg
                aria-hidden
                viewBox="0 0 100 100"
                className="pointer-events-none absolute right-6 top-1/2 hidden h-40 w-40 -translate-y-1/2 opacity-70 lg:block"
              >
                <ellipse cx="50" cy="50" rx="42" ry="15" fill="none" stroke="rgba(255,209,102,0.35)" strokeWidth="0.4" />
                <ellipse cx="50" cy="50" rx="30" ry="30" fill="none" stroke="rgba(255,87,34,0.22)" strokeWidth="0.35" />
                <circle cx="50" cy="50" r="6" fill="#FF5722" opacity="0.7" />
                <circle cx="92" cy="50" r="1.6" fill="#FFD166" />
                <circle cx="50" cy="20" r="1.2" fill="#F43F83" />
                <circle cx="20" cy="67" r="1.2" fill="#F5D6A4" />
              </svg>
            </article>
          </Reveal>

          {rest.map((engine, i) => (
            <Reveal key={engine.code} delay={i * 55} className="h-full">
              <article className="group flex h-full flex-col rounded-2xl border border-border bg-surface/80 p-5 transition-all duration-500 hover:-translate-y-0.5 hover:border-[rgba(255,121,57,0.32)] hover:bg-surface-elevated">
                <div className="flex items-start justify-between">
                  <span className="grid size-9 place-items-center rounded-lg border border-border bg-surface-elevated text-[#FF7939] transition-colors group-hover:border-[rgba(255,209,102,0.35)] group-hover:text-[#FFD166]">
                    <Fa icon={engine.icon} className="size-3.5" />
                  </span>
                  <span className="font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#5f4f4b]">
                    {engine.code}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[1rem] font-medium text-[#FFF7EF]">{engine.name}</h3>
                <p className="mt-2 flex-1 text-[0.75rem] leading-relaxed text-[#B9A29B]">{engine.body}</p>
                <ul className="mt-5 space-y-1.5 border-t border-border pt-4">
                  {engine.points.map((p) => (
                    <li key={p} className="flex items-center gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-[#8D7A75]">
                      <Fa icon={faCheck} className="size-2 text-[#FF7939]" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   04 — LIVE GRAPH  ·  framed instrument
   ═══════════════════════════════════════════════════════════════ */

export function LiveGraphSection() {
  return (
    <section className="relative border-t border-border py-20 sm:py-28">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[0.5625rem] tracking-[0.22em] text-accent">04</span>
              <span className="h-px w-8 bg-[rgba(255,121,57,0.4)]" />
              <span className="eyebrow">Live context graph</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[0.98] tracking-[-0.04em] text-[#FFF7EF]">
              Relationships you can see,{" "}
              <span className="editorial-italic text-gradient">inspect and correct.</span>
            </h2>
            <p className="mt-5 max-w-md text-pretty text-[0.875rem] leading-relaxed text-[#B9A29B]">
              The graph is built from persisted records — never generated decoration. Filter by node
              type, inspect an edge and trace it back to the record that created it.
            </p>

            <ul className="mt-8 space-y-0 divide-y divide-[rgba(255,247,239,0.08)] border-y border-[rgba(255,247,239,0.08)]">
              {[
                [faDatabase, "Grounded", "Nodes and edges are read from your database, scoped to what you own or share."],
                [faWandMagicSparkles, "Honest", "AI-suggested relationships are labelled, carry a confidence score and wait for your decision."],
                [faRoute, "Navigable", "Every node links back to the source record and its version history."],
              ].map(([icon, title, body], i) => (
                <li key={String(title)} className="flex items-start gap-4 py-4">
                  <span className="mt-0.5 font-mono text-[0.5rem] text-[#5f4f4b]">{String(i + 1).padStart(2, "0")}</span>
                  <Fa icon={icon as never} className="mt-0.5 size-3 shrink-0 text-[#FF7939]" />
                  <div>
                    <p className="text-[0.8125rem] font-medium text-[#FFF7EF]">{title as string}</p>
                    <p className="mt-1 text-[0.75rem] leading-relaxed text-[#8D7A75]">{body as string}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <ButtonLink href="/register" variant="secondary" size="sm" className="group rounded-full">
                Build your own graph
                <Fa icon={faArrowUpRightFromSquare} className="size-2.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </ButtonLink>
            </div>
          </div>

          <Reveal>
            <div className="metal-edge relative rounded-2xl bg-[linear-gradient(180deg,rgba(30,24,22,0.85),rgba(9,9,9,0.9))] p-2.5">
              <div className="mb-2.5 flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#FF5722]" />
                  <span className="size-1.5 rounded-full bg-[#FFD166]/60" />
                  <span className="size-1.5 rounded-full bg-[#F43F83]/60" />
                  <span className="ml-2 font-mono text-[0.5rem] uppercase tracking-[0.18em] text-[#8D7A75]">
                    context graph · live
                  </span>
                </div>
                <Fa icon={faChartLine} className="size-2.5 text-[#5f4f4b]" />
              </div>
              <div className="overflow-hidden rounded-xl border border-[rgba(255,247,239,0.07)] bg-[#0b0908]">
                <LiveGraphDemo />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   05 — EXCHANGE  ·  protocol timeline
   ═══════════════════════════════════════════════════════════════ */

const EXCHANGE_STEPS = [
  ["01", "Register", "Create an application, register redirect URIs and the scopes it may request."],
  ["02", "Request", "The application redirects the user with a PKCE challenge and requested scopes."],
  ["03", "Review", "The user sees each scope in plain language and selects which records to share."],
  ["04", "Exchange", "A single-use code is exchanged for a one-hour scoped access token."],
  ["05", "Retrieve", "Every request is re-authorized. Revocation takes effect immediately."],
  ["06", "Record", "Each exchange and retrieval writes an audit entry with a request id."],
];

export function ExchangeSection() {
  return (
    <section className="relative overflow-hidden border-t border-border py-20 sm:py-28" id="exchange">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(70% 60% at 80% 0%, rgba(135,55,168,0.12), transparent 65%)" }}
      />
      <div className="container-page relative">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHeading
            index="05"
            eyebrow="Context exchange"
            title={
              <>
                Applications request. <span className="editorial-italic text-[#F5D6A4]">You decide.</span>{" "}
                The platform enforces.
              </>
            }
            description="Context Exchange is a consent-first protocol built on an authorization-code flow with PKCE. A token alone never grants access to your whole context database."
          />
          <ButtonLink href="/documentation#exchange" variant="outline" size="sm" className="rounded-full">
            Read the protocol
            <Fa icon={faArrowRight} className="size-2.5" />
          </ButtonLink>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <ol className="relative">
            <span aria-hidden className="absolute bottom-4 left-[13px] top-4 w-px bg-[linear-gradient(180deg,rgba(255,209,102,0.5),rgba(255,87,34,0.2),transparent)]" />
            {EXCHANGE_STEPS.map(([num, title, body], i) => (
              <Reveal key={num} as="li" delay={i * 40} className="relative flex gap-5 pb-7 last:pb-0">
                <span className="relative z-10 mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-[rgba(255,209,102,0.3)] bg-[#0d0b0a] font-mono text-[0.5rem] text-[#FFD166]">
                  {num}
                </span>
                <div>
                  <p className="font-display text-[0.9375rem] font-medium text-[#FFF7EF]">{title}</p>
                  <p className="mt-1 max-w-sm text-[0.75rem] leading-relaxed text-[#8D7A75]">{body}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={80}>
            <div className="space-y-3">
              <div className="metal-edge rounded-2xl bg-surface/90 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#8D7A75]">
                    Scope review · example
                  </p>
                  <Fa icon={faFingerprint} className="size-3 text-[#FF7939]" />
                </div>
                <div className="mt-4 space-y-2">
                  {[
                    ["context:read", "Read the context records you select", true],
                    ["search:read", "Search across those records", true],
                    ["graph:read", "Read relationships between them", false],
                    ["activity:read", "Read your account activity log", false],
                  ].map(([scope, description, granted]) => (
                    <div
                      key={String(scope)}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-bg/50 px-3 py-2.5"
                    >
                      <div>
                        <p className="font-mono text-[0.6875rem] text-primary">{scope}</p>
                        <p className="mt-0.5 text-[0.6875rem] text-tertiary">{description}</p>
                      </div>
                      <Badge tone={granted ? "accent" : "muted"}>{granted ? "Granted" : "Denied"}</Badge>
                    </div>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-[#5f4f4b]">
                  <Fa icon={faLock} className="size-2 text-[#FFD166]" />
                  5 records selected · token expires in 1 hour
                </p>
              </div>
              <CodeTabs
                samples={[
                  {
                    id: "authorize",
                    label: "Authorize",
                    language: "http",
                    code: `GET /api/oauth/authorize
  ?response_type=code
  &client_id=ctx_client_8f2a…
  &redirect_uri=https://app.example.com/callback
  &scope=context:read%20search:read
  &state=f4c1…
  &code_challenge=B6d1…
  &code_challenge_method=S256`,
                  },
                  {
                    id: "retrieve",
                    label: "Retrieve",
                    language: "bash",
                    code: `curl https://your-contextos.app/api/v1/exchange/request \\
  -H "Authorization: Bearer ctx_at_…" \\
  -H "content-type: application/json" \\
  -d '{"types":["project"],"limit":20}'

# → only records with an active grant are returned.
# → each response includes an audit request id.`,
                  },
                ]}
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   06 — DEVELOPER  ·  terminal + endpoint index
   ═══════════════════════════════════════════════════════════════ */

export function DeveloperSection() {
  return (
    <section className="relative overflow-hidden border-t border-border py-20 sm:py-28">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[0.5625rem] tracking-[0.22em] text-accent">06</span>
              <span className="h-px w-8 bg-[rgba(255,121,57,0.4)]" />
              <span className="eyebrow">Developer infrastructure</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2rem,4.2vw,3.8rem)] font-medium leading-[0.96] tracking-[-0.04em] text-[#FFF7EF]">
              A versioned API with the same{" "}
              <span className="editorial-italic text-gradient">policy engine</span> behind it.
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-[0.875rem] leading-relaxed text-[#8D7A75]">
              Keys are hashed at rest and shown once. Every endpoint returns the same envelope, carries a
              request id and enforces the same authorization rules as the dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-[#8D7A75]">
            {[
              [faTerminal, "REST · v1"],
              [faGaugeHigh, "Rate limited"],
              [faKey, "Scoped keys"],
            ].map(([icon, label]) => (
              <span
                key={String(label)}
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5"
              >
                <Fa icon={icon as never} className="size-2 text-[#FF7939]" />
                {label as string}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div className="metal-edge overflow-hidden rounded-2xl bg-[#0b0908]">
              <div className="flex items-center justify-between border-b border-[rgba(255,247,239,0.07)] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Fa icon={faCode} className="size-2.5 text-[#FF7939]" />
                  <span className="font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#8D7A75]">
                    quickstart.sh
                  </span>
                </div>
                <span className="font-mono text-[0.5rem] text-[#5f4f4b]">bash</span>
              </div>
              <CodeTabs
                samples={[
                  {
                    id: "create",
                    label: "Create",
                    language: "bash",
                    code: `curl -X POST https://your-contextos.app/api/v1/contexts \\
  -H "Authorization: Bearer $CONTEXTOS_KEY" \\
  -H "content-type: application/json" \\
  -d '{
    "title": "Atlas migration plan",
    "type": "project",
    "visibility": "private",
    "tags": ["infra", "q4"],
    "content": "Cut over read traffic first…"
  }'`,
                  },
                  {
                    id: "query",
                    label: "Ask",
                    language: "bash",
                    code: `curl -X POST https://your-contextos.app/api/v1/query \\
  -H "Authorization: Bearer $CONTEXTOS_KEY" \\
  -H "content-type: application/json" \\
  -d '{"question":"What is the rollback plan?"}'

# { ok: true,
#   data: { answer, citations[], retrieved[], provider } }`,
                  },
                  {
                    id: "search",
                    label: "Search",
                    language: "bash",
                    code: `curl -X POST https://your-contextos.app/api/v1/search \\
  -H "Authorization: Bearer $CONTEXTOS_KEY" \\
  -H "content-type: application/json" \\
  -d '{"query":"rollback","mode":"hybrid","limit":5}'`,
                  },
                ]}
              />
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="h-full rounded-2xl border border-border bg-surface/70">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#8D7A75]">
                  Endpoints · v1
                </p>
                <Fa icon={faSitemap} className="size-2.5 text-[#FF7939]" />
              </div>
              <ul className="divide-y divide-border">
                {[
                  ["POST", "/api/v1/contexts"],
                  ["GET", "/api/v1/contexts"],
                  ["GET", "/api/v1/contexts/:id"],
                  ["PATCH", "/api/v1/contexts/:id"],
                  ["DELETE", "/api/v1/contexts/:id"],
                  ["POST", "/api/v1/search"],
                  ["POST", "/api/v1/query"],
                  ["POST", "/api/v1/exchange/request"],
                  ["GET", "/api/v1/integrations"],
                  ["GET", "/api/v1/activity"],
                ].map(([method, path]) => (
                  <li key={`${method} ${path}`} className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[rgba(255,247,239,0.03)]">
                    <span className="w-12 shrink-0 font-mono text-[0.5rem] text-[#FF7939]">{method}</span>
                    <code className="truncate font-mono text-[0.6875rem] text-[#B9A29B] group-hover:text-[#FFF7EF]">{path}</code>
                    <Fa icon={faArrowRight} className="ml-auto size-2 shrink-0 text-[#5f4f4b] opacity-0 transition-opacity group-hover:opacity-100" />
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-border px-4 py-3">
                <p className="font-mono text-[0.5rem] leading-relaxed tracking-[0.06em] text-[#5f4f4b]">
                  CONSISTENT ENVELOPE · REQUEST IDS
                </p>
                <Link href="/developers/api" className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-[#FFD166] hover:underline">
                  API ref
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   07 — PRIVACY  ·  editorial statement + policy ledger
   ═══════════════════════════════════════════════════════════════ */

export function PrivacySection() {
  return (
    <section className="relative overflow-hidden border-t border-border py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(55% 60% at 12% 30%, rgba(255,87,34,0.10), transparent 70%)" }}
      />
      <div className="container-page relative grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[0.5625rem] tracking-[0.22em] text-accent">07</span>
            <span className="h-px w-8 bg-[rgba(255,121,57,0.4)]" />
            <span className="eyebrow">Privacy and control</span>
          </div>

          <Fa icon={faQuoteLeft} className="mt-8 size-6 text-[rgba(255,209,102,0.4)]" />
          <h2 className="mt-4 font-display text-[clamp(2rem,4.2vw,3.8rem)] font-medium leading-[0.96] tracking-[-0.045em] text-[#FFF7EF]">
            Your context is yours. Access is a{" "}
            <span className="editorial-italic text-gradient">decision,</span> not a default.
          </h2>
          <p className="mt-5 max-w-md text-pretty text-[0.875rem] leading-relaxed text-[#B9A29B]">
            Everything you store is owned by your account. Nothing is shared with an application unless
            you approve that application, for those scopes, for those records.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              [faPowerOff, "Revoke instantly"],
              [faArrowUpRightFromSquare, "Export any time"],
              [faLock, "Delete permanently"],
              [faScroll, "Audit every read"],
            ].map(([icon, label]) => (
              <span
                key={String(label)}
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,247,239,0.12)] bg-white/[0.02] px-3 py-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-[#C9B3AB]"
              >
                <Fa icon={icon as never} className="size-2 text-[#FF7939]" />
                {label as string}
              </span>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="metal-edge overflow-hidden rounded-2xl bg-[linear-gradient(180deg,rgba(30,24,22,0.75),rgba(9,9,9,0.9))]">
            <div className="flex items-center justify-between border-b border-[rgba(255,247,239,0.08)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Fa icon={faLock} className="size-3 text-[#FFD166]" />
                <p className="text-[0.8125rem] font-medium text-[#FFF7EF]">What the policy engine evaluates</p>
              </div>
              <span className="font-mono text-[0.5rem] uppercase tracking-[0.18em] text-[#8D7A75]">server-side</span>
            </div>
            <dl>
              {[
                ["Identity", "Is this a session, an API key or an application token? Tokens are short-lived."],
                ["Ownership", "Does this actor own the record, or hold an explicit, unexpired grant?"],
                ["Tenant", "Does the record belong to an organization the actor is a member of?"],
                ["Visibility", "Private records are never visible to a tenant, even to administrators."],
                ["Scope", "Does the credential carry the scope this operation requires?"],
                ["Status", "Is the credential revoked, expired or from a disabled application?"],
              ].map(([term, body], i) => (
                <div
                  key={term}
                  className="group flex flex-col gap-1 border-b border-[rgba(255,247,239,0.06)] px-5 py-3.5 transition-colors last:border-0 hover:bg-[rgba(255,247,239,0.02)] sm:flex-row sm:gap-6"
                >
                  <dt className="flex w-32 shrink-0 items-center gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-[#FF7939]">
                    <span className="text-[#5f4f4b]">{String(i + 1).padStart(2, "0")}</span>
                    {term}
                  </dt>
                  <dd className="text-[0.75rem] leading-relaxed text-[#B9A29B]">{body}</dd>
                </div>
              ))}
            </dl>
            <p className="flex items-center gap-2 border-t border-[rgba(255,247,239,0.08)] px-5 py-3.5 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-[#5f4f4b]">
              <Fa icon={faCircleCheck} className="size-2.5 text-[#FFD166]" />
              If any check fails, the request is denied. There is no fallback path.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   08 — USE CASES  ·  staggered editorial cards
   ═══════════════════════════════════════════════════════════════ */

const USE_CASES = [
  {
    title: "Personal",
    icon: faFingerprint,
    body: "Keep notes, preferences and history in one place, then let a chosen assistant read only what it needs.",
    example: "An assistant that remembers your writing preferences without ingesting your whole archive.",
  },
  {
    title: "Development",
    icon: faCodeBranch,
    body: "Link architectural decisions, runbooks and research to the projects they belong to.",
    example: "An agent that answers “why did we move off the old queue?” with the decision record attached.",
  },
  {
    title: "Business",
    icon: faCubes,
    body: "Share organization context with clear roles, and keep personal context out of tenant scope entirely.",
    example: "A support copilot that reads shared playbooks and cites the version it used.",
  },
  {
    title: "Research",
    icon: faMagnifyingGlass,
    body: "Process documents into searchable context, then explore the relationships between findings.",
    example: "A literature workspace where each answer links back to the exact source record.",
  },
];

export function UseCases() {
  return (
    <section className="relative border-t border-border py-20 sm:py-28">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[0.5625rem] tracking-[0.22em] text-accent">08</span>
              <span className="h-px w-8 bg-[rgba(255,121,57,0.4)]" />
              <span className="eyebrow">Use cases</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2rem,4.2vw,3.8rem)] font-medium leading-[0.96] tracking-[-0.045em] text-[#FFF7EF]">
              Four ways people structure{" "}
              <span className="editorial-italic text-[#F5D6A4]">their context.</span>
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-[0.875rem] leading-relaxed text-[#8D7A75]">
              These are patterns the platform supports today. They are not customer stories — CONTEXTOS
              does not publish testimonials or figures it cannot verify.
            </p>
          </div>
          <span className="font-mono text-[0.5rem] uppercase tracking-[0.22em] text-[#5f4f4b]">
            Patterns, not promises
          </span>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((uc, i) => (
            <Reveal key={uc.title} delay={i * 60} className={`h-full ${i % 2 === 1 ? "lg:mt-8" : ""}`}>
              <article className="group relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-2xl border border-border bg-surface/70 p-5 transition-all duration-500 hover:border-[rgba(255,121,57,0.3)] hover:bg-surface-elevated">
                <div className="flex items-start justify-between">
                  <span className="grid size-9 place-items-center rounded-lg border border-[rgba(255,247,239,0.1)] text-[#FF7939] transition-all duration-500 group-hover:border-[rgba(255,209,102,0.4)] group-hover:bg-[rgba(255,87,34,0.08)] group-hover:text-[#FFD166]">
                    <Fa icon={uc.icon} className="size-3.5" />
                  </span>
                  <span className="font-mono text-[0.5rem] tracking-[0.18em] text-[#5f4f4b]">
                    0{i + 1}
                  </span>
                </div>

                <h3 className="mt-6 font-editorial text-[2.1rem] italic leading-none text-[#FFF7EF]">{uc.title}</h3>
                <p className="mt-3 text-[0.75rem] leading-relaxed text-[#B9A29B]">{uc.body}</p>
                <p className="mt-auto border-t border-[rgba(255,247,239,0.08)] pt-4 text-[0.6875rem] leading-relaxed text-[#8D7A75]">
                  {uc.example}
                </p>
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-12 -right-6 select-none font-display text-[6rem] leading-none text-[rgba(255,247,239,0.03)]"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   09 — SECURITY  ·  mechanism grid
   ═══════════════════════════════════════════════════════════════ */

export function SecuritySection() {
  return (
    <section className="relative overflow-hidden border-t border-border py-20 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-texture opacity-25" />
      <div className="container-page relative">
        <SectionHeading
          index="09"
          eyebrow="Security architecture"
          title={
            <>
              Auditable by <span className="editorial-italic text-gradient">construction.</span>
            </>
          }
          description="Security here means specific mechanisms you can inspect in this codebase — not a badge. CONTEXTOS makes no certification claims."
          action={
            <ButtonLink href="/security" variant="secondary" size="sm" className="rounded-full">
              Security overview
              <Fa icon={faArrowRight} className="size-2.5" />
            </ButtonLink>
          }
        />

        <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: faKey, title: "Hashed credentials", body: "Passwords use scrypt with a per-password salt. API keys and OAuth tokens are stored as SHA-256 digests — the plaintext is shown once and never persisted." },
            { icon: faScroll, title: "Append-only audit", body: "Registration, retrieval, exchange, revocation and admin actions write activity records with request ids. Context content is never copied into logs." },
            { icon: faShieldHalved, title: "Tenant isolation", body: "Every query begins from a visibility filter. Private records stay private even inside an organization." },
            { icon: faLock, title: "Transport & storage", body: "Session cookies are HTTP-only and SameSite=Lax, secure in production. Third-party credentials are AES-256-GCM encrypted at rest." },
            { icon: faMagnifyingGlass, title: "Bounded retrieval", body: "Candidate retrieval is drawn from the authorized set; the policy engine re-checks each record before ranking." },
            { icon: faPowerOff, title: "Revocation", body: "Revoking consent invalidates tokens and per-record grants in the same operation. Expired codes and tokens are rejected at the edge of the API." },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 45} className="h-full">
              <div className="group flex h-full flex-col rounded-2xl border border-border bg-surface/60 p-5 transition-all duration-500 hover:border-[rgba(255,209,102,0.28)] hover:bg-surface">
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-lg border border-[rgba(255,247,239,0.1)] text-[#FF7939]">
                    <Fa icon={item.icon} className="size-3.5" />
                  </span>
                  <span className="font-mono text-[0.5rem] text-[#5f4f4b]">0{i + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-[0.9375rem] font-medium text-[#FFF7EF]">{item.title}</h3>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-[#8D7A75]">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/api/health"
            className="inline-flex items-center gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-[#8D7A75] transition-colors hover:text-[#FFD166]"
          >
            <Fa icon={faSatelliteDish} className="size-2.5" />
            GET /api/health
          </Link>
          <span aria-hidden className="h-px w-10 bg-[rgba(255,247,239,0.12)]" />
          <span className="font-mono text-[0.5rem] uppercase tracking-[0.16em] text-[#5f4f4b]">
            No certification claims · inspect the mechanisms
          </span>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   10 — PRICING  ·  editorial ledger
   ═══════════════════════════════════════════════════════════════ */

export function PricingSection() {
  return (
    <section className="relative border-t border-border py-20 sm:py-28" id="pricing">
      <div className="container-page">
        <SectionHeading
          index="10"
          eyebrow="Pricing"
          title={
            <>
              Start free. Scale when your{" "}
              <span className="editorial-italic text-gradient">context does.</span>
            </>
          }
          description="Limits below are the ones enforced by the platform today. Upgrade flows activate when a billing provider is configured."
          action={
            <ButtonLink href="/pricing" variant="outline" size="sm" className="rounded-full">
              Compare plans
              <Fa icon={faArrowRight} className="size-2.5" />
            </ButtonLink>
          }
        />
        <div className="mt-10">
          <PricingTable compact />
        </div>
        <p className="mt-5 flex items-center gap-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-[#5f4f4b]">
          <Fa icon={faCircleCheck} className="size-2.5 text-[#FF7939]" />
          Enforced limits · no fabricated usage figures · cancel or export any time
        </p>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   11 — FINAL CTA  ·  closing scene
   ═══════════════════════════════════════════════════════════════ */

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-border">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-aurora opacity-70" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-texture opacity-30" />

      {/* orbital line-work */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="animate-slow-orbit size-[560px] rounded-full border border-dashed border-[rgba(255,209,102,0.12)] sm:size-[760px]" />
        <div className="absolute inset-[14%] rounded-full border border-[rgba(255,87,34,0.12)]" />
        <div
          className="absolute inset-[26%] rounded-full border border-[rgba(244,63,131,0.12)]"
          style={{ borderStyle: "dotted" }}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[760px] -translate-x-1/2 rounded-full opacity-70 blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(255,121,57,0.16), transparent 70%)" }}
      />

      <div className="container-page relative py-24 sm:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[linear-gradient(90deg,transparent,rgba(255,209,102,0.6))]" />
            <Fa icon={faCube} className="size-2.5 text-[#FFD166]" />
            <span className="font-mono text-[0.5rem] uppercase tracking-[0.28em] text-[#F5D6A4]">
              The context layer
            </span>
            <Fa icon={faCube} className="size-2.5 text-[#FFD166]" />
            <span className="h-px w-10 bg-[linear-gradient(90deg,rgba(255,209,102,0.6),transparent)]" />
          </div>

          <h2 className="mt-7 font-display text-[clamp(2.5rem,6vw,5.6rem)] font-medium leading-[0.88] tracking-[-0.055em] text-[#FFF7EF]">
            Build on a{" "}
            <span className="editorial-italic text-metal pl-1.5">connected</span>
            <br />
            context layer.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-pretty text-[0.9375rem] leading-relaxed text-[#C9B3AB]">
            Create a workspace, add your first context record, and connect an application under a scope
            you control. The free plan needs no card.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/register" size="lg" className="group h-[52px] rounded-full px-7">
              Start building
              <Fa icon={faArrowRight} className="size-3 transition-transform group-hover:translate-x-1" />
            </ButtonLink>
            <ButtonLink
              href="/documentation"
              size="lg"
              variant="secondary"
              className="h-[52px] rounded-full border-[rgba(255,247,239,0.16)] bg-white/[0.03] px-6 backdrop-blur"
            >
              Read the documentation
            </ButtonLink>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#5f4f4b]">
            <span className="inline-flex items-center gap-2">
              <Fa icon={faCircleCheck} className="size-2.5 text-[#FF7939]" /> No credit card
            </span>
            <span className="inline-flex items-center gap-2">
              <Fa icon={faCircleCheck} className="size-2.5 text-[#FF7939]" /> No fabricated metrics
            </span>
            <span className="inline-flex items-center gap-2">
              <Fa icon={faCircleCheck} className="size-2.5 text-[#FF7939]" /> Export any time
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Kept for the design system's icon rail on marketing pages. */
export const MegaIcons = {
  bolt: faBolt,
  database: faDatabase,
  network: faNetworkWired,
  plug: faPlug,
  shield: faShieldHalved,
};
