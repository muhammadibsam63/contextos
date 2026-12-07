"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ButtonLink } from "@/components/ui/button";
import {
  Fa,
  faArrowRight,
  faBolt,
  faCompass,
  faDiagramProject,
  faLayerGroup,
  faShieldHalved,
  faSparkles,
} from "@/components/ui/fa";

/* ── shared editorial heading ────────────────────────────────── */

function ActHeading({
  index,
  eyebrow,
  children,
  copy,
}: {
  index: string;
  eyebrow: string;
  children: React.ReactNode;
  copy: string;
}) {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3">
        <span className="font-mono text-[0.5625rem] tracking-[0.22em] text-[#FF7939]">{index}</span>
        <span className="h-px w-10 bg-[rgba(255,121,57,0.4)]" />
        <span className="font-mono text-[0.5625rem] uppercase tracking-[0.24em] text-[#F5D6A4]">{eyebrow}</span>
      </div>
      <h2 className="mt-5 text-balance font-display text-[clamp(2.1rem,4.8vw,4.2rem)] font-medium leading-[0.94] tracking-[-0.045em] text-[#FFF7EF]">
        {children}
      </h2>
      <p className="mt-5 max-w-xl text-pretty text-[0.9375rem] leading-relaxed text-[#C9B3AB]">{copy}</p>
    </div>
  );
}

/* ══ ACT I — the fragmented internet ═══════════════════════════ */

const FRAGMENTS = [
  { label: "AI assistants", note: "Memory resets every session", tone: "#FF5722", icon: faSparkles, y: 0 },
  { label: "Documents", note: "Answers locked in files", tone: "#F43F83", icon: faLayerGroup, y: 1 },
  { label: "Developer tools", note: "Knowledge trapped in editor state", tone: "#C026D3", icon: faDiagramProject, y: 2 },
  { label: "Business software", note: "Context split across vendors", tone: "#FFD166", icon: faCompass, y: 3 },
  { label: "Research", note: "Findings disconnected from decisions", tone: "#FF7939", icon: faBolt, y: 4 },
];

function FragmentedAct() {
  const root = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let cleanup: (() => void) | undefined;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-fragment]",
          { y: 46, opacity: 0.25, rotate: -1.5 },
          {
            y: (i: number) => -22 - i * 7,
            opacity: 1,
            rotate: 0,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 35%", scrub: 0.7 },
          },
        );
        gsap.fromTo(
          "[data-scatter-line]",
          { strokeDashoffset: 300 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 40%", scrub: true },
          },
        );
      }, el);
      cleanup = () => ctx.revert();
    })();
    return () => cleanup?.();
  }, []);

  return (
    <section ref={root} className="grain relative overflow-hidden border-t border-[rgba(255,247,239,0.08)] py-20 sm:py-28 lg:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-aurora opacity-70" />
      <span
        aria-hidden
        className="background-numeral pointer-events-none absolute -right-6 top-2 select-none text-[22vw] leading-none opacity-70 sm:-right-2"
      >
        I
      </span>

      <div className="container-page relative">
        <div className="flex items-center justify-between border-b border-[rgba(255,247,239,0.1)] pb-4">
          <span className="tag-line">The fragmented world</span>
          <span className="font-mono text-[0.5rem] tracking-[0.26em] text-[#8D7A75]">ACT I / IV</span>
        </div>

        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-8">
          <div>
            <h2 className="font-display text-[clamp(2.6rem,6.2vw,6.2rem)] font-medium leading-[0.85] tracking-[-0.055em] text-[#FFF7EF]">
              A world of{" "}
              <span className="editorial-italic text-metal">fragments,</span>
              <br />
              none of them{" "}
              <span className="editorial-italic text-[#F5D6A4]">in agreement.</span>
            </h2>

            <div className="mt-10 grid max-w-xl gap-6 sm:grid-cols-2">
              <p className="text-pretty text-[0.875rem] leading-relaxed text-[#C9B3AB]">
                Your context is scattered across assistants, repositories, documents and business
                systems. Each one holds a fragment, none can see the whole, and you have no consistent
                way to decide who sees what.
              </p>
              <p className="text-pretty text-[0.875rem] leading-relaxed text-[#8D7A75]">
                The result is duplication, stale answers and permission models that exist only inside
                one vendor. Copying context between tools does not fix the structure — it multiplies
                the copies.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/product"
                className="group inline-flex items-center gap-2 rounded-full border border-[rgba(255,247,239,0.14)] px-5 py-2.5 text-[0.75rem] text-[#FFF7EF] transition-colors hover:border-[#FF7939]/50 hover:text-[#FFD166]"
              >
                See the context core
                <Fa icon={faArrowRight} className="size-2.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <span className="font-mono text-[0.5rem] uppercase tracking-[0.22em] text-[#5f4f4b]">
                Five silos · zero shared truth
              </span>
            </div>
          </div>

          {/* fragment stack */}
          <div className="relative min-h-[420px] w-full sm:min-h-[460px]">
            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              {[
                [50, 52, 16, 16],
                [50, 52, 82, 28],
                [50, 52, 70, 66],
                [50, 52, 26, 78],
                [50, 52, 44, 42],
              ].map(([x1, y1, x2, y2], i) => (
                <line
                  key={i}
                  data-scatter-line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(255,209,102,0.22)"
                  strokeWidth="0.14"
                  strokeDasharray="2 7"
                  strokeDashoffset="300"
                />
              ))}
            </svg>

            <div className="absolute left-1/2 top-1/2 z-10 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[rgba(255,209,102,0.32)] bg-[radial-gradient(circle,rgba(255,87,34,0.24),rgba(9,9,9,0.92))] backdrop-blur">
              <span aria-hidden className="animate-slow-orbit absolute inset-[-10px] rounded-full border border-dashed border-[rgba(255,121,57,0.3)]" />
              <span className="font-mono text-[0.4375rem] tracking-[0.2em] text-[#F5D6A4]">YOU</span>
            </div>

            <div className="relative ml-auto flex w-[88%] flex-col gap-2.5 sm:w-[82%]">
              {FRAGMENTS.map((f, i) => (
                <div
                  key={f.label}
                  data-fragment
                  className="group relative flex items-center gap-3 rounded-lg border border-[rgba(255,247,239,0.1)] bg-[rgba(21,18,17,0.82)] p-3 backdrop-blur-md transition-colors hover:border-[rgba(255,121,57,0.35)] sm:p-3.5"
                  style={{ marginLeft: `${(i % 3) * 7}%`, willChange: "transform" }}
                >
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-md border"
                    style={{
                      borderColor: `${f.tone}44`,
                      backgroundColor: `${f.tone}12`,
                      color: f.tone,
                    }}
                  >
                    <Fa icon={f.icon} className="size-3" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.75rem] font-medium text-[#FFF7EF]">{f.label}</p>
                    <p className="mt-0.5 truncate font-mono text-[0.5rem] uppercase tracking-[0.08em] text-[#8D7A75]">
                      {f.note}
                    </p>
                  </div>
                  <span className="ml-auto font-mono text-[0.5rem] text-[#5f4f4b]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* marquee band */}
      <div className="marquee-pause mask-fade-x relative mt-16 border-y border-[rgba(255,247,239,0.08)] py-4">
        <div className="marquee-track items-center gap-8 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, dup) => (
            <React.Fragment key={dup}>
              {["AI assistants", "documents", "developer tools", "business software", "research", "notes", "CRM", "agents"].map(
                (word) => (
                  <React.Fragment key={`${dup}-${word}`}>
                    <span className="font-editorial text-[1.15rem] italic text-[#C9B3AB]">{word}</span>
                    <span aria-hidden className="size-1 rounded-full bg-[#FF5722]/60" />
                  </React.Fragment>
                ),
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══ ACT II — the context layer ════════════════════════════════ */

const SOURCES = ["Personal notes", "Documents", "Projects", "Research", "AI apps", "Business systems"];

function ContextLayerAct() {
  const root = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let cleanup: (() => void) | undefined;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-connector]",
          { strokeDashoffset: 200, opacity: 0.2 },
          {
            strokeDashoffset: 0,
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: "[data-layer-svg]", start: "top 80%", end: "bottom 55%", scrub: true },
          },
        );
        gsap.fromTo(
          "[data-node]",
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            stagger: 0.07,
            duration: 0.55,
            ease: "power3.out",
            scrollTrigger: { trigger: "[data-layer-svg]", start: "top 74%" },
          },
        );
      }, el);
      cleanup = () => ctx.revert();
    })();
    return () => cleanup?.();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden border-t border-[rgba(255,247,239,0.08)] py-20 sm:py-24 lg:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(60% 60% at 25% 50%, rgba(192,38,211,0.10), transparent 70%)" }}
      />
      <div className="container-page relative grid gap-14 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-6">
        <div className="order-2 lg:order-1">
          <div data-layer-svg className="relative mx-auto aspect-square w-full max-w-[600px]">
            <span aria-hidden className="absolute inset-[6%] rounded-full border border-[rgba(255,247,239,0.06)]" />
            <span aria-hidden className="absolute inset-[18%] rounded-full border border-[rgba(255,209,102,0.08)]" />
            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              {SOURCES.map((_, i) => {
                const a = (i / SOURCES.length) * Math.PI * 2 - Math.PI / 2;
                const x = 50 + Math.cos(a) * 33;
                const y = 50 + Math.sin(a) * 33;
                return (
                  <g key={i}>
                    <line
                      data-connector
                      x1={x}
                      y1={y}
                      x2="50"
                      y2="50"
                      stroke="url(#warmline)"
                      strokeWidth="0.28"
                      strokeDasharray="200"
                      strokeDashoffset="200"
                    />
                    <circle cx={x} cy={y} r="0.5" fill="#FFD166" opacity="0.7" />
                  </g>
                );
              })}
              <defs>
                <linearGradient id="warmline" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFD166" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#FF5722" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#F43F83" stopOpacity="0.55" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 grid place-items-center">
              <div className="relative grid size-36 place-items-center rounded-full border border-[rgba(255,209,102,0.34)] bg-[radial-gradient(circle,rgba(255,87,34,0.32),rgba(9,9,9,0.94))] shadow-[0_0_110px_-24px_rgba(255,87,34,0.9)]">
                <span aria-hidden className="animate-slow-orbit absolute inset-[-16px] rounded-full border border-dashed border-[rgba(244,63,131,0.32)]" />
                <span aria-hidden className="animate-slow-orbit absolute inset-[-34px] rounded-full border border-[rgba(255,209,102,0.16)]" style={{ animationDirection: "reverse", animationDuration: "64s" }} />
                <div className="text-center">
                  <span className="block font-mono text-[0.4375rem] tracking-[0.26em] text-[#F5D6A4]">CONTEXTOS</span>
                  <span className="mt-1.5 block font-display text-[0.9375rem] font-medium text-[#FFF7EF]">Context core</span>
                  <span className="mt-1 block font-mono text-[0.4rem] tracking-[0.18em] text-[#8D7A75]">POLICY FIRST</span>
                </div>
              </div>
            </div>

            {SOURCES.map((label, i) => {
              const a = (i / SOURCES.length) * Math.PI * 2 - Math.PI / 2;
              const x = 50 + Math.cos(a) * 33;
              const y = 50 + Math.sin(a) * 33;
              return (
                <div
                  key={label}
                  data-node
                  className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[rgba(255,247,239,0.12)] bg-[rgba(21,18,17,0.94)] px-2.5 py-1 font-mono text-[0.5rem] tracking-wide text-[#E8D8CE] backdrop-blur"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <ActHeading
            index="ACT II"
            eyebrow="The context layer"
            copy="CONTEXTOS sits underneath the applications you already use. Requests arrive with an identity and a scope; the platform decides what may be returned before a single record is ranked."
          >
            Everything connects when{" "}
            <span className="editorial-italic text-gradient">context exists.</span>
          </ActHeading>
          <ul className="mt-9 space-y-2.5">
            {[
              [faShieldHalved, "Deny by default", "No implicit access. Ownership, tenant, grant and scope are checked per request."],
              [faLayerGroup, "One durable store", "Versioned records, typed fields and collections — no copies scattered across vendors."],
              [faSparkles, "Grounded answers", "Retrieval only reads the authorized set, and every answer carries citations."],
            ].map(([icon, title, body]) => (
              <li key={String(title)} className="group flex gap-3.5 rounded-xl border border-[rgba(255,247,239,0.08)] bg-[rgba(21,18,17,0.55)] p-3.5 transition-colors hover:border-[rgba(255,121,57,0.3)]">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md border border-[rgba(255,121,57,0.26)] bg-[rgba(255,87,34,0.08)] text-[#FF7939]">
                  <Fa icon={icon as never} className="size-3" />
                </span>
                <div>
                  <p className="text-[0.8125rem] font-medium text-[#FFF7EF]">{title as string}</p>
                  <p className="mt-1 text-[0.75rem] leading-relaxed text-[#B9A29B]">{body as string}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ══ ACT III — the engine ══════════════════════════════════════ */

const ENGINE_STEPS = [
  { code: "CREATE", body: "Write a record: title, type, tags, metadata, optional organization scope.", icon: faLayerGroup },
  { code: "ORGANIZE", body: "Group into collections, link documents, archive what is dormant.", icon: faDiagramProject },
  { code: "CONNECT", body: "Add typed relationships in the graph; AI suggestions stay pending until confirmed.", icon: faCompass },
  { code: "AUTHORIZE", body: "Grant an application specific scopes, selected records and an expiry.", icon: faShieldHalved },
  { code: "RETRIEVE", body: "Authorized apps retrieve cited context through a versioned API.", icon: faBolt },
];

function EngineAct() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-t border-[rgba(255,247,239,0.08)] py-20 sm:py-28 lg:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-aurora opacity-40" />
      <span
        aria-hidden
        className="background-numeral pointer-events-none absolute -left-4 bottom-0 select-none text-[20vw] leading-none opacity-60"
      >
        III
      </span>
      <div className="container-page relative">
        <div className="flex items-center justify-between border-b border-[rgba(255,247,239,0.1)] pb-4">
          <span className="tag-line">The engine</span>
          <span className="font-mono text-[0.5rem] tracking-[0.26em] text-[#8D7A75]">ACT III / IV</span>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <h2 className="font-display text-[clamp(2.2rem,5.4vw,5.2rem)] font-medium leading-[0.9] tracking-[-0.05em] text-[#FFF7EF]">
            From fragments to{" "}
            <span className="editorial-italic text-gradient-hot">connected intelligence.</span>
          </h2>
          <p className="max-w-md text-pretty text-[0.875rem] leading-relaxed text-[#B9A29B] lg:pb-2">
            Five operations, one data model, one policy engine. This is the actual workflow the platform
            enforces — not a diagram of an intended future state.
          </p>
        </div>

        <div className="mt-12 divide-y divide-[rgba(255,247,239,0.08)] border-y border-[rgba(255,247,239,0.08)]">
          {ENGINE_STEPS.map((step, i) => (
            <motion.div
              key={step.code}
              initial={reduce ? undefined : { opacity: 0, y: 20 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="group grid grid-cols-[auto_1fr] items-start gap-5 py-6 transition-colors hover:bg-[rgba(255,247,239,0.018)] sm:grid-cols-[70px_1fr_auto] sm:gap-8 sm:px-2"
            >
              <span className="font-editorial text-[2.4rem] italic leading-none text-[rgba(255,209,102,0.4)] transition-colors group-hover:text-[#FFD166] sm:text-[3rem]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-display text-[1rem] font-medium tracking-[0.06em] text-[#FFF7EF]">{step.code}</p>
                  <span className="h-px w-8 bg-[rgba(255,121,57,0.4)] transition-all duration-500 group-hover:w-16" />
                </div>
                <p className="mt-2 max-w-xl text-[0.8125rem] leading-relaxed text-[#B9A29B]">{step.body}</p>
              </div>
              <span className="hidden size-9 place-items-center rounded-full border border-[rgba(255,247,239,0.1)] text-[#FF7939] transition-colors group-hover:border-[rgba(255,209,102,0.4)] group-hover:text-[#FFD166] sm:grid">
                <Fa icon={step.icon} className="size-3" />
              </span>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            { icon: faDiagramProject, k: "Graph", v: "Typed edges, inspectable provenance" },
            { icon: faShieldHalved, k: "Governance", v: "Append-only audit on every read" },
            { icon: faBolt, k: "Exchange", v: "PKCE consent · one-hour tokens" },
          ].map((s) => (
            <div key={s.k} className="metal-edge flex items-center gap-3 rounded-xl bg-black/25 p-4">
              <Fa icon={s.icon} className="size-3.5 text-[#FFD166]" />
              <div>
                <p className="font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#8D7A75]">{s.k}</p>
                <p className="mt-0.5 text-[0.75rem] text-[#E8D8CE]">{s.v}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══ ACT IV — the future ═══════════════════════════════════════ */

export function CinematicStory() {
  return (
    <div id="story">
      <FragmentedAct />
      <ContextLayerAct />
      <EngineAct />

      <section className="relative isolate overflow-hidden border-t border-[rgba(255,247,239,0.08)]">
        <Image
          src="/media/sections/flow.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-40"
          style={{ objectPosition: "center" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,#090909_6%,rgba(9,9,9,0.78)_46%,rgba(9,9,9,0.25)_100%)]" />
        <div aria-hidden className="absolute inset-0 grid-texture opacity-30" />

        <div className="container-page relative py-24 sm:py-32 lg:py-40">
          <div className="flex items-center justify-between border-b border-[rgba(255,247,239,0.12)] pb-4">
            <span className="tag-line">The future</span>
            <span className="font-mono text-[0.5rem] tracking-[0.26em] text-[#F5D6A4]">ACT IV / IV</span>
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h2 className="font-display text-[clamp(2.6rem,6vw,6rem)] font-medium leading-[0.86] tracking-[-0.055em] text-[#FFF7EF]">
              Context is the{" "}
              <span className="editorial-italic text-metal">next interface.</span>
              <br />
              <span className="text-[0.62em] text-[#B9A29B]">It should belong to you.</span>
            </h2>
            <div>
              <p className="max-w-sm text-[0.9375rem] leading-relaxed text-[#D8C7BF]">
                One context layer, owned by you, readable only by the applications you authorize —
                with every access accounted for.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/register" size="lg" className="group rounded-full">
                  Create your context
                  <Fa icon={faArrowRight} className="size-3 transition-transform group-hover:translate-x-1" />
                </ButtonLink>
                <ButtonLink
                  href="/documentation"
                  size="lg"
                  variant="secondary"
                  className="rounded-full border-[rgba(255,247,239,0.16)] bg-white/[0.03] backdrop-blur"
                >
                  Read the docs
                </ButtonLink>
              </div>
            </div>
          </div>

          <div className="mt-14 flex items-center gap-4 font-mono text-[0.5rem] uppercase tracking-[0.24em] text-[#8D7A75]">
            <span className="size-1.5 rounded-full bg-[#FF5722]" />
            <span>No card required</span>
            <span aria-hidden className="h-px flex-1 bg-[rgba(255,247,239,0.1)]" />
            <span className="hidden sm:inline">Export everything, any time</span>
          </div>
        </div>
      </section>
    </div>
  );
}
