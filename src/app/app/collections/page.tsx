import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CollectionManager, type CollectionRow } from "@/components/app/collection-manager";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { listCollections } from "@/lib/services/collection";
import { listContexts } from "@/lib/services/context";

export const metadata: Metadata = { title: "Collections" };
export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const actor = actorFromSession(user);

  const [collections, contextList] = await Promise.all([
    listCollections(actor),
    listContexts(actor, { pageSize: 50, status: "all" }),
  ]);

  const rows: CollectionRow[] = collections.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    contextIds: c.contextIds,
    updatedAt: c.updatedAt,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Organization"
        title="Collections"
        description="Named groups of records for projects, clients or research. Membership is checked against your visible records on every write."
      />
      <CollectionManager
        initial={rows}
        contexts={contextList.items.map((c) => ({ id: c.id, title: c.title, type: c.type }))}
      />
    </div>
  );
}
