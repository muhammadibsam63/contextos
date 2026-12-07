"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Brain, GitBranch, Pencil, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ContextForm } from "@/components/app/context-form";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { relativeTime } from "@/lib/utils";
import type { ContextView } from "@/lib/services/context";

interface Version {
  id: string;
  version: number;
  changeNote: string | null;
  createdAt: string;
}

interface Related {
  id: string;
  title: string;
  type: string;
  confidence: number | null;
  source: string;
}

export function ContextDetailActions({
  context,
  organizations,
  versions,
  related,
}: {
  context: ContextView;
  organizations: { id: string; name: string }[];
  versions: Version[];
  related: Related[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [aiOpen, setAiOpen] = React.useState(false);
  const [pending, setPending] = React.useState<string | null>(null);
  const [summary, setSummary] = React.useState<string | null>(null);
  const [summaryMeta, setSummaryMeta] = React.useState<string | null>(null);
  const [suggestions, setSuggestions] = React.useState<Related[] | null>(null);

  const isOwner = context.access === "owner";

  const toggleArchive = async () => {
    setPending("archive");
    try {
      await apiFetch(`/api/v1/contexts/${context.id}`, {
        method: "PATCH",
        json: { status: context.status === "active" ? "archived" : "active" },
      });
      toast({
        title: context.status === "active" ? "Archived" : "Restored",
        description: context.status === "active" ? "The record is hidden from active lists." : "It is active again.",
        tone: "success",
      });
      router.refresh();
    } catch (err) {
      toast({ title: "Action failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const remove = async () => {
    setPending("delete");
    try {
      await apiFetch(`/api/v1/contexts/${context.id}`, { method: "DELETE" });
      toast({ title: "Context deleted", description: "Record, versions and relationships removed.", tone: "success" });
      router.push("/app/contexts");
      router.refresh();
    } catch (err) {
      toast({ title: "Delete failed", description: errorMessage(err), tone: "error" });
      setPending(null);
    }
  };

  const restore = async (version: number) => {
    setPending(`restore-${version}`);
    try {
      await apiFetch(`/api/v1/contexts/${context.id}/versions`, { method: "POST", json: { version } });
      toast({ title: `Restored v${version}`, description: "A new version was written from that snapshot.", tone: "success" });
      setEditOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Restore failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const runSummary = async () => {
    setPending("summary");
    setSummary(null);
    try {
      const data = await apiFetch<{ summary: string; provider: string; model: string; local: boolean }>(
        "/api/v1/intelligence/summarize",
        { method: "POST", json: { contextId: context.id } },
      );
      setSummary(data.summary);
      setSummaryMeta(`${data.provider} · ${data.model}${data.local ? " · local extractive" : ""}`);
    } catch (err) {
      setSummary(`Could not summarise: ${errorMessage(err)}`);
      setSummaryMeta(null);
    } finally {
      setPending(null);
    }
  };

  const runSuggestions = async () => {
    setPending("suggest");
    setSuggestions(null);
    try {
      const data = await apiFetch<{ suggestions: Related[] }>("/api/v1/intelligence/suggest", {
        method: "POST",
        json: { contextId: context.id },
      });
      setSuggestions(data.suggestions);
      if (data.suggestions.length === 0) {
        toast({ title: "No new suggestions", description: "Nothing above the similarity threshold.", tone: "info" });
      }
    } catch (err) {
      toast({ title: "Suggestion failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const decide = async (id: string, decision: "accept" | "reject") => {
    try {
      await apiFetch(`/api/v1/relationships/${id}`, { method: "PATCH", json: { decision } });
      setSuggestions((prev) => (prev ? prev.filter((s) => s.id !== id) : prev));
      toast({ title: decision === "accept" ? "Relationship confirmed" : "Suggestion rejected", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Could not save decision", description: errorMessage(err), tone: "error" });
    }
  };

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setEditOpen(true)}>
        <Pencil className="size-3.5" /> Edit
      </Button>
      <Button size="sm" variant="secondary" onClick={() => { setAiOpen(true); void runSummary(); }}>
        <Sparkles className="size-3.5" /> Summarise
      </Button>
      {isOwner && (
        <Button size="sm" variant="secondary" loading={pending === "archive"} onClick={toggleArchive}>
          {context.status === "active" ? <Archive className="size-3.5" /> : <ArchiveRestore className="size-3.5" />}
          {context.status === "active" ? "Archive" : "Restore"}
        </Button>
      )}
      {isOwner && (
        <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="size-3.5" /> Delete
        </Button>
      )}

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit context"
        description="Saving writes an immutable version. You can restore any version below."
        size="lg"
      >
        <ContextForm
          mode="edit"
          initial={{
            id: context.id,
            title: context.title,
            description: context.description,
            content: context.content,
            type: context.type,
            visibility: context.visibility,
            tags: context.tags,
            organizationId: context.organizationId,
            version: context.version,
          }}
          organizations={organizations}
        />
        <div className="mt-6 border-t border-border pt-4">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Version history</p>
          <ul className="mt-2 divide-y divide-border">
            {versions.slice(0, 6).map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="font-mono text-[0.6875rem] text-primary">
                    v{v.version}
                    {v.version === context.version ? " · current" : ""}
                  </p>
                  <p className="truncate text-[0.6875rem] text-tertiary">{v.changeNote ?? "Edited"} · {relativeTime(v.createdAt)}</p>
                </div>
                {v.version !== context.version && (
                  <Button
                    size="sm"
                    variant="ghost"
                    loading={pending === `restore-${v.version}`}
                    onClick={() => restore(v.version)}
                  >
                    Restore
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this context permanently?"
        description="The record, its version history, relationships referencing it and any application grants will be removed. This cannot be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={pending === "delete"} onClick={remove}>
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="rounded-md border border-border bg-bg/50 p-3 text-[0.8125rem] text-secondary">{context.title}</p>
        <p className="mt-3 text-[0.75rem] leading-relaxed text-tertiary">
          Consider archiving instead if you only want it out of active lists.
        </p>
      </Modal>

      <Modal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        title="Context intelligence"
        description="Generation uses only this record and returns no information from outside it."
        size="lg"
      >
        <div className="space-y-4">
          <div className="rounded-md border border-border bg-bg/40 p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Summary</p>
              {summaryMeta && <span className="font-mono text-[0.5625rem] text-accent">{summaryMeta}</span>}
            </div>
            {pending === "summary" && !summary ? (
              <div className="mt-3 space-y-2">
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-11/12" />
                <div className="skeleton h-3 w-2/3" />
              </div>
            ) : (
              <div className="mt-3 whitespace-pre-wrap text-[0.8125rem] leading-relaxed text-secondary">
                {summary ?? "No summary yet."}
              </div>
            )}
          </div>

          <div className="rounded-md border border-border bg-bg/40 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch className="size-3.5 text-accent" />
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">
                  Suggested relationships
                </p>
              </div>
              <Button size="sm" variant="secondary" loading={pending === "suggest"} onClick={runSuggestions}>
                <Brain className="size-3" /> Suggest
              </Button>
            </div>

            {suggestions === null ? (
              <p className="mt-3 text-[0.75rem] leading-relaxed text-tertiary">
                Suggestions are stored as unconfirmed and only enter the graph when you accept them.
                {related.some((r) => r.source === "ai_suggested") ? " Pending suggestions already exist." : ""}
              </p>
            ) : suggestions.length === 0 ? (
              <p className="mt-3 text-[0.75rem] text-tertiary">No records are similar enough to suggest.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {suggestions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 rounded border border-border px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-[0.75rem] text-primary">{s.title}</p>
                      <p className="font-mono text-[0.5625rem] text-tertiary">
                        RELATED_TO · confidence {s.confidence ?? "—"}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => decide(s.id, "reject")}>
                        Reject
                      </Button>
                      <Button size="sm" onClick={() => decide(s.id, "accept")}>
                        Accept
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[0.5625rem] text-tertiary">
              <Badge tone="warning" mono>
                AI_SUGGESTED
              </Badge>
              NEVER SHOWN AS VERIFIED
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
