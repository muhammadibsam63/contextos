import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <p className="mt-10 font-mono text-[0.625rem] tracking-[0.18em] text-tertiary">ERROR 404</p>
        <h1 className="display mt-3">This context does not exist.</h1>
        <p className="mt-3 text-[0.875rem] leading-relaxed text-secondary">
          The page may have been removed, or it belongs to a workspace you do not have access to. Nothing was changed.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href="/" className="inline-flex h-9 items-center rounded-md bg-accent px-3 text-[0.8125rem] font-medium text-accent-ink">
            Home
          </Link>
          <Link href="/app" className="inline-flex h-9 items-center rounded-md border border-border px-3 text-[0.8125rem] text-secondary hover:text-primary">
            Workspace
          </Link>
          <Link href="/documentation" className="inline-flex h-9 items-center rounded-md px-3 text-[0.8125rem] text-tertiary hover:text-primary">
            Documentation
          </Link>
        </div>
      </div>
    </div>
  );
}
