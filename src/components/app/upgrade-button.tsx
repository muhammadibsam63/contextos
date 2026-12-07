"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import type { Plan } from "@/lib/domain";
import { cn } from "@/lib/utils";

export function UpgradeButton({
  plan,
  disabled,
  current,
}: {
  plan: Plan;
  disabled: boolean;
  current: boolean;
}) {
  const { toast } = useToast();
  const [pending, setPending] = React.useState(false);

  const start = async () => {
    setPending(true);
    try {
      const data = await apiFetch<{ url: string }>("/api/v1/billing/checkout", {
        method: "POST",
        json: { plan },
      });
      window.location.assign(data.url);
    } catch (err) {
      toast({
        title: "Checkout unavailable",
        description: errorMessage(err),
        tone: "error",
      });
      setPending(false);
    }
  };

  return (
    <Button
      size="sm"
      variant={current ? "secondary" : "primary"}
      disabled={disabled || current}
      loading={pending}
      onClick={start}
      className={cn("w-full", current && "opacity-60")}
    >
      {current ? "Current plan" : disabled ? "Billing not configured" : `Choose ${plan}`}
    </Button>
  );
}
