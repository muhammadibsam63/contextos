import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { ContextForm } from "@/components/app/context-form";
import { getCurrentUser } from "@/lib/auth/session";
import { listMemberships } from "@/lib/services/organization";

export const metadata: Metadata = { title: "New context" };

export default async function NewContextPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const memberships = await listMemberships(user.id).catch(() => []);
  const organizations = memberships.map((m) => ({ id: m.organization.id, name: m.organization.name }));

  return (
    <div className="space-y-5">
      <Link href="/app/contexts" className="inline-flex items-center gap-1.5 text-[0.75rem] text-secondary transition-colors hover:text-primary">
        <ArrowLeft className="size-3.5" /> Back to contexts
      </Link>
      <PageHeader
        eyebrow="Context core"
        title="Create a context record"
        description="Records are versioned on save. Content is embedded for retrieval and never shared until you grant access."
      />
      <ContextForm organizations={organizations} mode="create" />
    </div>
  );
}
