"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ButtonLink } from "@/components/ui/button";
import { HeroSkeleton } from "@/components/ui/skeleton";
import { Magnetic } from "@/components/ui/magnetic";
import { CinematicBackground } from "@/components/marketing/cinematic-background";
import {
  Fa,
  faArrowRight,
  faBolt,
  faFingerprint,
  faKey,
  faLayerGroup,
  faShieldHalved,
  faSparkles,
} from "@/components/ui/fa";

const ContextUniverse = dynamic(() => import("@/components/marketing/context-universe"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <HeroSkeleton label="Loading the context universe" />
    </div>
  ),
});

const ease = [0.22, 1, 0.36, 1] as const;

const PILLARS = [
  {
    index: "01",
    icon: faLayerGroup,
    title: "One context core",
    body: "Notes, documents, projects and preferences in a single versioned store.",
  },
  {
    index: "02",
    icon: faShieldHalved,
    title: "Permission by default",
    body: "Deny-by-default scopes, per-record grants and instant revocation.",
  },
  {
    index: "03",
    icon: faSparkles,
    title: "Grounded retrieval",
    body: "Answers cite the exact records the caller was authorized to read.",
  },
];

/** An edge annotation that makes the hero read like an instrument panel. */
function EdgeLabel({
  label,
  value,
  className,
  align = "left",
}: {
  label: string;
  value: string;
  className?: string;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`pointer-events-none absolute hidden 2xl:flex ${className} ${
        align === "right" ? "flex-row-reverse text-right" : ""
      }`}
    >
      <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-[#FFD166] shadow-[0_0_12px_2px_rgba(255,209,102,0.5)]" />
      <span
        aria-hidden
        className={`mt-[7px] block h-px w-12 shrink-0 bg-[linear-gradient(90deg,rgba(255,209,102,0.55),transparent)] ${
          align === "right" ? "rotate-180" : ""
        }`}
      />
      <div className={align === "right" ? "mr-3" : "ml-3"}>
        <p className="font-mono text-[0.5rem] uppercase tracking-[0.24em] text-[#F5D6A4]">{label}</p>
        <p className="mt-1 max-w-[16ch] text-[0.6875rem] leading-snug text-[#B9A29B]">{value}</p>
      </div>
    </div>
  );
}

function Line({
  children,
  delay,
  reduce,
  className,
}: {
  children: React.ReactNode;
  delay: number;
  reduce: boolean;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] ${className ?? ""}`}>
      <motion.span
        initial={{ y: reduce ? "0%" : "112%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.05, delay: reduce ? 0 : delay, ease }}
        className="block will-change-transform"
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const reduce = useReducedMotion() ?? false;
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 55, damping: 20, mass: 0.7 });
  const sy = useSpring(py, { stiffness: 55, damping: 20, mass: 0.7 });
  const driftX = useTransform(sx, [-1, 1], [18, -18]);
  const driftY = useTransform(sy, [-1, 1], [12, -12]);

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    py.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  return (
    <section
      onPointerMove={onPointerMove}
      className="grain relative isolate overflow-hidden border-b border-border"
    >
      <CinematicBackground intensity={0.95} />

      {/* atmospheric grade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 8% 12%, rgba(9,9,9,0.35), transparent 55%), linear-gradient(180deg, rgba(9,9,9,0.45) 0%, transparent 30%, rgba(9,9,9,0.55) 100%)",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-texture opacity-25" />

      <EdgeLabel className="left-[2%] top-[30%]" label="Permission engine" value="Scopes checked before a record is ranked." />
      <EdgeLabel className="right-[2%] top-[23%]" align="right" label="Context graph" value="Typed edges with inspectable provenance." />
      <EdgeLabel className="right-[3%] bottom-[26%]" align="right" label="Audit" value="Append-only, request-scoped, exportable." />

      <div className="container-page relative z-10 flex min-h-[100svh] flex-col justify-center pb-8 pt-20 sm:pt-24">
        {/* instrument rail */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(255,247,239,0.1)] pb-4"
        >
          <div className="flex items-center gap-3">
            <span className="relative grid size-5 place-items-center rounded-full border border-[rgba(255,209,102,0.35)]">
              <Fa icon={faBolt} className="size-2 text-[#FFD166]" />
              <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[rgba(255,87,34,0.18)]" />
            </span>
            <span className="font-mono text-[0.5rem] uppercase tracking-[0.26em] text-[#F5D6A4] sm:text-[0.5625rem]">
              Universal context engine
            </span>
            <span className="hidden h-3 w-px bg-[rgba(255,247,239,0.18)] sm:block" />
            <span className="hidden font-mono text-[0.5rem] uppercase tracking-[0.22em] text-[#8D7A75] sm:block">
              Release V∞
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[0.5rem] uppercase tracking-[0.22em] text-[#8D7A75]">
            <span className="size-1 rounded-full bg-[#FF5722]" />
            <span>Context layer · Online</span>
          </div>
        </motion.div>

        <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-4 lg:py-4">
          {/* ── type composition ───────────────────────────────── */}
          <div className="relative max-w-3xl">
            <p className="mb-5 flex items-center gap-3 font-mono text-[0.5625rem] uppercase tracking-[0.28em] text-[#B9A29B]">
              <span className="h-px w-9 bg-[linear-gradient(90deg,#FFD166,transparent)]" />
              Your world, connected
            </p>

            <h1 className="font-display text-[clamp(2.8rem,6.6vw,6.05rem)] font-medium leading-[0.86] tracking-[-0.055em] text-[#FFF7EF]">
              <Line delay={0.15} reduce={reduce}>
                <span className="text-outline">YOUR</span>{" "}
                <span className="editorial-italic text-metal glimmer-text">world.</span>
              </Line>
              <Line delay={0.26} reduce={reduce}>
                YOUR <span className="editorial-italic text-[#F5D6A4]">knowledge.</span>
              </Line>
              <Line delay={0.37} reduce={reduce} className="mt-2">
                <span className="relative inline-block">
                  <span className="text-[clamp(3rem,7.2vw,6.8rem)] text-metal">One</span>{" "}
                  <span className="editorial-italic text-[clamp(3rem,7.2vw,6.8rem)] text-[#FFF7EF]">
                    context.
                  </span>
                  <svg
                    aria-hidden
                    viewBox="0 0 300 12"
                    className="absolute -bottom-2 left-0 h-3 w-[62%] text-[#FF5722]"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M1 8C60 2 150 1 299 5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                  </svg>
                </span>
              </Line>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.62, ease }}
              className="mt-6 max-w-xl text-pretty text-[0.9375rem] leading-relaxed text-[#D8C7BF] sm:text-[1.0625rem]"
            >
              Connect your knowledge, applications and AI tools through one intelligent, secure,
              permission-based context infrastructure — and decide exactly what each one may see.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.74, ease }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Magnetic strength={7}>
                <ButtonLink href="/platform" size="lg" className="group h-[52px] rounded-full px-7 text-[0.875rem]">
                  Explore the platform
                  <Fa icon={faArrowRight} className="size-3 transition-transform duration-300 group-hover:translate-x-1" />
                </ButtonLink>
              </Magnetic>
              <Magnetic strength={5}>
                <ButtonLink
                  href="/register"
                  size="lg"
                  variant="secondary"
                  className="group h-[52px] rounded-full border-[rgba(255,247,239,0.16)] bg-white/[0.03] px-6 backdrop-blur-md"
                >
                  Start building
                  <span className="grid size-6 place-items-center rounded-full border border-[rgba(255,247,239,0.16)] transition-colors group-hover:border-[#FFD166]/50">
                    <Fa icon={faArrowRight} className="size-2.5 -rotate-45 text-[#F5D6A4] transition-transform duration-300 group-hover:rotate-0" />
                  </span>
                </ButtonLink>
              </Magnetic>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.95 }}
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#8D7A75]"
            >
              <span className="inline-flex items-center gap-2">
                <Fa icon={faFingerprint} className="size-2.5 text-[#FF7939]" /> Identity-aware
              </span>
              <span className="inline-flex items-center gap-2">
                <Fa icon={faKey} className="size-2.5 text-[#FF7939]" /> Hashed keys
              </span>
              <span className="inline-flex items-center gap-2">
                <Fa icon={faShieldHalved} className="size-2.5 text-[#FF7939]" /> Deny by default
              </span>
            </motion.div>
          </div>

          {/* ── 3D universe ────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease, delay: 0.25 }}
            style={{ x: driftX, y: driftY }}
            className="relative mx-auto h-[330px] w-full max-w-[560px] sm:h-[420px] lg:h-[510px] lg:max-w-none lg:translate-x-6 2xl:h-[560px]"
          >
            <div
              aria-hidden
              className="absolute inset-[8%] rounded-full opacity-70 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,87,34,0.26), rgba(244,63,131,0.12) 52%, transparent 72%)",
              }}
            />
            <div aria-hidden className="absolute inset-0 grid place-items-center">
              <div className="size-[86%] rounded-full border border-dashed border-[rgba(255,209,102,0.12)]" />
            </div>
            <ContextUniverse />
            <div className="pointer-events-none absolute right-0 top-0 hidden items-center gap-2 rounded-full border border-[rgba(255,247,239,0.12)] bg-black/30 px-3 py-1.5 font-mono text-[0.5rem] tracking-[0.18em] text-[#C9B3AB] backdrop-blur-md sm:flex">
              <span className="size-1 animate-pulse rounded-full bg-[#FFD166]" />
              INTERACTIVE · 8 NODES
            </div>
          </motion.div>
        </div>

        {/* ── pillars ──────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.9 }}
          className="grid gap-px overflow-hidden rounded-xl border border-[rgba(255,247,239,0.1)] bg-[rgba(255,247,239,0.07)] backdrop-blur-md sm:grid-cols-3"
        >
          {PILLARS.map((p) => (
            <div
              key={p.title}
              className="group relative overflow-hidden bg-[rgba(9,9,9,0.55)] p-4 transition-colors duration-500 hover:bg-[rgba(30,24,22,0.82)] sm:p-5"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px scale-x-0 bg-[linear-gradient(90deg,transparent,#FF7939,transparent)] transition-transform duration-500 group-hover:scale-x-100"
              />
              <div className="flex items-center justify-between">
                <span className="grid size-8 place-items-center rounded-md border border-[rgba(255,121,57,0.24)] bg-[rgba(255,87,34,0.07)] text-[#FF7939]">
                  <Fa icon={p.icon} className="size-3" />
                </span>
                <span className="font-mono text-[0.5rem] tracking-[0.2em] text-[#5f4f4b]">{p.index}</span>
              </div>
              <p className="mt-3.5 text-[0.8125rem] font-medium text-[#FFF7EF]">{p.title}</p>
              <p className="mt-1 text-[0.75rem] leading-relaxed text-[#B9A29B]">{p.body}</p>
            </div>
          ))}
        </motion.div>
      </div>

      <a
        href="#story"
        className="group absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[#B9A29B] transition-colors hover:text-[#FFF7EF] lg:flex"
      >
        <span className="font-mono text-[0.4375rem] tracking-[0.34em]">SCROLL</span>
        <span aria-hidden className="relative block h-8 w-px overflow-hidden bg-[rgba(255,247,239,0.18)]">
          <span className="absolute inset-x-0 top-0 h-3 animate-[scroll-hint_2.2s_ease-in-out_infinite] bg-[#FF5722]" />
        </span>
      </a>

      <span
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[0.4375rem] uppercase tracking-[0.4em] text-[rgba(255,247,239,0.2)] 2xl:block"
      >
        CONTEXTOS® — THE CONTEXT LAYER
      </span>
    </section>
  );
}
