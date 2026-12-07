import { NextResponse } from "next/server";
import { dbHealth } from "@/lib/db";
import { providerStatus } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await dbHealth();
  const ai = providerStatus();
  const healthy = db.connected || !db.configured;

  return NextResponse.json(
    {
      status: healthy ? (db.configured ? "ok" : "degraded") : "error",
      service: "contextos",
      time: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: {
        configured: db.configured,
        connected: db.connected,
        state: db.state,
        latencyMs: db.latencyMs,
        ...(db.error ? { error: "connection failed" } : {}),
      },
      ai: { provider: ai.name, configured: ai.configured, local: ai.local },
      checks: {
        database: db.connected ? "pass" : db.configured ? "fail" : "unconfigured",
        aiProvider: ai.configured ? "pass" : "unconfigured",
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: { "cache-control": "no-store" },
    },
  );
}
