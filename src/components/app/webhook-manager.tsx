"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Plus, Trash2, Webhook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Checkbox } from "@/components/ui/field";
import { CopyButton } from "@/components/ui/copy-button";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { relativeTime } from "@/lib/utils";

const EVENTS = [
  "context.created",
  "context.updated",
  "context.deleted",
  "consent.granted",
  "consent.revoked",
  "token.revoked",
] as const;

export interface WebhookRow {
  id: string;
  applicationId: string;
  applicationName: string;
  url: string;
  events: string[];
  active: boolean;
  lastDeliveryAt: string | null;
  failureCount: number;
  lastResponseStatus: number | null;
  createdAt: string;
}

export function WebhookManager({
  initial,
  applications,
}: {
  initial: WebhookRow[];
  applications: { id: string; name: string }[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [hooks, setHooks] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [events, setEvents] = React.useState<string[]>(["context.created"]);
  const [secret, setSecret] = React.useState<string | null>(null);

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    try {
      const created = await apiFetch<WebhookRow & { secret: string }>("/api/v1/webhooks", {
        method: "POST",
        json: {
          applicationId: String(data.get("applicationId") ?? ""),
          url: String(data.get("url") ?? ""),
          events,
        },
      });
      setHooks((prev) => [created, ...prev]);
      setSecret(created.secret);
      form.reset();
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Could not create webhook", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  const toggle = async (hook: WebhookRow) => {
    setPending(true);
    try {
      const updated = await apiFetch<WebhookRow>(`/api/v1/webhooks/${hook.id}`, {
        method: "PATCH",
        json: { active: !hook.active },
      });
      setHooks((prev) => prev.map((h) => (h.id === hook.id ? updated : h)));
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  const remove = async (hook: WebhookRow) => {
    setPending(true);
    try {
      await apiFetch(`/api/v1/webhooks/${hook.id}`, { method: "DELETE" });
      setHooks((prev) => prev.filter((h) => h.id !== hook.id));
      toast({ title: "Webhook deleted", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Delete failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-tertiary">
          {hooks.filter((h) => h.active).length} active endpoint{hooks.filter((h) => h.active).length === 1 ? "" : "s"}
        </p>
        <Button size="sm" disabled={applications.length === 0} onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> Add endpoint
        </Button>
      </div>

      {applications.length === 0 && (
        <div className="flex items-start gap-2 rounded-md border border-warning/25 bg-warning/[0.06] p-3">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" />
          <p className="text-[0.75rem] leading-relaxed text-secondary">
            Webhooks belong to a registered application. Register one on the Exchange page first.
          </p>
        </div>
      )}

      {hooks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <Webhook className="mx-auto size-5 text-tertiary" />
          <p className="mt-3 text-[0.875rem] text-primary">No webhook endpoints</p>
          <p className="mx-auto mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
            Endpoints receive signed event payloads. Each endpoint gets its own secret, shown once at creation and
            stored only as a hash.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {hooks.map((hook) => (
            <li key={hook.id} className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <code className="truncate font-mono text-[0.6875rem] text-primary">{hook.url}</code>
                  <Badge tone={hook.active ? "accent" : "muted"}>{hook.active ? "active" : "paused"}</Badge>
                </div>
                <p className="mt-1 font-mono text-[0.5625rem] text-tertiary">
                  {hook.applicationName} · {hook.events.join(", ")} · created {relativeTime(hook.createdAt)}
                  {hook.failureCount > 0 ? ` · ${hook.failureCount} failures` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" loading={pending} onClick={() => toggle(hook)}>
                  {hook.active ? "Pause" : "Resume"}
                </Button>
                <Button size="sm" variant="ghost" loading={pending} onClick={() => remove(hook)}>
                  <Trash2 className="size-3" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a webhook endpoint"
        description="Deliveries are signed with the endpoint secret. Only https endpoints are accepted."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="webhook-form" loading={pending} disabled={events.length === 0}>
              Add endpoint
            </Button>
          </>
        }
      >
        <form id="webhook-form" onSubmit={create} className="space-y-4">
          <Field label="Application" htmlFor="webhook-app" required>
            <select
              id="webhook-app"
              name="applicationId"
              required
              className="h-9 w-full rounded-md border border-border bg-bg px-3 text-[0.8125rem] text-primary outline-none focus:border-accent/60"
            >
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Endpoint URL" htmlFor="webhook-url" required hint="https only">
            <Input id="webhook-url" name="url" type="url" required placeholder="https://example.com/hooks/contextos" />
          </Field>
          <div>
            <p className="text-[0.8125rem] font-medium text-primary">Events</p>
            <div className="mt-2 space-y-1.5">
              {EVENTS.map((evt) => (
                <label key={evt} className="flex cursor-pointer items-center gap-2.5 rounded-md border border-border p-2">
                  <Checkbox
                    checked={events.includes(evt)}
                    onChange={(e) =>
                      setEvents((prev) => (e.target.checked ? [...prev, evt] : prev.filter((x) => x !== evt)))
                    }
                  />
                  <span className="font-mono text-[0.6875rem] text-secondary">{evt}</span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={secret !== null}
        onClose={() => setSecret(null)}
        title="Copy the signing secret"
        description="Shown once. Store it wherever your endpoint verifies signatures."
        footer={<Button onClick={() => setSecret(null)}>I have stored it</Button>}
      >
        <div className="flex items-center gap-2 rounded-md border border-border bg-bg/60 p-2.5">
          <code className="min-w-0 flex-1 break-all font-mono text-[0.6875rem] text-accent-soft">{secret}</code>
          {secret && <CopyButton value={secret} label="Copy secret" />}
        </div>
      </Modal>
    </div>
  );
}
