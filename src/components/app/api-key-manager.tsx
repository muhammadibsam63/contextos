"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, KeyRound, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Checkbox } from "@/components/ui/field";
import { CopyButton } from "@/components/ui/copy-button";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { SCOPE_DESCRIPTIONS, SCOPES } from "@/lib/domain";
import { formatDate, relativeTime } from "@/lib/utils";

export interface ApiKeyRow {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
}

export function ApiKeyManager({ initial }: { initial: ApiKeyRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [keys, setKeys] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [created, setCreated] = React.useState<{ secret: string; name: string } | null>(null);
  const [scopes, setScopes] = React.useState<string[]>(["context:read"]);

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      const result = await apiFetch<{ id: string; secret: string; name: string; prefix: string; scopes: string[] }>(
        "/api/v1/api-keys",
        {
          method: "POST",
          json: {
            name: String(data.get("name") ?? ""),
            scopes,
            ...(data.get("expires") ? { expiresInDays: Number(data.get("expires")) } : {}),
          },
        },
      );
      setKeys((prev) => [
        {
          id: result.id,
          name: result.name,
          prefix: result.prefix,
          scopes: result.scopes,
          createdAt: new Date().toISOString(),
          lastUsedAt: null,
          expiresAt: null,
          revokedAt: null,
        },
        ...prev,
      ]);
      setCreated({ secret: result.secret, name: result.name });
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Could not create key", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  const revoke = async (key: ApiKeyRow) => {
    setPending(true);
    try {
      await apiFetch(`/api/v1/api-keys/${key.id}`, { method: "DELETE" });
      setKeys((prev) => prev.map((k) => (k.id === key.id ? { ...k, revokedAt: new Date().toISOString() } : k)));
      toast({ title: "Key revoked", description: "Requests using it now fail with 401.", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Revocation failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-tertiary">
          {keys.filter((k) => !k.revokedAt).length} active keys
        </p>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> Create key
        </Button>
      </div>

      {keys.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <KeyRound className="mx-auto size-5 text-tertiary" />
          <p className="mt-3 text-[0.875rem] text-primary">No API keys yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
            Create a scoped key to call the v1 API from a server. The secret is displayed once and stored only as a hash.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {keys.map((key) => (
            <li key={key.id} className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[0.8125rem] text-primary">{key.name}</p>
                  {key.revokedAt && <Badge tone="danger">revoked</Badge>}
                </div>
                <p className="mt-0.5 font-mono text-[0.5625rem] text-tertiary">
                  {key.prefix}••••… · created {formatDate(key.createdAt)}
                  {key.lastUsedAt ? ` · used ${relativeTime(key.lastUsedAt)}` : " · never used"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {key.scopes.map((s) => (
                    <span key={s} className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.5rem] text-tertiary">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {!key.revokedAt && (
                <Button size="sm" variant="ghost" loading={pending} onClick={() => revoke(key)}>
                  <Trash2 className="size-3" /> Revoke
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create an API key"
        description="Scopes are enforced per request. Choose the smallest set that works."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="api-key-form" loading={pending} disabled={scopes.length === 0}>
              Create key
            </Button>
          </>
        }
      >
        <form id="api-key-form" onSubmit={create} className="space-y-4">
          <Field label="Key name" htmlFor="key-name" required>
            <Input id="key-name" name="name" placeholder="CI / internal tooling" required maxLength={80} />
          </Field>
          <Field label="Expiry" htmlFor="key-expires" hint="Optional">
            <Input id="key-expires" name="expires" type="number" min={1} max={365} placeholder="Days until expiry" />
          </Field>
          <div>
            <p className="text-[0.8125rem] font-medium text-primary">Scopes</p>
            <div className="mt-2 space-y-1.5">
              {SCOPES.map((scope) => (
                <label
                  key={scope}
                  className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border p-2.5 transition-colors hover:border-border-strong"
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
                    <span className="block text-[0.6875rem] leading-relaxed text-tertiary">
                      {SCOPE_DESCRIPTIONS[scope]}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={created !== null}
        onClose={() => setCreated(null)}
        title="Copy your API key now"
        description="This secret is shown once. Only its hash is stored — you cannot retrieve it later."
        footer={
          <Button onClick={() => setCreated(null)}>I have stored the key</Button>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-md border border-warning/25 bg-warning/[0.06] p-3">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" />
            <p className="text-[0.75rem] leading-relaxed text-secondary">
              Store it in a secret manager. Never commit it or include it in a client bundle.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-border bg-bg/60 p-2.5">
            <code className="min-w-0 flex-1 break-all font-mono text-[0.6875rem] text-accent-soft">
              {created?.secret}
            </code>
            {created && <CopyButton value={created.secret} label="Copy key" />}
          </div>
          <p className="font-mono text-[0.5625rem] text-tertiary">KEY: {created?.name}</p>
        </div>
      </Modal>
    </div>
  );
}
