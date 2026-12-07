"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Download, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { formatDate, relativeTime } from "@/lib/utils";

interface SessionRow {
  id: string;
  current: boolean;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  expiresAt: string;
}

export function SettingsPanels({
  user,
  sessions,
}: {
  user: { id: string; name: string; email: string; plan: string; role: string };
  sessions: SessionRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = React.useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [confirmation, setConfirmation] = React.useState("");

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending("profile");
    try {
      await apiFetch("/api/v1/profile", { method: "PATCH", json: { name: String(data.get("name") ?? "") } });
      toast({ title: "Profile updated", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending("password");
    try {
      await apiFetch("/api/v1/profile?action=change-password", {
        method: "POST",
        json: {
          currentPassword: String(data.get("currentPassword") ?? ""),
          newPassword: String(data.get("newPassword") ?? ""),
        },
      });
      form.reset();
      toast({
        title: "Password changed",
        description: "All other sessions were signed out.",
        tone: "success",
      });
      router.refresh();
    } catch (err) {
      toast({ title: "Could not change password", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const revokeSessions = async () => {
    setPending("sessions");
    try {
      await apiFetch("/api/v1/profile?action=revoke-sessions", { method: "POST", json: { action: "revoke-sessions" } });
      toast({ title: "Other sessions revoked", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const exportData = async () => {
    setPending("export");
    try {
      const data = await apiFetch<Record<string, unknown>>("/api/v1/profile?action=export", {
        method: "POST",
        json: { action: "export" },
      });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `contextos-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast({ title: "Export ready", description: "Your account data was downloaded as JSON.", tone: "success" });
    } catch (err) {
      toast({ title: "Export failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  const signOutEverywhere = async () => {
    setPending("signout");
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } catch (err) {
      toast({ title: "Failed", description: errorMessage(err), tone: "error" });
    }
  };

  const deleteAccount = async () => {
    setPending("delete");
    try {
      await apiFetch("/api/v1/profile?action=delete-account", {
        method: "POST",
        json: { action: "delete-account", confirmation: "DELETE" },
      });
      toast({ title: "Account deleted", description: "Your records and credentials were removed.", tone: "success" });
      router.push("/");
      router.refresh();
    } catch (err) {
      toast({ title: "Deletion failed", description: errorMessage(err), tone: "error" });
      setPending(null);
    }
  };

  return (
    <div className="space-y-4">
      <section className="panel p-5" aria-labelledby="profile">
        <h2 id="profile" className="text-[0.875rem] font-medium text-primary">Profile</h2>
        <form onSubmit={saveProfile} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Display name" htmlFor="name">
            <Input id="name" name="name" defaultValue={user.name} maxLength={120} />
          </Field>
          <Field label="Email" htmlFor="email" hint="Immutable in this build">
            <Input id="email" value={user.email} readOnly disabled />
          </Field>
          <div className="sm:col-span-2 flex items-center gap-3">
            <Button type="submit" size="sm" loading={pending === "profile"}>Save profile</Button>
            <Badge tone="neutral" mono>{user.role}</Badge>
            <Badge tone="accent" mono>{user.plan}</Badge>
          </div>
        </form>
      </section>

      <section className="panel p-5" aria-labelledby="password">
        <h2 id="password" className="text-[0.875rem] font-medium text-primary">Password</h2>
        <p className="mt-1 text-[0.75rem] text-secondary">
          Changing your password revokes every other session. Minimum 8 characters.
        </p>
        <form onSubmit={changePassword} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Current password" htmlFor="currentPassword" required>
            <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
          </Field>
          <Field label="New password" htmlFor="newPassword" required>
            <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} required />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" size="sm" variant="secondary" loading={pending === "password"}>
              Change password
            </Button>
          </div>
        </form>
      </section>

      <section className="panel overflow-hidden" aria-labelledby="sessions">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 id="sessions" className="flex items-center gap-2 text-[0.875rem] font-medium text-primary">
            <ShieldCheck className="size-3.5 text-accent" /> Sessions
          </h2>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" loading={pending === "sessions"} onClick={revokeSessions}>
              Revoke others
            </Button>
            <Button size="sm" variant="ghost" loading={pending === "signout"} onClick={signOutEverywhere}>
              <LogOut className="size-3" /> Sign out
            </Button>
          </div>
        </div>
        <ul className="divide-y divide-border">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.75rem] text-primary">
                  {s.userAgent ? s.userAgent.split(")")[0]?.slice(0, 60) : "Unknown client"}
                </p>
                <p className="font-mono text-[0.5625rem] text-tertiary">
                  {s.ip ?? "local"} · created {relativeTime(s.createdAt)} · expires {formatDate(s.expiresAt)}
                </p>
              </div>
              {s.current && <Badge tone="accent">current</Badge>}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel p-5" aria-labelledby="data">
        <h2 id="data" className="text-[0.875rem] font-medium text-primary">Your data</h2>
        <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
          Export includes your profile, context records (without embeddings), relationships, document metadata,
          applications and recent activity.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" loading={pending === "export"} onClick={exportData}>
            <Download className="size-3.5" /> Export JSON
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="size-3.5" /> Delete account
          </Button>
        </div>
      </section>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your account permanently?"
        description="Records, versions, relationships, documents, keys, tokens, consents and sessions are removed. This cannot be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              disabled={confirmation !== "DELETE"}
              loading={pending === "delete"}
              onClick={deleteAccount}
            >
              Delete my account
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-md border border-danger/25 bg-danger/[0.06] p-3">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-danger" />
            <p className="text-[0.75rem] leading-relaxed text-secondary">
              Download an export first if you need a copy. Audit entries are retained without personal content,
              referenced by a one-way hash.
            </p>
          </div>
          <Field label="Type DELETE to confirm" htmlFor="delete-confirm" required>
            <Input
              id="delete-confirm"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="DELETE"
              className="font-mono"
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
