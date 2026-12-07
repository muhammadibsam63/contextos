import type { Metadata } from "next";
import { Database, FileStack } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { DocumentManager } from "@/components/app/document-manager";
import { StatCard } from "@/components/app/stat-card";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { listDocuments, storageUsage } from "@/lib/services/document";

export const metadata: Metadata = { title: "Knowledge" };
export const dynamic = "force-dynamic";

export default async function KnowledgePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const actor = actorFromSession(user);
  const [documents, usage] = await Promise.all([listDocuments(actor), storageUsage(actor)]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Document intelligence"
        title="Knowledge"
        description="Upload sources, extract their text and turn them into versioned context records that retrieval can cite."
        actions={<Badge tone="neutral">10 MB per file</Badge>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Documents" value={usage.documents} hint="Stored files with checksums" icon={FileStack} />
        <StatCard
          label="Storage used"
          value={usage.bytes}
          format="bytes"
          hint="Files you own in this workspace"
          icon={Database}
        />
        <StatCard
          label="Processed"
          value={documents.filter((d) => d.status === "processed").length}
          hint="Text extracted and ready to convert"
          icon={FileStack}
          tone="accent"
        />
      </div>

      <DocumentManager initial={documents} />

      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Extraction policy</p>
        <ul className="mt-2 space-y-1.5 text-[0.75rem] leading-relaxed text-secondary">
          <li>· Files are validated against a MIME allowlist and a 10 MB ceiling before storage.</li>
          <li>· Filenames are sanitised and storage keys randomised; files are never executed or served inline.</li>
          <li>· Checksums (SHA-256) are recorded so duplicate uploads are identifiable.</li>
          <li>· Failed extraction keeps the file but reports the failure — no empty context is created silently.</li>
        </ul>
      </div>
    </div>
  );
}
