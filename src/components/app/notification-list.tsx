"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BellOff, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { relativeTime } from "@/lib/utils";

export interface NotificationRow {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
}

export function NotificationList({ initial }: { initial: NotificationRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [items, setItems] = React.useState(initial);
  const [pending, setPending] = React.useState(false);
  const unread = items.filter((n) => !n.read).length;

  const markAll = async () => {
    setPending(true);
    try {
      await apiFetch("/api/v1/notifications", { method: "PATCH" });
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      toast({ title: "All notifications marked read", tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Failed", description: errorMessage(err), tone: "error" });
    } finally {
      setPending(false);
    }
  };

  const markOne = async (notification: NotificationRow) => {
    if (notification.read) return;
    try {
      await apiFetch(`/api/v1/notifications/${notification.id}`, { method: "PATCH", json: { read: true } });
      setItems((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
      router.refresh();
    } catch (err) {
      toast({ title: "Failed", description: errorMessage(err), tone: "error" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-tertiary">
          {unread} unread of {items.length}
        </p>
        <Button size="sm" variant="secondary" loading={pending} disabled={unread === 0} onClick={markAll}>
          <CheckCheck className="size-3.5" /> Mark all read
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <BellOff className="mx-auto size-5 text-tertiary" />
          <p className="mt-3 text-[0.875rem] text-primary">Nothing to read</p>
          <p className="mx-auto mt-1 max-w-sm text-[0.75rem] leading-relaxed text-secondary">
            Security alerts, permission decisions and integration events appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {items.map((notification) => (
            <li key={notification.id} className={notification.read ? "opacity-70" : ""}>
              <div className="flex items-start gap-3 p-4">
                <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${notification.read ? "bg-tertiary" : "bg-accent"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.8125rem] text-primary">{notification.title}</p>
                    <Badge tone="neutral" mono>
                      {notification.type}
                    </Badge>
                  </div>
                  {notification.body && (
                    <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">{notification.body}</p>
                  )}
                  <div className="mt-1.5 flex items-center gap-3 font-mono text-[0.5625rem] text-tertiary">
                    <span>{relativeTime(notification.createdAt)}</span>
                    {notification.href && (
                      <Link href={notification.href} className="text-accent hover:opacity-80" onClick={() => markOne(notification)}>
                        open
                      </Link>
                    )}
                    {!notification.read && (
                      <button type="button" className="hover:text-primary" onClick={() => markOne(notification)}>
                        mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
