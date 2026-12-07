import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { PLAN_LIMITS, PLANS } from "@/lib/domain";
import { providerStatus } from "@/lib/ai/provider";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  const ai = providerStatus();

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Platform configuration"
        description="Configuration is environment-driven. This page documents what is active; changes are applied through deployment variables, not the UI."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel p-4">
          <h2 className="text-[0.8125rem] font-medium text-primary">Active configuration</h2>
          <dl className="mt-3 space-y-2">
            {[
              ["AI provider", `${ai.name}${ai.local ? " (local, labelled)" : ""}`],
              ["Storage driver", process.env.STORAGE_DRIVER ?? "local"],
              ["Billing provider", process.env.BILLING_PROVIDER ?? "none"],
              ["Vector search", process.env.ATLAS_VECTOR_INDEX ? "Atlas index" : "in-app cosine"],
              ["Upload directory", process.env.UPLOAD_DIR ?? ".data/uploads"],
              ["Rate limiting", process.env.RATE_LIMIT_DISABLED === "true" ? "disabled" : "process-local buckets"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">{k}</dt>
                <dd className="text-right font-mono text-[0.6875rem] text-secondary">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel p-4">
          <h2 className="text-[0.8125rem] font-medium text-primary">Plan limits</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border">
                  {["Plan", "Contexts", "AI tokens", "Seats"].map((h) => (
                    <th key={h} scope="col" className="py-1.5 pr-3 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-tertiary">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PLANS.map((plan) => (
                  <tr key={plan} className="border-b border-border last:border-0">
                    <td className="py-1.5 pr-3"><Badge tone="neutral" mono>{plan}</Badge></td>
                    <td className="py-1.5 pr-3 font-mono text-[0.625rem] text-secondary">{PLAN_LIMITS[plan].contexts.toLocaleString()}</td>
                    <td className="py-1.5 pr-3 font-mono text-[0.625rem] text-secondary">{PLAN_LIMITS[plan].aiTokens.toLocaleString()}</td>
                    <td className="py-1.5 pr-3 font-mono text-[0.625rem] text-secondary">{PLAN_LIMITS[plan].members}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel p-4">
        <h2 className="text-[0.8125rem] font-medium text-primary">Operational notes</h2>
        <ul className="mt-2 space-y-1.5 text-[0.75rem] leading-relaxed text-secondary">
          <li>· Rotating SESSION_SECRET invalidates encrypted integration credentials; reconnect them afterwards.</li>
          <li>· Multi-instance deployments must replace the in-memory rate limiter with Redis (interface unchanged).</li>
          <li>· MongoDB Atlas backups are a deployment responsibility; the application does not create them.</li>
          <li>· Email delivery is not implemented: verification, reset links and invitations rely on operator action.</li>
          <li>· No certification or penetration test has been performed for this deployment.</li>
        </ul>
      </section>
    </div>
  );
}
