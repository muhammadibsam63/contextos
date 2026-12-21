import Link from "next/link";
import { ArrowLeft, Lock, Network, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CreatorFooter } from "@/components/brand/creator-footer";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* brand panel */}
      <aside className="relative hidden overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-texture opacity-70" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 top-1/3 size-[420px] rounded-full opacity-50 blur-[100px]"
          style={{ background: "radial-gradient(circle, rgba(255,121,57,0.14), transparent 70%)" }}
        />
        <Link href="/" className="relative z-10 inline-flex">
          <Logo />
        </Link>

        <div className="relative z-10 max-w-md">
          <p className="eyebrow">The context layer</p>
          <p className="mt-4 text-2xl leading-snug tracking-tight text-primary">
            One permission-controlled layer between your digital world and the applications that ask for it.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: ShieldCheck, title: "Deny by default", body: "Every read is checked against ownership, tenant and scope." },
              { icon: Network, title: "Grounded graph", body: "Relationships are read from your records, never invented." },
              { icon: Lock, title: "Revocable access", body: "Grant an application exactly the records you choose." },
            ].map((item) => (
              <li key={item.title} className="flex gap-3">
                <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border border-border bg-surface-elevated">
                  <item.icon className="size-3.5 text-accent" strokeWidth={1.6} />
                </div>
                <div>
                  <p className="text-[0.8125rem] font-medium text-primary">{item.title}</p>
                  <p className="mt-0.5 text-[0.75rem] leading-relaxed text-secondary">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 font-mono text-[0.625rem] leading-relaxed text-tertiary">
          CONTEXTOS® · PERMISSION-AWARE CONTEXT INFRASTRUCTURE
        </p>
      </aside>

      {/* form panel */}
      <main id="main" className="relative flex flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 lg:border-0 lg:px-10">
          <Link href="/" className="inline-flex lg:hidden">
            <Logo size={22} />
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-[0.8125rem] text-secondary transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Back to site
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-medium tracking-tight text-primary">{title}</h1>
            <p className="mt-2 text-[0.875rem] leading-relaxed text-secondary">{description}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 border-t border-border pt-5">{footer}</div>}
          </div>
        </div>
        <CreatorFooter />
      </main>
    </div>
  );
}
