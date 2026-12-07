import { Check, Minus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PLAN_LIMITS, type Plan } from "@/lib/domain";
import { cn } from "@/lib/utils";

const ORDER: Plan[] = ["free", "pro", "team", "enterprise"];

const COPY: Record<Plan, { tagline: string; features: (string | false)[] }> = {
  free: {
    tagline: "For individuals putting their first context records in order.",
    features: [
      "Full context CRUD with versioning",
      "Keyword search and graph exploration",
      "1 API key, community support",
      "Local AI provider for evaluation",
    ],
  },
  pro: {
    tagline: "For power users who need semantic retrieval and AI answers.",
    features: [
      "Everything in Free",
      "Hybrid semantic + keyword retrieval",
      "AI summarisation, classification and Q&A",
      "Webhooks and 10 integrations",
    ],
  },
  team: {
    tagline: "For teams that share a governed context workspace.",
    features: [
      "Everything in Pro",
      "Organization workspace with roles",
      "Shared context and tenant isolation",
      "Consent management and audit history",
    ],
  },
  enterprise: {
    tagline: "For organizations with custom controls and quotas.",
    features: [
      "Everything in Team",
      "Custom retention and quota policy",
      "Custom integration adapters",
      "Priority support and review",
    ],
  },
};

const PRICE: Record<Plan, { amount: string; period: string; note: string }> = {
  free: { amount: "$0", period: "forever", note: "No card required" },
  pro: { amount: "$24", period: "/ month", note: "Billed monthly" },
  team: { amount: "$79", period: "/ month", note: "Billed monthly" },
  enterprise: { amount: "Custom", period: "", note: "Annual agreement" },
};

export function PricingTable({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-4", compact ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 xl:grid-cols-4")}>
      {ORDER.map((plan) => {
        const limits = PLAN_LIMITS[plan];
        const highlight = plan === "pro";
        return (
          <div
            key={plan}
            className={cn(
              "relative flex flex-col rounded-lg border p-5 transition-colors",
              highlight ? "border-accent/35 bg-surface-elevated" : "border-border bg-surface hover:border-border-strong",
            )}
          >
            {highlight && (
              <span className="absolute -top-2.5 left-5 rounded-full border border-accent/40 bg-accent px-2 py-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-accent-ink">
                Recommended
              </span>
            )}
            <div className="flex items-baseline justify-between">
              <h3 className="text-[0.9375rem] font-medium text-primary">{limits.label}</h3>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">/{plan}</span>
            </div>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight text-primary">{PRICE[plan].amount}</span>
              <span className="text-[0.75rem] text-tertiary">{PRICE[plan].period}</span>
            </div>
            <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">{PRICE[plan].note}</p>
            <p className="mt-4 text-[0.8125rem] leading-relaxed text-secondary">{COPY[plan].tagline}</p>

            <dl className="mt-5 space-y-1.5 border-y border-border py-4 font-mono text-[0.625rem] text-tertiary">
              <div className="flex justify-between gap-3">
                <dt>Context records</dt>
                <dd className="text-secondary">{limits.contexts.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Storage</dt>
                <dd className="text-secondary">{limits.storageMb.toLocaleString()} MB</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>AI tokens / month</dt>
                <dd className="text-secondary">{limits.aiTokens.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Seats</dt>
                <dd className="text-secondary">{limits.members}</dd>
              </div>
            </dl>

            <ul className="mt-5 flex-1 space-y-2.5">
              {COPY[plan].features.map((feature) => (
                <li key={String(feature)} className="flex gap-2 text-[0.8125rem] leading-snug text-secondary">
                  {feature ? (
                    <Check className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  ) : (
                    <Minus className="mt-0.5 size-3.5 shrink-0 text-tertiary" />
                  )}
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <ButtonLink
              href={plan === "enterprise" ? "/contact" : "/register"}
              variant={highlight ? "primary" : "secondary"}
              className="mt-6 w-full"
            >
              {plan === "free" ? "Start free" : plan === "enterprise" ? "Talk to us" : `Choose ${limits.label}`}
            </ButtonLink>
          </div>
        );
      })}
    </div>
  );
}
