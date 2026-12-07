"use client";

import * as React from "react";
import { AlertCircle, Check, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/field";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { SCOPE_DESCRIPTIONS, type Scope } from "@/lib/domain";

interface ContextOption {
  id: string;
  title: string;
  type: string;
  updatedAt: string;
}

export function ConsentForm({
  clientId,
  applicationName,
  applicationDescription,
  redirectUri,
  scopes,
  codeChallenge,
  state,
  contexts,
}: {
  clientId: string;
  applicationName: string;
  applicationDescription: string;
  redirectUri: string;
  scopes: Scope[];
  codeChallenge: string;
  state: string | null;
  contexts: ContextOption[];
}) {
  const [selected, setSelected] = React.useState<string[]>([]);
  const [pending, setPending] = React.useState<"approve" | "deny" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const decide = async (decision: "approve" | "deny") => {
    setPending(decision);
    setError(null);
    try {
      const data = await apiFetch<{ redirectTo: string }>("/api/oauth/approve", {
        method: "POST",
        json: {
          clientId,
          redirectUri,
          scopes,
          codeChallenge,
          state: state ?? undefined,
          contextIds: decision === "approve" ? selected : [],
          decision,
        },
      });
      window.location.assign(data.redirectTo);
    } catch (err) {
      setError(errorMessage(err));
      setPending(null);
    }
  };

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-surface p-5">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-md border border-border bg-surface-elevated font-mono text-[0.75rem] text-accent">
            {applicationName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-[0.875rem] font-medium text-primary">{applicationName}</p>
            <p className="mt-0.5 text-[0.75rem] leading-relaxed text-secondary">
              {applicationDescription || "This application is requesting access to your context."}
            </p>
            <p className="mt-1 font-mono text-[0.5625rem] text-tertiary">{clientId}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Requested scopes</p>
        <ul className="mt-3 space-y-2">
          {scopes.map((scope) => (
            <li key={scope} className="flex items-start gap-2.5 rounded-md border border-border bg-bg/40 px-3 py-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-accent" />
              <div>
                <p className="font-mono text-[0.6875rem] text-primary">{scope}</p>
                <p className="mt-0.5 text-[0.6875rem] leading-relaxed text-tertiary">{SCOPE_DESCRIPTIONS[scope]}</p>
              </div>
            </li>
          ))}
        </ul>
        {scopes.includes("context:read") && (
          <p className="mt-2 font-mono text-[0.5625rem] text-tertiary">
            READ SCOPE DOES NOT IMPLY RECORD ACCESS — SELECT RECORDS BELOW.
          </p>
        )}
      </div>

      <div className="rounded-lg border border-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">
            Records to share
          </p>
          <span className="font-mono text-[0.5625rem] text-accent">{selected.length} selected</span>
        </div>

        {contexts.length === 0 ? (
          <p className="mt-3 text-[0.75rem] leading-relaxed text-secondary">
            You have no context records yet. Approving will grant the scope but share no records until you create and
            grant some.
          </p>
        ) : (
          <>
            <div className="mt-2 flex items-center justify-between border-b border-border pb-2">
              <span className="text-[0.6875rem] text-tertiary">
                Only records with visibility <code className="text-accent-soft">exchange</code> are returned to applications.
              </span>
              <button
                onClick={() =>
                  setSelected(
                    selected.length === contexts.length ? [] : contexts.map((c) => c.id),
                  )
                }
                className="font-mono text-[0.5625rem] text-secondary underline decoration-border underline-offset-2 hover:text-primary"
              >
                {selected.length === contexts.length ? "CLEAR" : "SELECT ALL"}
              </button>
            </div>
            <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
              {contexts.map((c) => (
                <li key={c.id}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-md border border-border px-3 py-2 transition-colors hover:border-border-strong">
                    <Checkbox checked={selected.includes(c.id)} onChange={() => toggle(c.id)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.75rem] text-primary">{c.title}</span>
                      <span className="block font-mono text-[0.5625rem] uppercase text-tertiary">{c.type}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-md border border-danger/25 bg-danger/[0.06] px-3 py-2.5 text-[0.8125rem] text-danger">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          size="lg"
          className="flex-1"
          loading={pending === "approve"}
          disabled={pending !== null}
          onClick={() => decide("approve")}
        >
          <ShieldCheck className="size-4" />
          Approve {selected.length > 0 ? `and share ${selected.length}` : "scopes"}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          className="flex-1"
          loading={pending === "deny"}
          disabled={pending !== null}
          onClick={() => decide("deny")}
        >
          <X className="size-4" />
          Deny access
        </Button>
      </div>
      <p className="text-center font-mono text-[0.5625rem] text-tertiary">
        YOU CAN REVOKE THIS AT ANY TIME IN CONTEXT EXCHANGE
      </p>
    </div>
  );
}
