"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FolderPlus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Checkbox } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { relativeTime } from "@/lib/utils";

export interface CollectionRow {
  id: string;
  name: string;
  description: string;
  contextIds: string[];
  updatedAt: string;
}

export interface CollectableContext {
  id: string;
  title: string;
  type: string;
}

export function CollectionManager({
  initial,
  contexts,
}: {
  initial: CollectionRow[];
  contexts: CollectableContext[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [collections, setCollections] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>([]);

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    try {
      const created = await apiFetch<CollectionRow>("/api/v1/collections", {
        method: "POST",
        json: {
          name: String(data.get("name") ?? ""),
          description: String(data.get("description") ?? ""),
          contextIds: selected,
        },
      });
      setCollections((prev) => [created, ...prev]);
      setSelected([]);
      form.reset();
      setOpen(false);
      toast({ title: "Collection created", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Could not create collection", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  const remove = async (collection: CollectionRow) => {
    setPending(true);
    try {
      await apiFetch(`/api/v1/collections/${collection.id}`, { method: "DELETE" });
      setCollections((prev) => prev.filter((c) => c.id !== collection.id));
      toast({ title: "Collection deleted", tone: "success" });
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
          {collections.length} collection{collections.length === 1 ? "" : "s"}
        </p>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> New collection
        </Button>
      </div>

      {collections.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <FolderPlus className="mx-auto size-5 text-tertiary" />
          <p className="mt-3 text-[0.875rem] text-primary">No collections yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
            Group records into a collection to keep projects, people or research together. Collections never widen
            access — they only reference records you can already see.
          </p>
          <div className="mt-4">
            <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
              Create the first collection
            </Button>
          </div>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {collections.map((collection) => (
            <li key={collection.id} className="panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[0.875rem] text-primary">{collection.name}</p>
                  <p className="mt-1 line-clamp-2 text-[0.75rem] leading-relaxed text-secondary">
                    {collection.description || "No description"}
                  </p>
                </div>
                <Button size="sm" variant="ghost" loading={pending} onClick={() => remove(collection)}>
                  <Trash2 className="size-3" />
                </Button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge tone="neutral" mono>
                  {collection.contextIds.length} record{collection.contextIds.length === 1 ? "" : "s"}
                </Badge>
                <span className="font-mono text-[0.5625rem] text-tertiary">
                  updated {relativeTime(collection.updatedAt)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New collection"
        description="Collections reference records you can already read."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="collection-form" loading={pending}>
              Create
            </Button>
          </>
        }
      >
        <form id="collection-form" onSubmit={create} className="space-y-4">
          <Field label="Name" htmlFor="collection-name" required>
            <Input id="collection-name" name="name" required maxLength={120} placeholder="Product research" />
          </Field>
          <Field label="Description" htmlFor="collection-description">
            <Input id="collection-description" name="description" maxLength={1000} placeholder="Optional" />
          </Field>
          {contexts.length > 0 && (
            <div>
              <p className="text-[0.8125rem] font-medium text-primary">Records</p>
              <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {contexts.map((ctx) => (
                  <label
                    key={ctx.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md border border-border p-2 transition-colors hover:border-border-strong"
                  >
                    <Checkbox
                      checked={selected.includes(ctx.id)}
                      onChange={(e) =>
                        setSelected((prev) => (e.target.checked ? [...prev, ctx.id] : prev.filter((id) => id !== ctx.id)))
                      }
                    />
                    <span className="min-w-0 flex-1 truncate text-[0.75rem] text-secondary">{ctx.title}</span>
                    <span className="font-mono text-[0.5rem] uppercase text-tertiary">{ctx.type}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
