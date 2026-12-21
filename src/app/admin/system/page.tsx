import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { dbHealth } from "@/lib/db";
import { providerStatus } from "@/lib/ai/provider";
import { connectDB } from "@/lib/db";
import { Context } from "@/lib/models/context";
import { ActivityLog } from "@/lib/models/activity";
import mongoose from "mongoose";

export const metadata: Metadata = { title: "System" };
export const dynamic = "force-dynamic";

export default async function AdminSystemPage() {
  const db = await dbHealth();
  const ai = providerStatus();
  let indexes: { collection: string; count: number }[] = [];
  let validation: string = "unavailable";

  if (db.connected) {
    await connectDB();
    const collections = await mongoose.connection.db?.listCollections().toArray();
    indexes = await Promise.all(
      (collections ?? []).map(async (c) => ({
        collection: c.name,
        count: (await mongoose.connection.db?.collection(c.name).indexes())?.length ?? 0,
      })),
    );
    try {
      await Context.findOne({}).limit(1).lean();
      await ActivityLog.findOne({}).limit(1).lean();
      validation = "schema queries executed";
    } catch {
      validation = "query validation failed";
    }
  }

  const env = [
    ["MONGODB_URI", Boolean(process.env.MONGODB_URI)],
    ["SESSION_SECRET", Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16)],
    ["AI_PROVIDER", process.env.AI_PROVIDER ?? "basic"],
    ["OPENROUTER_API_KEY", Boolean(process.env.OPENROUTER_API_KEY)],
    ["OPENAI_API_KEY", Boolean(process.env.OPENAI_API_KEY)],
    ["STORAGE_DRIVER", process.env.STORAGE_DRIVER ?? "local"],
    ["BILLING_PROVIDER", process.env.BILLING_PROVIDER ?? "none"],
    ["SESSION_SECRET strength", process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32 ? ">=32 chars" : "short"],
  ] as const;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="System"
        description="Runtime diagnostics. Secret values are never displayed — only whether they are configured."
        actions={<Badge tone={db.connected ? "accent" : "danger"}>{db.connected ? "healthy" : "attention"}</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel p-4">
          <h2 className="text-[0.8125rem] font-medium text-primary">Database</h2>
          <dl className="mt-3 space-y-2">
            {[
              ["configured", db.configured ? "yes" : "no"],
              ["connected", db.connected ? "yes" : "no"],
              ["state", db.state],
              ["latency", db.latencyMs != null ? `${db.latencyMs} ms` : "—"],
              ["schema validation", validation],
              ["error", db.error ? "connection failed" : "none"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">{k}</dt>
                <dd className="font-mono text-[0.6875rem] text-secondary">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel p-4">
          <h2 className="text-[0.8125rem] font-medium text-primary">AI</h2>
          <dl className="mt-3 space-y-2">
            {[
              ["provider", ai.name],
              ["chat model", ai.model],
              ["embedding model", ai.embeddingModel],
              ["configured", ai.configured ? "yes" : "no"],
              ["mode", ai.local ? "local (non-production)" : "remote"],
              ["vector index", process.env.ATLAS_VECTOR_INDEX ? "configured" : "in-app cosine fallback"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">{k}</dt>
                <dd className="font-mono text-[0.6875rem] text-secondary">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel p-4">
          <h2 className="text-[0.8125rem] font-medium text-primary">Environment</h2>
          <dl className="mt-3 space-y-2">
            {env.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-3">
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-tertiary">{key}</dt>
                <dd className={`font-mono text-[0.6875rem] ${value === false ? "text-danger" : "text-secondary"}`}>
                  {typeof value === "boolean" ? (value ? "set" : "missing") : String(value)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[0.6875rem] leading-relaxed text-tertiary">
            Values are intentionally not rendered. Rotate <code className="text-accent-soft">SESSION_SECRET</code> by
            updating the environment; existing integrations must be reconnected because credentials are encrypted with
            a key derived from it.
          </p>
        </section>

        <section className="panel p-4">
          <h2 className="text-[0.8125rem] font-medium text-primary">Indexes</h2>
          {indexes.length === 0 ? (
            <p className="mt-3 text-[0.75rem] text-tertiary">No collections present yet.</p>
          ) : (
            <ul className="mt-3 max-h-60 space-y-1 overflow-y-auto">
              {indexes.map((row) => (
                <li key={row.collection} className="flex justify-between gap-3">
                  <code className="font-mono text-[0.625rem] text-secondary">{row.collection}</code>
                  <span className="font-mono text-[0.5625rem] text-tertiary">{row.count} indexes</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[0.6875rem] leading-relaxed text-tertiary">
            Run <code className="text-accent-soft">npm run db:indexes</code> to build declared indexes explicitly.
          </p>
        </section>
      </div>
    </div>
  );
}
