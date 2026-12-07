"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import {
  Fa,
  faArrowRight,
  faBookOpen,
  faChartLine,
  faCirclePlay,
  faCode,
  faCodeBranch,
  faCompass,
  faCube,
  faCubes,
  faDatabase,
  faDiagramProject,
  faFingerprint,
  faGlobe,
  faKey,
  faLayerGroup,
  faLock,
  faMagnifyingGlass,
  faPlug,
  faRoute,
  faSatelliteDish,
  faScroll,
  faShieldHalved,
  faSitemap,
  faTerminal,
  faWandMagicSparkles,
} from "@/components/ui/fa";
import { cn } from "@/lib/utils";

interface MenuLink {
  label: string;
  href: string;
  note: string;
  icon: IconDefinition;
}

interface NavGroup {
  title: string;
  links: MenuLink[];
}

interface NavItem {
  label: string;
  href: string;
  menu?: NavGroup[];
}

const NAV: NavItem[] = [
  {
    label: "Product",
    href: "/product",
    menu: [
      {
        title: "Context engine",
        links: [
          { label: "Context core", href: "/product#core", note: "Versioned records, tags, metadata", icon: faLayerGroup },
          { label: "Knowledge graph", href: "/product#graph", note: "Typed, inspectable relationships", icon: faDiagramProject },
          { label: "Context intelligence", href: "/product#intelligence", note: "Grounded retrieval with citations", icon: faWandMagicSparkles },
        ],
      },
      {
        title: "Control",
        links: [
          { label: "Permission engine", href: "/security#permissions", note: "Deny-by-default scopes", icon: faShieldHalved },
          { label: "Context exchange", href: "/documentation#exchange", note: "Consent-first app access", icon: faRoute },
          { label: "Audit trail", href: "/security#audit", note: "Every read recorded", icon: faScroll },
        ],
      },
    ],
  },
  {
    label: "Platform",
    href: "/platform",
    menu: [
      {
        title: "Architecture",
        links: [
          { label: "Platform overview", href: "/platform", note: "How the engines connect", icon: faCube },
          { label: "Data model", href: "/platform#data", note: "Records, versions, edges", icon: faDatabase },
          { label: "Request lifecycle", href: "/platform#lifecycle", note: "Identity → policy → retrieval", icon: faSitemap },
        ],
      },
      {
        title: "Deploy",
        links: [
          { label: "Security", href: "/security", note: "Mechanisms, not badges", icon: faShieldHalved },
          { label: "Integrations", href: "/integrations", note: "Applications and connectors", icon: faPlug },
          { label: "Pricing", href: "/pricing", note: "Limits enforced today", icon: faChartLine },
        ],
      },
    ],
  },
  {
    label: "Solutions",
    href: "/solutions",
    menu: [
      {
        title: "By team",
        links: [
          { label: "Personal knowledge", href: "/solutions#personal", note: "One archive, scoped access", icon: faFingerprint },
          { label: "Engineering", href: "/solutions#development", note: "Decisions linked to projects", icon: faCodeBranch },
          { label: "Business", href: "/solutions#business", note: "Tenant-safe shared context", icon: faCubes },
        ],
      },
      {
        title: "By need",
        links: [
          { label: "AI memory", href: "/solutions#ai", note: "Retrieval your users control", icon: faWandMagicSparkles },
          { label: "Research", href: "/solutions#research", note: "Sources bound to answers", icon: faMagnifyingGlass },
          { label: "Compliance", href: "/security#audit", note: "Exportable audit records", icon: faScroll },
        ],
      },
    ],
  },
  { label: "Integrations", href: "/integrations" },
  {
    label: "Developers",
    href: "/developers",
    menu: [
      {
        title: "Build",
        links: [
          { label: "Developer platform", href: "/developers", note: "Keys, scopes, rate limits", icon: faCode },
          { label: "Documentation", href: "/developers/docs", note: "Endpoints and examples", icon: faBookOpen },
          { label: "API reference", href: "/developers/api", note: "V1 request and response shapes", icon: faTerminal },
        ],
      },
      {
        title: "Tools",
        links: [
          { label: "Playground", href: "/developers/playground", note: "Call search from the browser", icon: faCirclePlay },
          { label: "API keys", href: "/developers/keys", note: "Hashed, shown once", icon: faKey },
          { label: "Webhooks", href: "/developers/webhooks", note: "Signed delivery", icon: faSatelliteDish },
        ],
      },
    ],
  },
  { label: "Pricing", href: "/pricing" },
  { label: "Security", href: "/security" },
  {
    label: "Resources",
    href: "/resources",
    menu: [
      {
        title: "Learn",
        links: [
          { label: "Resource library", href: "/resources", note: "Guides and reference", icon: faBookOpen },
          { label: "Documentation", href: "/documentation", note: "Concepts and flows", icon: faScroll },
          { label: "About CONTEXTOS", href: "/about", note: "What we build and why", icon: faCompass },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "Contact", href: "/contact", note: "Talk to the team", icon: faGlobe },
          { label: "Privacy", href: "/privacy", note: "Data handling", icon: faLock },
          { label: "Terms", href: "/terms", note: "Service terms", icon: faShieldHalved },
        ],
      },
    ],
  },
];

const DESCRIPTIONS: Record<string, string> = {
  Product: "The five engines that hold, connect and protect your context.",
  Platform: "Architecture, lifecycle and deployable surfaces.",
  Solutions: "Patterns for personal, engineering, business and research context.",
  Developers: "A versioned API with the same policy engine behind it.",
  Resources: "Documentation, company and the reasoning behind the system.",
};

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [menu, setMenu] = React.useState<string | null>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setOpen(false);
    setMenu(null);
  }, [pathname]);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu(null), 140);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const activeMenu = NAV.find((n) => n.label === menu);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-60 w-full transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled || menu
            ? "border-b border-[rgba(255,247,239,0.09)] bg-[rgba(9,9,9,0.8)] backdrop-blur-2xl"
            : "border-b border-transparent bg-transparent",
        )}
        onMouseLeave={scheduleClose}
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,209,102,0.35),rgba(255,87,34,0.4),transparent)] transition-opacity duration-500",
            scrolled || menu ? "opacity-100" : "opacity-0",
          )}
        />
        <div className="container-page flex h-[68px] items-center justify-between gap-4">
          <Link href="/" aria-label="CONTEXTOS home" className="group shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center lg:flex">
            {NAV.map((item, i) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const openItem = menu === item.label;
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => {
                    cancelClose();
                    setMenu(item.menu ? item.label : null);
                  }}
                  onFocus={() => setMenu(item.menu ? item.label : null)}
                >
                  <Link
                    href={item.href}
                    aria-expanded={item.menu ? openItem : undefined}
                    className={cn(
                      "group relative flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-[0.8125rem] transition-colors",
                      active || openItem ? "text-[#FFF7EF]" : "text-[#C9B3AB] hover:text-[#FFF7EF]",
                    )}
                  >
                    <span className="hidden font-mono text-[0.4375rem] tracking-[0.1em] text-[#5f4f4b] transition-colors group-hover:text-[#FF7939] 2xl:inline">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                    {item.menu && (
                      <svg
                        aria-hidden
                        viewBox="0 0 8 5"
                        className={cn(
                          "h-[3px] w-[7px] text-[#8D7A75] transition-transform duration-300",
                          openItem && "rotate-180",
                        )}
                      >
                        <path d="M0 0l4 5 4-5" fill="none" stroke="currentColor" strokeWidth="1" />
                      </svg>
                    )}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-2.5 -bottom-0.5 h-px origin-left bg-[linear-gradient(90deg,#FFD166,#FF5722)] transition-transform duration-300",
                        active || openItem ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </Link>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden whitespace-nowrap rounded-md px-3 py-2 text-[0.8125rem] text-[#C9B3AB] transition-colors hover:text-[#FFF7EF] sm:block"
            >
              Sign in
            </Link>
            <span className="hidden sm:block">
              <ButtonLink href="/register" size="sm" className="group rounded-full pl-4 pr-3">
              Get started
                <span className="ml-1 grid size-4 place-items-center rounded-full bg-[#1a0a05]/15 transition-transform group-hover:translate-x-0.5">
                  <Fa icon={faArrowRight} className="size-2" />
                </span>
              </ButtonLink>
            </span>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid size-9 place-items-center rounded-md border border-[rgba(255,247,239,0.14)] text-[#FFF7EF] transition-colors hover:bg-white/5 lg:hidden"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {activeMenu?.menu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={cancelClose}
              className="absolute inset-x-0 top-full hidden border-b border-[rgba(255,247,239,0.09)] bg-[rgba(9,9,9,0.97)] backdrop-blur-2xl lg:block"
            >
              <div className="container-page grid gap-10 py-9 md:grid-cols-[0.75fr_1.6fr]">
                <div className="border-r border-[rgba(255,247,239,0.07)] pr-8">
                  <span className="font-mono text-[0.5rem] uppercase tracking-[0.24em] text-[#5f4f4b]">
                    {String(NAV.findIndex((n) => n.label === menu) + 1).padStart(2, "0")} / 08
                  </span>
                  <p className="editorial-italic mt-3 text-[2.4rem] leading-none text-[#FFF7EF]">
                    {activeMenu.label}
                    <span className="text-[#FF5722]">.</span>
                  </p>
                  <p className="mt-3 max-w-[28ch] text-[0.75rem] leading-relaxed text-[#8D7A75]">
                    {DESCRIPTIONS[activeMenu.label]}
                  </p>
                  <Link
                    href={activeMenu.href}
                    className="group mt-5 inline-flex items-center gap-2 font-mono text-[0.5rem] uppercase tracking-[0.18em] text-[#FFD166]"
                  >
                    <span className="link-underline">Open section</span>
                    <Fa icon={faArrowRight} className="size-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>

                <div className="grid gap-8 sm:grid-cols-2">
                  {activeMenu.menu.map((group) => (
                    <div key={group.title}>
                      <p className="font-mono text-[0.5rem] uppercase tracking-[0.22em] text-[#8D7A75]">
                        {group.title}
                      </p>
                      <ul className="mt-3 space-y-1">
                        {group.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              className="group flex items-start gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-[rgba(255,247,239,0.045)]"
                            >
                              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border border-[rgba(255,247,239,0.09)] text-[#FF7939] transition-colors group-hover:border-[rgba(255,209,102,0.32)] group-hover:text-[#FFD166]">
                                <Fa icon={link.icon} className="size-2.5" />
                              </span>
                              <span>
                                <span className="flex items-center gap-1.5 text-[0.8125rem] text-[#FFF7EF]">
                                  {link.label}
                                  <Fa
                                    icon={faArrowRight}
                                    className="size-2 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                                  />
                                </span>
                                <span className="mt-0.5 block text-[0.6875rem] text-[#8D7A75]">{link.note}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 top-[68px] z-50 overflow-y-auto bg-[rgba(9,9,9,0.985)] backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex flex-col py-6">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * i, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    className="flex items-center justify-between border-b border-[rgba(255,247,239,0.09)] py-4 text-xl tracking-tight text-[#FFF7EF]"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-[0.5rem] tracking-[0.14em] text-[#5f4f4b]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {item.label}
                    </span>
                    <Fa icon={faArrowRight} className="size-3 text-[#FF5722]" />
                  </Link>
                </motion.div>
              ))}
              <div className="mt-6 flex flex-col gap-2">
                <ButtonLink href="/register" size="lg" className="w-full rounded-full">
                  Get started
                </ButtonLink>
                <ButtonLink href="/login" variant="secondary" size="lg" className="w-full rounded-full">
                  Sign in
                </ButtonLink>
              </div>
              <p className="mt-8 font-mono text-[0.5625rem] leading-relaxed tracking-[0.14em] text-[#5f4f4b]">
                CONTEXTOS® — THE CONTEXT LAYER OF THE INTERNET.
              </p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
