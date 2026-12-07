import Link from "next/link";
import { Fa, faArrowRight, faCube } from "@/components/ui/fa";
import { cn } from "@/lib/utils";

/**
 * Page opener for every marketing surface. One shared composition keeps the
 * whole site in the same art direction: index tag, oversized mixed-font
 * statement, a warm orbital field and an optional action row.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  align = "left",
  index = "00",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children?: React.ReactNode;
  align?: "left" | "center";
  index?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-texture opacity-50" />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-[-55%] h-[520px] w-[520px] rounded-full opacity-70 blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(255,87,34,0.20), transparent 68%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-[-60%] h-[420px] w-[420px] rounded-full opacity-60 blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(192,38,211,0.16), transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-6 top-10 hidden select-none font-editorial text-[9rem] leading-none text-[rgba(255,209,102,0.05)] lg:block"
      >
        {index}
      </div>

      <div
        className={cn(
          "container-page relative py-16 sm:py-24 lg:py-28",
          align === "center" && "text-center",
        )}
      >
        <div className={cn("flex items-center gap-3", align === "center" && "justify-center")}>
          <span className="font-mono text-[0.5625rem] tracking-[0.24em] text-accent">{index}</span>
          <span className="h-px w-8 bg-[rgba(255,121,57,0.45)]" />
          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.24em] text-champagne">{eyebrow}</span>
        </div>

        <h1
          className={cn(
            "statement mt-7 max-w-4xl text-balance text-primary",
            align === "center" && "mx-auto",
          )}
        >
          {title}
        </h1>

        <p
          className={cn(
            "mt-6 max-w-2xl text-pretty text-[0.9375rem] leading-relaxed text-secondary sm:text-[1rem]",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>

        {children && (
          <div
            className={cn(
              "mt-9 flex flex-wrap items-center gap-3",
              align === "center" && "justify-center",
            )}
          >
            {children}
          </div>
        )}
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,209,102,0.28),rgba(255,87,34,0.35),transparent)]"
      />
    </section>
  );
}

/**
 * Section opener. Oversized index numeral, metallic rule, editorial statement
 * and an optional action. Used on the homepage and every product page.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
}: {
  index?: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="grid gap-8 border-t border-border pt-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
      <div className="flex gap-5 sm:gap-7">
        {index && (
          <div className="hidden shrink-0 flex-col items-center sm:flex">
            <span className="font-mono text-[0.625rem] tracking-[0.18em] text-accent">{index}</span>
            <span className="rail mt-3 h-16" />
          </div>
        )}
        <div className="max-w-3xl">
          <div className="flex items-center gap-3">
            <Fa icon={faCube} className="size-2.5 text-[rgba(255,209,102,0.7)]" />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h2 className="statement-sm mt-4 text-balance text-primary">{title}</h2>
          {description && (
            <p className="mt-4 max-w-xl text-pretty text-[0.875rem] leading-relaxed text-secondary">
              {description}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Small inline link that matches the new underline treatment. */
export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-primary transition-colors hover:text-accent",
        className,
      )}
    >
      <span className="link-underline">{children}</span>
      <Fa icon={faArrowRight} className="size-2.5 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-3xl space-y-5 text-[0.9375rem] leading-relaxed text-secondary",
        "[&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-medium [&_h2]:tracking-tight [&_h2]:text-primary",
        "[&_h3]:mt-8 [&_h3]:text-[0.9375rem] [&_h3]:font-medium [&_h3]:text-primary",
        "[&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li]:leading-relaxed",
        "[&_a]:text-accent [&_a]:underline [&_a]:decoration-accent/40 [&_a]:underline-offset-2",
        "[&_strong]:text-primary [&_strong]:font-medium",
        "[&_code]:font-mono [&_code]:text-[0.8125em] [&_code]:text-accent-soft",
        "scroll-mt-24",
        className,
      )}
    >
      {children}
    </div>
  );
}
