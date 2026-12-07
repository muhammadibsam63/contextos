import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db";
import { Integration } from "@/lib/models/integration";
import { Application } from "@/lib/models/exchange";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Integrations" };
export const dynamic = "force-dynamic";

export default async function AdminIntegrationsPage() {
  await connectDB();
  const [integrations, applications] = await Promise.all([
    Integration.find({}).sort({ createdAt: -1 }).limit(200).lean(),
    Application.find({}).sort({ createdAt: -1 }).limit(200).lean(),
  ]);

  const byProvider = integrations.reduce<Record<string, number>>((acc, i) => {
    acc[i.provider] = (acc[i.provider] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Integration health"
        description="Provider distribution and registered applications. Credentials are never decrypted or displayed here."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {["github", "rest", "webhook"].map((provider) => (
          <div key={provider} className="rounded-lg border border-border bg-surface p-4">
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">{provider}</p>
            <p className="mt-2 text-2xl font-medium text-primary">{byProvider[provider] ?? 0}</p>
            <p className="mt-1 text-[0.6875rem] text-tertiary">configured connections</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-white/[0.02]">
              {["Integration", "Provider", "Status", "Credentials", "Added"].map((h) => (
                <th key={h} scope="col" className="px-4 py-2 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {integrations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[0.75rem] text-tertiary">
                  No integrations configured by any workspace.
                </td>
              </tr>
            ) : (
              integrations.map((row) => (
                <tr key={String(row._id)} className="border-b border-border last:border-0">
                  <td className="px-4 py-2.5 text-[0.75rem] text-primary">{row.name}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-secondary">{row.provider}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone={row.status === "connected" ? "accent" : row.status === "error" ? "danger" : "muted"}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">
                    {row.encryptedCredentials ? "encrypted" : "none"}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[0.625rem] text-tertiary">{formatDate(row.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <section className="panel p-4">
        <h2 className="text-[0.8125rem] font-medium text-primary">Registered applications</h2>
        <ul className="mt-3 divide-y divide-border">
          {applications.length === 0 ? (
            <li className="py-3 text-[0.75rem] text-tertiary">No applications registered.</li>
          ) : (
            applications.map((app) => (
              <li key={String(app._id)} className="flex flex-wrap items-center gap-2 py-2.5">
                <p className="text-[0.75rem] text-primary">{app.name}</p>
                <Badge tone={app.status === "active" ? "accent" : "danger"}>{app.status}</Badge>
                <code className="font-mono text-[0.5625rem] text-tertiary">{app.clientId.slice(0, 24)}…</code>
                <span className="ml-auto font-mono text-[0.5625rem] text-tertiary">{app.scopes.length} scopes</span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
