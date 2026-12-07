"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { formatDate } from "@/lib/utils";
import { PLANS } from "@/lib/domain";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  createdAt: string;
  lastLoginAt: string | null;
  contexts: number;
}

export function UserTable({ initial }: { initial: AdminUserRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = React.useState(initial);
  const [pending, setPending] = React.useState<string | null>(null);

  const patch = async (id: string, body: Record<string, string>) => {
    setPending(id);
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: "PATCH", json: body });
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...body } : r)));
      toast({ title: "User updated", description: "The change was audited.", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Update failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-white/[0.02]">
            {["User", "Role", "Plan", "Contexts", "Joined", "Last sign-in"].map((h) => (
              <th key={h} scope="col" className="px-4 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-border last:border-0">
              <td className="px-4 py-2.5">
                <p className="text-[0.75rem] text-primary">{row.name}</p>
                <p className="font-mono text-[0.5625rem] text-tertiary">{row.email}</p>
              </td>
              <td className="px-4 py-2.5">
                <Select
                  aria-label={`Role for ${row.name}`}
                  value={row.role}
                  disabled={pending === row.id}
                  onChange={(e) => patch(row.id, { role: e.target.value })}
                  className="h-7 w-[92px] text-[0.6875rem]"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </Select>
              </td>
              <td className="px-4 py-2.5">
                <Select
                  aria-label={`Plan for ${row.name}`}
                  value={row.plan}
                  disabled={pending === row.id}
                  onChange={(e) => patch(row.id, { plan: e.target.value })}
                  className="h-7 w-[110px] text-[0.6875rem]"
                >
                  {PLANS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </td>
              <td className="px-4 py-2.5">
                <Badge tone="neutral" mono>{row.contexts}</Badge>
              </td>
              <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">{formatDate(row.createdAt)}</td>
              <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">
                {row.lastLoginAt ? formatDate(row.lastLoginAt) : "never"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
