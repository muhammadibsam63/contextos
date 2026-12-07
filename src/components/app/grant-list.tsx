"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { relativeTime } from "@/lib/utils";

export interface GrantRow {
  id: string;
  subjectType: string;
  subjectLabel: string;
  resourceTitle: string;
  resourceId: string;
  resourceType: string;
  actions: string[];
  expiresAt: string | null;
  createdAt: string;
}

export function GrantList({ initial }: { initial: GrantRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [grants, setGrants] = React.useState(initial);
  const [pending, setPending] = React.useState<string | null>(null);

  const revoke = async (grant: GrantRow) => {
    setPending(grant.id);
    try {
      await apiFetch(`/api/v1/permissions/${grant.id}`, { method: "DELETE" });
      setGrants((prev) => prev.filter((g) => g.id !== grant.id));
      toast({ title: "Grant revoked", description: "Access is denied on the next request.", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Revocation failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  if (grants.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center">
        <ShieldCheck className="mx-auto size-5 text-tertiary" />
        <p className="mt-3 text-[0.875rem] text-primary">No active grants</p>
        <p className="mx-auto mt-1 max-w-md text-[0.75rem] leading-relaxed text-secondary">
          Nothing outside your own account can read your context. Grants appear here when you approve an application
          request or share a record directly.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
      {grants.map((grant) => (
        <li key={grant.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-[0.8125rem] text-primary">{grant.resourceTitle}</p>
              <Badge tone="neutral">{grant.resourceType}</Badge>
              <Badge tone="accent" mono>
                {grant.subjectType}
              </Badge>
            </div>
            <p className="mt-0.5 font-mono text-[0.5625rem] text-tertiary">
              {grant.subjectLabel} · {grant.actions.join(", ")} · granted {relativeTime(grant.createdAt)}
              {grant.expiresAt ? ` · expires ${relativeTime(grant.expiresAt)}` : " · no expiry"}
            </p>
          </div>
          <Button size="sm" variant="ghost" loading={pending === grant.id} onClick={() => revoke(grant)}>
            <Undo2 className="size-3" /> Revoke
          </Button>
        </li>
      ))}
    </ul>
  );
}
