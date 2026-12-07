"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Github, Globe, Plus, Webhook, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { formatDate } from "@/lib/utils";

export interface IntegrationRow {
  id: string;
  provider: "github" | "rest" | "webhook";
  name: string;
  status: string;
  lastSyncedAt: string | null;
  lastError: string | null;
  createdAt: string;
  hasCredentials: boolean;
}

const PROVIDERS = [
  {
    id: "github" as const,
    label: "GitHub",
    icon: Github,
    blurb: "Store a personal access token for repository context. Synchronisation is not enabled in this build.",
    field: "Personal access token",
    placeholder: "ghp_…",
  },
  {
    id: "rest" as const,
    label: "Custom REST API",
    icon: Globe,
    blurb: "Store a bearer token and base endpoint for your own service.",
    field: "Bearer token",
    placeholder: "token_…",
  },
  {
    id: "webhook" as const,
    label: "Webhook",
    icon: Webhook,
    blurb: "Register a signing secret for outbound deliveries. Delivery adapters are pending.",
    field: "Signing secret",
    placeholder: "whsec_…",
  },
];

export function IntegrationManager({ initial }: { initial: IntegrationRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<string | null>(null);

  const connect = async (event: React.FormEvent<HTMLFormElement>, provider: "github" | "rest" | "webhook") => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending("connect");
    try {
      await apiFetch("/api/v1/integrations", {
        method: "POST",
        json: {
          provider,
          name: String(data.get("name") ?? "") || PROVIDERS.find((p) => p.id === provider)?.label,
          token: String(data.get("token") ?? ""),
          ...(data.get("endpoint") ? { endpoint: String(data.get("endpoint")) } : {}),
        },
      });
      toast({
        title: "Credentials stored",
        description: "Encrypted with AES-256-GCM. No data has been synchronised.",
        tone: "success",
      });
      setOpen(null);
      router.refresh();
    } catch (err) {
      toast({ title: "Connection failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const disconnect = async (row: IntegrationRow) => {
    setPending(row.id);
    try {
      await apiFetch(`/api/v1/integrations/${row.id}`, { method: "DELETE" });
      toast({ title: "Disconnected", description: "Stored credentials were deleted.", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Disconnect failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-3">
        {PROVIDERS.map((provider) => {
          const existing = initial.filter((i) => i.provider === provider.id);
          return (
            <div key={provider.id} className="flex flex-col rounded-lg border border-border bg-surface p-4">
              <div className="flex items-start justify-between">
                <div className="grid size-9 place-items-center rounded-md border border-border bg-surface-elevated">
                  <provider.icon className="size-4 text-accent" strokeWidth={1.6} />
                </div>
                <Badge tone={existing.length > 0 ? "accent" : "muted"}>
                  {existing.length > 0 ? "configured" : "not connected"}
                </Badge>
              </div>
              <p className="mt-4 text-[0.875rem] text-primary">{provider.label}</p>
              <p className="mt-1 flex-1 text-[0.75rem] leading-relaxed text-secondary">{provider.blurb}</p>
              <Button
                size="sm"
                variant={existing.length > 0 ? "secondary" : "primary"}
                className="mt-4 w-full"
                onClick={() => setOpen(provider.id)}
              >
                <Plus className="size-3" /> {existing.length > 0 ? "Replace credentials" : "Configure"}
              </Button>
            </div>
          );
        })}
      </div>

      <div>
        <h2 className="mb-2 text-[0.875rem] font-medium text-primary">Configured</h2>
        {initial.length === 0 ? (
          <p className="rounded-lg border border-border bg-surface p-4 text-[0.75rem] leading-relaxed text-tertiary">
            No integrations configured. Credentials you add are encrypted at rest and never returned to the browser.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {initial.map((row) => (
              <li key={row.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.8125rem] text-primary">{row.name}</p>
                    <Badge tone="neutral" mono>{row.provider}</Badge>
                    <Badge tone="warning">credentials stored · no sync</Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-[0.5625rem] text-tertiary">
                    added {formatDate(row.createdAt)}
                    {row.lastSyncedAt ? ` · last sync ${formatDate(row.lastSyncedAt)}` : " · never synchronised"}
                  </p>
                  {row.lastError && <p className="mt-1 text-[0.6875rem] text-warning">{row.lastError}</p>}
                </div>
                <Button size="sm" variant="ghost" loading={pending === row.id} onClick={() => disconnect(row)}>
                  <X className="size-3" /> Disconnect
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {PROVIDERS.map((provider) => (
        <Modal
          key={provider.id}
          open={open === provider.id}
          onClose={() => setOpen(null)}
          title={`Configure ${provider.label}`}
          description="Credentials are encrypted with AES-256-GCM before storage and are never returned by the API."
          footer={
            <>
              <Button variant="ghost" onClick={() => setOpen(null)}>Cancel</Button>
              <Button type="submit" form={`integration-${provider.id}`} loading={pending === "connect"}>
                Store credentials
              </Button>
            </>
          }
        >
          <form
            id={`integration-${provider.id}`}
            onSubmit={(e) => connect(e, provider.id)}
            className="space-y-3"
          >
            <Field label="Display name" htmlFor={`name-${provider.id}`}>
              <Input id={`name-${provider.id}`} name="name" defaultValue={provider.label} maxLength={120} />
            </Field>
            <Field label={provider.field} htmlFor={`token-${provider.id}`} required>
              <Input
                id={`token-${provider.id}`}
                name="token"
                type="password"
                required
                minLength={8}
                placeholder={provider.placeholder}
                autoComplete="off"
              />
            </Field>
            {provider.id === "rest" && (
              <Field label="Base endpoint" htmlFor="endpoint-rest">
                <Input id="endpoint-rest" name="endpoint" type="url" placeholder="https://api.example.com" />
              </Field>
            )}
            <p className="rounded-md border border-warning/25 bg-warning/[0.05] p-2.5 text-[0.6875rem] leading-relaxed text-secondary">
              This build stores credentials but does not implement a provider sync adapter. The status is shown as
              “credentials stored · no sync” rather than claiming a working connection.
            </p>
          </form>
        </Modal>
      ))}
    </div>
  );
}
