"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { formatDate } from "@/lib/utils";

export interface OrganizationView {
  id: string;
  name: string;
  slug: string;
  role: string;
  plan: string;
  memberCount: number;
  createdAt: string;
  members: { id: string; name: string; email: string; role: string; status: string }[];
}

export function OrganizationManager({ initial }: { initial: OrganizationView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = React.useState(false);
  const [inviteOrg, setInviteOrg] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<string | null>(null);

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending("create");
    try {
      await apiFetch("/api/v1/organizations", { method: "POST", json: { name: String(data.get("name") ?? "") } });
      toast({ title: "Organization created", description: "You are the owner.", tone: "success" });
      setCreateOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: "Could not create organization", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const invite = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending("invite");
    try {
      await apiFetch(`/api/v1/organizations/${inviteOrg}/members`, {
        method: "POST",
        json: { email: String(data.get("email") ?? ""), role: String(data.get("role") ?? "member") },
      });
      toast({ title: "Member added", description: "They now have access to organization-visible context.", tone: "success" });
      setInviteOrg(null);
      router.refresh();
    } catch (err) {
      toast({ title: "Invite failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const remove = async (orgId: string, membershipId: string) => {
    setPending(membershipId);
    try {
      await apiFetch(`/api/v1/organizations/${orgId}/members?membershipId=${membershipId}`, { method: "DELETE" });
      toast({ title: "Member removed", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Removal failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-tertiary">
          {initial.length} organization{initial.length === 1 ? "" : "s"}
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="size-3.5" /> New organization
        </Button>
      </div>

      {initial.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <Building2 className="mx-auto size-5 text-tertiary" />
          <p className="mt-3 text-[0.875rem] text-primary">No organization yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
            Organizations let a group share context with roles. Personal records stay private regardless of membership.
          </p>
          <Button size="sm" variant="secondary" className="mt-4" onClick={() => setCreateOpen(true)}>
            Create organization
          </Button>
        </div>
      ) : (
        initial.map((org) => (
          <section key={org.id} className="overflow-hidden rounded-lg border border-border bg-surface">
            <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
              <div className="grid size-9 place-items-center rounded-md border border-border bg-surface-elevated">
                <Building2 className="size-4 text-accent" strokeWidth={1.6} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.875rem] text-primary">{org.name}</p>
                <p className="font-mono text-[0.5625rem] text-tertiary">
                  {org.slug} · created {formatDate(org.createdAt)}
                </p>
              </div>
              <Badge tone="neutral" mono>{org.role}</Badge>
              <Badge tone="accent" mono>{org.plan}</Badge>
              <Badge tone="muted">{org.memberCount} members</Badge>
              {(org.role === "owner" || org.role === "admin") && (
                <Button size="sm" variant="secondary" onClick={() => setInviteOrg(org.id)}>
                  <UserPlus className="size-3" /> Add member
                </Button>
              )}
            </div>
            <ul className="divide-y divide-border">
              {org.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.75rem] text-primary">{m.name}</p>
                    <p className="truncate font-mono text-[0.5625rem] text-tertiary">{m.email}</p>
                  </div>
                  <Badge tone={m.role === "owner" ? "accent" : "neutral"} mono>
                    {m.role}
                  </Badge>
                  {m.role !== "owner" && (org.role === "owner" || org.role === "admin") && (
                    <button
                      onClick={() => remove(org.id, m.id)}
                      disabled={pending === m.id}
                      aria-label={`Remove ${m.name}`}
                      className="rounded p-1.5 text-tertiary transition-colors hover:text-danger disabled:opacity-40"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create an organization"
        description="You become the owner. Organization plan defaults to Team."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" form="org-form" loading={pending === "create"}>Create</Button>
          </>
        }
      >
        <form id="org-form" onSubmit={create}>
          <Field label="Organization name" htmlFor="org-name" required>
            <Input id="org-name" name="name" required maxLength={120} placeholder="Northwind Research" />
          </Field>
        </form>
      </Modal>

      <Modal
        open={inviteOrg !== null}
        onClose={() => setInviteOrg(null)}
        title="Add a member"
        description="The person must already have a CONTEXTOS account. There is no email delivery in this deployment."
        footer={
          <>
            <Button variant="ghost" onClick={() => setInviteOrg(null)}>Cancel</Button>
            <Button type="submit" form="invite-form" loading={pending === "invite"}>Add member</Button>
          </>
        }
      >
        <form id="invite-form" onSubmit={invite} className="space-y-3">
          <Field label="Email" htmlFor="invite-email" required>
            <Input id="invite-email" name="email" type="email" required placeholder="colleague@company.com" />
          </Field>
          <Field label="Role" htmlFor="invite-role">
            <Select id="invite-role" name="role" defaultValue="member">
              <option value="viewer">Viewer — read shared context</option>
              <option value="member">Member — read, create own context</option>
              <option value="admin">Admin — manage shared context and members</option>
            </Select>
          </Field>
        </form>
      </Modal>
    </div>
  );
}
