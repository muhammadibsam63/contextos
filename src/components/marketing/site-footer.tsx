"use client";

import * as React from "react";
import Link from "next/link";
import {
  Fa,
  faArrowRight,
  faArrowUp,
  faCircleCheck,
  faCube,
  faLock,
  faScroll,
  faShieldHalved,
} from "@/components/ui/fa";
import { LogoMark } from "@/components/brand/logo";
import { CreatorLinks, CREATOR } from "@/components/brand/creator-footer";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "/product" },
      { label: "Context core", href: "/product#core" },
      { label: "Knowledge graph", href: "/product#graph" },
      { label: "Intelligence", href: "/product#intelligence" },
      { label: "Context exchange", href: "/documentation#exchange" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Architecture", href: "/platform" },
      { label: "Data model", href: "/platform#data" },
      { label: "Request lifecycle", href: "/platform#lifecycle" },
      { label: "Security", href: "/security" },
      { label: "Integrations", href: "/integrations" },
      { label: "Solutions", href: "/solutions" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Developer platform", href: "/developers" },
      { label: "Documentation", href: "/documentation" },
      { label: "Developer docs", href: "/developers/docs" },
      { label: "API reference", href: "/developers/api" },
      { label: "Playground", href: "/developers/playground" },
      { label: "API keys", href: "/developers/keys" },
      { label: "Webhooks", href: "/developers/webhooks" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Resources", href: "/resources" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

const STATUS = [
  { icon: faShieldHalved, label: "Deny by default" },
  { icon: faLock, label: "Hashed credentials" },
  { icon: faScroll, label: "Append-only audit" },
];

export function SiteFooter() {
  const [year] = React.useState(() => new Date().getFullYear());

  const backToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <footer className="relative isolate overflow-hidden border-t border-[rgba(255,247,239,0.1)] bg-[#060504]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-aurora opacity-45" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-texture opacity-20" />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-50 blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(255,87,34,0.22), transparent 68%)" }}
      />

      <div className="container-page relative pt-20 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <span className="tag-line">The closing scene</span>
            <h2 className="mt-6 font-display text-[clamp(2.2rem,4.6vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.05em] text-[#FFF7EF]">
              Context is the last interface.
              <br />
              <span className="editorial-italic text-metal">Make it yours.</span>
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-sm text-[0.875rem] leading-relaxed text-[#B9A29B]">
              One permission-controlled layer for the context your applications are allowed to see.
              Owned by you, auditable by design.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-[linear-gradient(100deg,#FF7939,#FF5722_46%,#F43F83)] px-5 py-2.5 text-[0.8125rem] font-semibold text-[#1a0a05] transition-[filter] hover:brightness-110"
              >
                Create your context
                <Fa icon={faArrowRight} className="size-2.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/developers"
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,247,239,0.16)] px-5 py-2.5 text-[0.8125rem] text-[#FFF7EF] transition-colors hover:border-[rgba(255,209,102,0.45)] hover:text-[#FFD166]"
              >
                Developer platform
              </Link>
            </div>
          </div>
        </div>

        {/* oversized brand signature */}
        <div className="relative mt-14 select-none border-y border-[rgba(255,247,239,0.08)] py-6 sm:mt-16 sm:py-8">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[0.4375rem] uppercase tracking-[0.3em] text-[#5f4f4b]">
              CONTEXTOS® — Universal context infrastructure
            </span>
            <span className="hidden items-center gap-2 font-mono text-[0.4375rem] uppercase tracking-[0.24em] text-[#5f4f4b] sm:flex">
              <span className="size-1 rounded-full bg-[#FF5722]" /> API online
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-6">
            <p className="font-display text-[clamp(2.9rem,13.8vw,12.5rem)] font-medium leading-[0.76] tracking-[-0.065em] text-[#FFF7EF]">
              CONTEXT<span className="editorial-italic text-metal">OS</span>
            </p>
            <span className="mb-2 hidden shrink-0 font-mono text-[0.5rem] tracking-[0.24em] text-[#8D7A75] md:block">
              EST. V∞
            </span>
          </div>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_2.7fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark size={22} className="text-[#FF7939]" />
              <span className="font-display text-[0.875rem] font-medium tracking-[0.02em] text-[#FFF7EF]">
                CONTEXTOS
                <span className="ml-0.5 align-super font-mono text-[0.4375rem] text-[#8D7A75]">®</span>
              </span>
            </div>
            <p className="mt-4 max-w-[30ch] text-[0.75rem] leading-relaxed text-[#8D7A75]">
              Permission-controlled context infrastructure for applications that need to understand
              their user — without owning them.
            </p>

            <ul className="mt-6 space-y-2">
              {STATUS.map((s) => (
                <li
                  key={s.label}
                  className="flex items-center gap-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-[#B9A29B]"
                >
                  <Fa icon={s.icon} className="size-2.5 text-[#FF7939]" />
                  {s.label}
                </li>
              ))}
            </ul>

            <Link
              href="/api/health"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[rgba(255,247,239,0.1)] px-3 py-1.5 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-[#8D7A75] transition-colors hover:border-[rgba(255,209,102,0.35)] hover:text-[#FFD166]"
            >
              <span className="size-1 animate-pulse rounded-full bg-[#FF5722]" />
              API health
              <Fa icon={faArrowRight} className="size-2" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((col, ci) => (
              <div key={col.title}>
                <p className="flex items-center gap-2 font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#F5D6A4]">
                  <span className="text-[#5f4f4b]">{String(ci + 1).padStart(2, "0")}</span>
                  {col.title}
                </p>
                <ul className="mt-3.5 space-y-2">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-[0.75rem] text-[#8D7A75] transition-colors hover:text-[#FFF7EF]"
                      >
                        <span className="h-px w-0 bg-[#FF7939] transition-all duration-300 group-hover:w-2.5" />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-[rgba(255,247,239,0.08)] py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-[#5f4f4b]">
            <span>© {year} CONTEXTOS®. All rights reserved.</span>
            <Link href="/privacy" className="transition-colors hover:text-[#FFD166]">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[#FFD166]">
              Terms
            </Link>
            <Link href="/privacy#subprocessors" className="transition-colors hover:text-[#FFD166]">
              Sub-processors
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden max-w-[34ch] text-[0.5625rem] leading-relaxed text-[#5f4f4b] xl:block">
              CONTEXTOS claims no certifications, integrations or performance figures that have not been
              independently verified.
            </span>
            <button
              type="button"
              onClick={backToTop}
              className="group inline-flex items-center gap-2 rounded-full border border-[rgba(255,247,239,0.14)] px-3.5 py-2 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-[#C9B3AB] transition-colors hover:border-[#FFD166]/45 hover:text-[#FFD166]"
              aria-label="Back to top"
            >
              Back to top
              <Fa icon={faArrowUp} className="size-2.5 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[rgba(255,247,239,0.08)] py-5 sm:flex-row">
          <p className="text-[0.8125rem] text-[#B9A29B]">
            Made with care by <span className="font-medium text-[#FFF7EF]">{CREATOR.name}</span>
          </p>
          <CreatorLinks />
        </div>

        <div className="flex items-center justify-between border-t border-[rgba(255,247,239,0.06)] py-4">
          <span className="inline-flex items-center gap-2 font-mono text-[0.4375rem] uppercase tracking-[0.24em] text-[#3f3734]">
            <Fa icon={faCube} className="size-2" />
            Designed & engineered as one system
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.4375rem] uppercase tracking-[0.24em] text-[#3f3734]">
            <Fa icon={faCircleCheck} className="size-2" />
            No fabricated content
          </span>
        </div>
      </div>
    </footer>
  );
}
