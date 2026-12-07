"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Ban, KeyRound, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Textarea, Checkbox } from "@/components/ui/field";
import { CopyButton } from "@/components/ui/copy-button";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { SCOPE_DESCRIPTIONS, SCOPES } from "@/lib/domain";
import { formatDate, relativeTime } from "@/lib/utils";

export interface ApplicationRow {
  id: string;
  name: string;
  description: string;
  clientId: string;
  redirectUris: string[];
  scopes: string[];
  status: "active" | "disabled";
  createdAt: string;
}

export interface ConsentRow {
  id: string;
  applicationId: string;
  applicationName: string;
  scopes: string[];
  grantedAt: string;
  sharedContexts: number;
}

export interface TokenRow {
  id: string;
  applicationName: string;
  scopes: string[];
  expiresAt: string;
  lastUsedAt: string | null;
}

export function ExchangeManager({
  applications,
  consents,
  tokens,
}: {
  applications: ApplicationRow[];
  consents: ConsentRow[];
  tokens: TokenRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState<string | null>(null);
  const [secret, setSecret] = React.useState<{ clientId: string; clientSecret: string; name: string } | null>(null);
  const [scopes, setScopes] = React.useState<string[]>(["context:read", "search:read"]);

  const register = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending("register");
    const data = new FormData(event.currentTarget);
    const uris = String(data.get("redirectUris") ?? "")
      .split(/[\n,]/)
      .map((u) => u.trim())
      .filter(Boolean);
    try {
      const result = await apiFetch<{
        application: { clientId: string; name: string };
        clientSecret: string;
      }>("/api/v1/applications", {
        method: "POST",
        json: {
          name: String(data.get("name") ?? ""),
          description: String(data.get("description") ?? ""),
          websiteUrl: String(data.get("website") ?? "") || undefined,
          redirectUris: uris,
          scopes,
        },
      });
      setSecret({
        clientId: result.application.clientId,
        clientSecret: result.clientSecret,
        name: result.application.name,
      });
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Registration failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const rotate = async (app: ApplicationRow) => {
    setPending(app.id);
    try {
      const result = await apiFetch<{ clientSecret: string }>(`/api/v1/applications/${app.id}`, {
        method: "PATCH",
        json: { action: "rotate" },
      });
      setSecret({ clientId: app.clientId, clientSecret: result.clientSecret, name: app.name });
      toast({ title: "Secret rotated", description: "Existing tokens for this application were revoked.", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Rotation failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const toggle = async (app: ApplicationRow) => {
    setPending(app.id);
    try {
      await apiFetch(`/api/v1/applications/${app.id}`, { method: "PATCH", json: { action: "toggle" } });
      toast({
        title: app.status === "active" ? "Application disabled" : "Application enabled",
        description: app.status === "active" ? "Its tokens were revoked." : "New authorization requests will work again.",
        tone: "success",
      });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const revoke = async (consent: ConsentRow) => {
    setPending(consent.id);
    try {
      await apiFetch(`/api/v1/exchange/consent`, { method: "DELETE", json: { applicationId: consent.applicationId } });
      toast({ title: "Consent revoked", description: "Grants and access tokens were removed.", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Revocation failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[0.875rem] font-medium text-primary">Registered applications</h2>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> Register application
          </Button>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <KeyRound className="mx-auto size-5 text-tertiary" />
            <p className="mt-3 text-[0.875rem] text-primary">No applications registered</p>
            <p className="mx-auto mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
              Register a client to let an external application request context through the consent flow. Nothing is
              shared until you approve a specific request.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {applications.map((app) => (
              <li key={app.id} className="space-y-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[0.875rem] text-primary">{app.name}</p>
                  <Badge tone={app.status === "active" ? "accent" : "danger"}>{app.status}</Badge>
                  <span className="font-mono text-[0.5625rem] text-tertiary">registered {formatDate(app.createdAt)}</span>
                  <div className="ml-auto flex gap-1.5">
                    <Button size="sm" variant="ghost" loading={pending === app.id} onClick={() => rotate(app)}>
                      <RefreshCw className="size-3" /> Rotate secret
                    </Button>
                    <Button size="sm" variant="ghost" loading={pending === app.id} onClick={() => toggle(app)}>
                      <Ban className="size-3" /> {app.status === "active" ? "Disable" : "Enable"}
                    </Button>
                  </div>
                </div>
                {app.description && <p className="text-[0.75rem] text-secondary">{app.description}</p>}
                <div className="flex flex-wrap items-center gap-2">
                  <code className="rounded bg-bg/60 px-2 py-1 font-mono text-[0.625rem] text-accent-soft">{app.clientId}</code>
                  <CopyButton value={app.clientId} label="Copy id" />
                  <span className="font-mono text-[0.5625rem] text-tertiary">
                    {app.redirectUris.length} redirect URI{app.redirectUris.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {app.scopes.map((s) => (
                    <span key={s} className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.5rem] text-tertiary">
                      {s}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-[0.875rem] font-medium text-primary">Active consents</h2>
        {consents.length === 0 ? (
          <p className="rounded-lg border border-border bg-surface p-4 text-[0.75rem] leading-relaxed text-tertiary">
            No application currently has consent. When you approve a request, it appears here with the scope and the
            number of records shared — and can be revoked in one action.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {consents.map((consent) => (
              <li key={consent.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] text-primary">{consent.applicationName}</p>
                  <p className="mt-0.5 font-mono text-[0.5625rem] text-tertiary">
                    granted {relativeTime(consent.grantedAt)} · {consent.sharedContexts} record
                    {consent.sharedContexts === 1 ? "" : "s"} shared
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {consent.scopes.map((s) => (
                      <span key={s} className="rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[0.5rem] text-accent">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="sm" variant="danger" loading={pending === consent.id} onClick={() => revoke(consent)}>
                  Revoke consent
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-[0.875rem] font-medium text-primary">Active access tokens</h2>
        {tokens.length === 0 ? (
          <p className="rounded-lg border border-border bg-surface p-4 text-[0.75rem] text-tertiary">
            No live tokens. Access tokens expire after one hour and are never displayed.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {tokens.map((token) => (
              <li key={token.id} className="flex items-center gap-3 p-3.5">
                <ShieldCheck className="size-3.5 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.75rem] text-primary">{token.applicationName}</p>
                  <p className="font-mono text-[0.5625rem] text-tertiary">
                    expires {relativeTime(token.expiresAt)}
                    {token.lastUsedAt ? ` · last used ${relativeTime(token.lastUsedAt)}` : " · unused"}
                  </p>
                </div>
                <span className="font-mono text-[0.5625rem] text-tertiary">{token.scopes.length} scopes</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Register an application"
        description="Redirect URIs are exact-matched. Scopes define the maximum this client may ever request."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="app-form" loading={pending === "register"}>
              Register
            </Button>
          </>
        }
      >
        <form id="app-form" onSubmit={register} className="space-y-4">
          <Field label="Application name" htmlFor="app-name" required>
            <Input id="app-name" name="name" required maxLength={120} placeholder="Analyst assistant" />
          </Field>
          <Field label="Description" htmlFor="app-desc">
            <Textarea id="app-desc" name="description" rows={2} maxLength={1000} placeholder="What this application does with context." />
          </Field>
          <Field label="Website" htmlFor="app-site" hint="Optional">
            <Input id="app-site" name="website" type="url" placeholder="https://app.example.com" />
          </Field>
          <Field label="Redirect URIs" htmlFor="app-uris" hint="One per line" required>
            <Textarea
              id="app-uris"
              name="redirectUris"
              rows={3}
              required
              placeholder={"https://app.example.com/callback"}
              className="font-mono text-[0.75rem]"
            />
          </Field>
          <div>
            <p className="text-[0.8125rem] font-medium text-primary">Requestable scopes</p>
            <div className="mt-2 space-y-1.5">
              {SCOPES.map((scope) => (
                <label
                  key={scope}
                  className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border p-2.5 hover:border-border-strong"
                >
                  <Checkbox
                    checked={scopes.includes(scope)}
                    onChange={(e) =>
                      setScopes((prev) => (e.target.checked ? [...prev, scope] : prev.filter((s) => s !== scope)))
                    }
                    className="mt-0.5"
                  />
                  <span>
                    <span className="block font-mono text-[0.6875rem] text-primary">{scope}</span>
                    <span className="block text-[0.6875rem] text-tertiary">{SCOPE_DESCRIPTIONS[scope]}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={secret !== null}
        onClose={() => setSecret(null)}
        title="Store the client secret"
        description="This is the only time the secret is available. Rotating it revokes existing tokens."
        footer={<Button onClick={() => setSecret(null)}>I have stored it</Button>}
      >
        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-md border border-warning/25 bg-warning/[0.06] p-3">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" />
            <p className="text-[0.75rem] leading-relaxed text-secondary">
              Keep this on your server. It authenticates token exchanges and must never reach a browser.
            </p>
          </div>
          <div>
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">Client id</p>
            <div className="mt-1 flex items-center gap-2 rounded-md border border-border bg-bg/60 p-2">
              <code className="min-w-0 flex-1 break-all font-mono text-[0.6875rem] text-secondary">{secret?.clientId}</code>
              {secret && <CopyButton value={secret.clientId} />}
            </div>
          </div>
          <div>
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">Client secret</p>
            <div className="mt-1 flex items-center gap-2 rounded-md border border-border bg-bg/60 p-2">
              <code className="min-w-0 flex-1 break-all font-mono text-[0.6875rem] text-accent-soft">
                {secret?.clientSecret}
              </code>
              {secret && <CopyButton value={secret.clientSecret} />}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
