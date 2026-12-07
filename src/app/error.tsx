"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    // Client-side diagnostics only; server errors are logged with a request id.
    console.error("[contextos] render error", { digest: error.digest });
  }, [error.digest]);

  return (
    <div className="grid min-h-[70vh] place-items-center px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-11 place-items-center rounded-lg border border-danger/25 bg-danger/[0.06]">
          <AlertTriangle className="size-5 text-danger" />
        </div>
        <h1 className="mt-4 text-lg tracking-tight text-primary">Something went wrong</h1>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-secondary">
          The page could not be rendered. The failure was logged server-side; if you report it, include the request id
          from the response headers.
        </p>
        {error.digest && (
          <p className="mt-3 rounded border border-border bg-surface px-2 py-1 font-mono text-[0.625rem] text-tertiary">
            digest: {error.digest}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={reset}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3 text-[0.8125rem] font-medium text-accent-ink"
          >
            <RotateCcw className="size-3.5" /> Try again
          </button>
          <Link
            href="/app"
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-[0.8125rem] text-secondary hover:text-primary"
          >
            Back to workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
