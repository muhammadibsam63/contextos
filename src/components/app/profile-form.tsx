"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = React.useState(false);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    try {
      await apiFetch("/api/v1/profile", { method: "PATCH", json: { name: String(data.get("name") ?? "") } });
      toast({ title: "Profile updated", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <Field label="Display name" htmlFor="profile-name" required>
        <Input id="profile-name" name="name" defaultValue={name} maxLength={120} required />
      </Field>
      <Field label="Email" htmlFor="profile-email" hint="Immutable in this build">
        <Input id="profile-email" value={email} readOnly disabled />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" size="sm" loading={pending}>
          Save profile
        </Button>
      </div>
    </form>
  );
}
