import type { Metadata } from "next";
import { AlertTriangle, BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { UpgradeButton } from "@/components/app/upgrade-button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/session";
import { billingStatus } from "@/lib/services/billing";
import { PLANS, PLAN_LIMITS } from "@/lib/domain";
import { aiUsageThisMonth } from "@/lib/services/intelligence";
import { actorFromSession } from "@/lib/auth/server-actor";
import { formatBytes } from "@/lib/utils";

export const metadata: Metadata = { title: "Billing & usage" };
export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [status, ai] = await Promise.all([billingStatus(user.id), aiUsageThisMonth(actorFromSession(user))]);

  const usageRows = [
    {
      label: "Context records",
      used: status.usage.contexts,
      limit: status.limits.contexts,
      format: (n: number) => n.toLocaleString(),
    },
    {
      label: "Storage",
      used: status.usage.storageBytes,
      limit: status.limits.storageMb * 1024 * 1024,
      format: (n: number) => formatBytes(n),
    },
    {
      label: "AI tokens this period",
      used: ai.used,
      limit: ai.limit,
      format: (n: number) => n.toLocaleString(),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Commercial"
        title="Billing & usage"
        description="Limits are enforced server-side. Upgrades require a configured billing provider — no transaction is simulated."
        actions={<Badge tone="accent" mono>{status.plan}</Badge>}
      />

      {!status.billingEnabled && (
        <div className="flex items-start gap-3 rounded-lg border border-warning/25 bg-warning/[0.05] p-4">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <div>
            <p className="text-[0.8125rem] font-medium text-primary">Billing provider not configured</p>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">{status.reason}</p>
            <p className="mt-2 font-mono text-[0.5625rem] leading-relaxed text-tertiary">
              REQUIRED: BILLING_PROVIDER=stripe · STRIPE_SECRET_KEY · STRIPE_WEBHOOK_SECRET · STRIPE_PRICE_PRO ·
              STRIPE_PRICE_TEAM · STRIPE_PRICE_ENTERPRISE
            </p>
          </div>
        </div>
      )}

      <section className="panel p-5" aria-labelledby="usage">
        <div className="flex items-center justify-between">
          <h2 id="usage" className="flex items-center gap-2 text-[0.875rem] font-medium text-primary">
            <BarChart3 className="size-3.5 text-accent" /> Current period
          </h2>
          <span className="font-mono text-[0.5625rem] text-tertiary">
            {status.subscription?.currentPeriodEnd
              ? `RENEWS ${new Date(status.subscription.currentPeriodEnd).toLocaleDateString()}`
              : "NO SUBSCRIPTION RECORD"}
          </span>
        </div>
        <div className="mt-5 space-y-4">
          {usageRows.map((row) => {
            const pct = row.limit > 0 ? Math.min(100, Math.round((row.used / row.limit) * 100)) : 0;
            return (
              <div key={row.label}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[0.75rem] text-secondary">{row.label}</span>
                  <span className="font-mono text-[0.625rem] text-tertiary">
                    {row.format(row.used)} / {row.format(row.limit)}
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${pct > 90 ? "bg-danger" : pct > 70 ? "bg-warning" : "bg-accent"}`}
                    style={{ width: `${Math.max(pct, 1)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="plans">
        <h2 id="plans" className="mb-3 text-[0.875rem] font-medium text-primary">
          Plans
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((plan) => {
            const limits = PLAN_LIMITS[plan];
            const current = plan === status.plan;
            return (
              <div
                key={plan}
                className={`rounded-lg border p-4 ${current ? "border-accent/35 bg-accent/[0.04]" : "border-border bg-surface"}`}
              >
                <div className="flex items-baseline justify-between">
                  <p className="text-[0.875rem] text-primary">{limits.label}</p>
                  {current && <Badge tone="accent">current</Badge>}
                </div>
                <dl className="mt-3 space-y-1 font-mono text-[0.5625rem] text-tertiary">
                  <div className="flex justify-between"><dt>contexts</dt><dd>{limits.contexts.toLocaleString()}</dd></div>
                  <div className="flex justify-between"><dt>storage</dt><dd>{limits.storageMb.toLocaleString()} MB</dd></div>
                  <div className="flex justify-between"><dt>ai tokens</dt><dd>{limits.aiTokens.toLocaleString()}</dd></div>
                  <div className="flex justify-between"><dt>seats</dt><dd>{limits.members}</dd></div>
                </dl>
                <div className="mt-4">
                  <UpgradeButton plan={plan} disabled={!status.billingEnabled} current={current} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <p className="text-[0.6875rem] leading-relaxed text-tertiary">
        Payment webhooks are verified with an HMAC signature over the raw body with a five-minute timestamp window.
        Without <code className="text-accent-soft">STRIPE_WEBHOOK_SECRET</code>, webhook requests are rejected rather
        than trusted.
      </p>
    </div>
  );
}
