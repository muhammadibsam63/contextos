import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/marketing/page-shell";
import { PricingTable } from "@/components/marketing/pricing-table";
import { Badge } from "@/components/ui/badge";
import { PLAN_LIMITS, PLANS } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Pricing",
  description: "CONTEXTOS plans: Free, Pro, Team and Enterprise with enforced limits.",
};

const FAQ = [
  {
    q: "What exactly counts as a context record?",
    a: "One row in the contexts collection that is not archived. Versions, relationships and documents do not consume the record quota.",
  },
  {
    q: "What happens when I hit a limit?",
    a: "The write is rejected with QUOTA_EXCEEDED before anything is persisted. Existing records stay readable and exportable.",
  },
  {
    q: "Are AI features available on Free?",
    a: "Free includes the local provider so you can evaluate retrieval and grounded answers. Production-grade generation requires a configured provider and a plan with an AI token allowance.",
  },
  {
    q: "How do upgrades work?",
    a: "Upgrades require a configured billing provider. Without one, the workspace runs on its current plan limits and the billing screen states exactly what is missing rather than simulating a payment.",
  },
  {
    q: "Can I export or delete my data?",
    a: "Yes. Export produces a structured JSON document of your records, versions, relationships and activity. Deletion removes your records, documents, keys, tokens and sessions.",
  },
];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title={<>Limits you can read in the code.</>}
        description="Every number below is enforced by the platform. There are no hidden “contact us for real limits” tiers — Enterprise exists for custom policy, not for unlocking basic functionality."
      >
        <Badge tone="accent">No card for Free</Badge>
        <Badge tone="neutral">Cancel anytime</Badge>
      </PageHero>

      <section className="section-y">
        <div className="container-page">
          <PricingTable />
          <p className="mt-6 max-w-2xl font-mono text-[0.625rem] leading-relaxed text-tertiary">
            PRICES SHOWN ARE PLAN DEFINITIONS IN THIS DEPLOYMENT. THEY BECOME BILLABLE ONLY WHEN A BILLING PROVIDER IS
            CONFIGURED AND A SUBSCRIPTION IS ACTIVATED.
          </p>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading eyebrow="Comparison" title="Plan matrix." description="Quotas are defined in a single source of truth and enforced server-side." />
          <div className="mt-8 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-white/[0.02]">
                  <th scope="col" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Limit</th>
                  {PLANS.map((plan) => (
                    <th key={plan} scope="col" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">
                      {PLAN_LIMITS[plan].label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Context records", (p: (typeof PLANS)[number]) => PLAN_LIMITS[p].contexts.toLocaleString()],
                  ["Storage", (p: (typeof PLANS)[number]) => `${PLAN_LIMITS[p].storageMb.toLocaleString()} MB`],
                  ["AI tokens / month", (p: (typeof PLANS)[number]) => PLAN_LIMITS[p].aiTokens.toLocaleString()],
                  ["Seats", (p: (typeof PLANS)[number]) => String(PLAN_LIMITS[p].members)],
                  ["Integrations", (p: (typeof PLANS)[number]) => String(PLAN_LIMITS[p].integrations)],
                ].map(([label, fn]) => (
                  <tr key={String(label)} className="border-b border-border last:border-0">
                    <th scope="row" className="px-4 py-3 text-[0.8125rem] font-normal text-secondary">{label as string}</th>
                    {PLANS.map((plan) => (
                      <td key={plan} className="px-4 py-3 font-mono text-[0.75rem] text-primary">
                        {(fn as (p: (typeof PLANS)[number]) => string)(plan)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <SectionHeading eyebrow="FAQ" title="Questions worth answering precisely." />
          <div className="divide-y divide-border border-y border-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.875rem] text-primary">
                  {item.q}
                  <span aria-hidden className="font-mono text-tertiary transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-secondary">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
