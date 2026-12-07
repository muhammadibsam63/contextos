"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Trash2, Upload, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { formatBytes, relativeTime } from "@/lib/utils";

export interface DocumentRow {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  status: "uploaded" | "processed" | "failed";
  error: string | null;
  contextId: string | null;
  createdAt: string;
  characters: number;
}

export function DocumentManager({ initial }: { initial: DocumentRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [docs, setDocs] = React.useState(initial);
  const [uploading, setUploading] = React.useState(false);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const result = await apiFetch<{ id: string; status: string; error: string | null; characters: number }>(
        "/api/v1/documents",
        { method: "POST", body: form },
      );
      if (result.status === "failed") {
        toast({ title: "Uploaded, extraction failed", description: result.error ?? undefined, tone: "error" });
      } else {
        toast({
          title: "Document processed",
          description: `${result.characters.toLocaleString()} characters extracted.`,
          tone: "success",
        });
      }
      router.refresh();
      const data = await apiFetch<{ documents: DocumentRow[] }>("/api/v1/documents");
      setDocs(data.documents);
    } catch (err) {
      toast({ title: "Upload failed", description: errorMessage(err), tone: "error" });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const convert = async (doc: DocumentRow) => {
    setBusy(doc.id);
    try {
      const ctx = await apiFetch<{ id: string }>(`/api/v1/documents/${doc.id}`, { method: "POST" });
      toast({ title: "Context created", description: "The document text is now a searchable record.", tone: "success" });
      router.push(`/app/contexts/${ctx.id}`);
    } catch (err) {
      toast({ title: "Conversion failed", description: errorMessage(err), tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  const remove = async (doc: DocumentRow) => {
    setBusy(doc.id);
    try {
      await apiFetch(`/api/v1/documents/${doc.id}`, { method: "DELETE" });
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      toast({ title: "Document deleted", tone: "success" });
    } catch (err) {
      toast({ title: "Delete failed", description: errorMessage(err), tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void upload(file);
        }}
        className={`relative flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition-colors ${
          dragging ? "border-accent bg-accent/[0.05]" : "border-border bg-surface"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept=".txt,.md,.markdown,.csv,.json,.pdf,.docx,text/plain,text/markdown,text/csv,application/json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <div className="grid size-10 place-items-center rounded-lg border border-border bg-surface-elevated">
          {uploading ? <Loader2 className="size-4 animate-spin text-accent" /> : <Upload className="size-4 text-accent" />}
        </div>
        <p className="mt-3 text-[0.875rem] text-primary">
          {uploading ? "Processing document…" : "Drop a file or choose one"}
        </p>
        <p className="mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
          TXT, Markdown, CSV and JSON are extracted automatically. PDF and DOCX are stored but require an extraction
          worker, and the failure is reported rather than hidden.
        </p>
        <Button
          size="sm"
          variant="secondary"
          className="mt-4"
          loading={uploading}
          onClick={() => inputRef.current?.click()}
        >
          Select file (max 10 MB)
        </Button>
      </div>

      {docs.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface p-6 text-center text-[0.8125rem] text-tertiary">
          No documents yet. Uploaded files become searchable context once converted.
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {docs.map((doc) => (
            <li key={doc.id} className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center">
              <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-surface-elevated">
                <FileText className="size-3.5 text-accent" strokeWidth={1.6} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.8125rem] text-primary">{doc.filename}</p>
                <p className="mt-0.5 font-mono text-[0.5625rem] text-tertiary">
                  {formatBytes(doc.size)} · {doc.mimeType} · {relativeTime(doc.createdAt)}
                  {doc.characters > 0 ? ` · ${doc.characters.toLocaleString()} chars` : ""}
                </p>
                {doc.error && <p className="mt-1 text-[0.6875rem] leading-relaxed text-warning">{doc.error}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge
                  tone={doc.status === "processed" ? "accent" : doc.status === "failed" ? "warning" : "neutral"}
                >
                  {doc.status}
                </Badge>
                {doc.contextId ? (
                  <Button size="sm" variant="ghost" onClick={() => router.push(`/app/contexts/${doc.contextId}`)}>
                    Open context <ArrowRight className="size-3" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={doc.status !== "processed"}
                    loading={busy === doc.id}
                    onClick={() => convert(doc)}
                  >
                    Create context
                  </Button>
                )}
                <button
                  onClick={() => remove(doc)}
                  disabled={busy === doc.id}
                  aria-label={`Delete ${doc.filename}`}
                  className="rounded p-1.5 text-tertiary transition-colors hover:text-danger disabled:opacity-40"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
