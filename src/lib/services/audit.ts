import "server-only";
import { connectDB } from "@/lib/db";
import { ActivityLog, type ActivityLogDoc } from "@/lib/models/activity";
import type { ActivityAction } from "@/lib/domain";
import { logger } from "@/lib/logger";
import { headers } from "next/headers";

export interface AuditInput {
  actorType?: ActivityLogDoc["actorType"];
  actorId?: string | null;
  actorLabel?: string | null;
  organizationId?: string | null;
  action: ActivityAction;
  resourceType?: string | null;
  resourceId?: string | null;
  status?: ActivityLogDoc["status"];
  metadata?: Record<string, unknown>;
  requestId?: string | null;
}

/**
 * Append-only audit trail. Metadata is limited to identifiers and counters —
 * context content is never written to activity records.
 */
export async function recordActivity(input: AuditInput): Promise<void> {
  try {
    await connectDB();
    let ip: string | null = null;
    let userAgent: string | null = null;
    try {
      const h = await headers();
      ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
      userAgent = h.get("user-agent");
    } catch {
      /* outside a request scope (tests / scripts) */
    }
    await ActivityLog.create({
      actorType: input.actorType ?? "user",
      actorId: input.actorId ?? null,
      actorLabel: input.actorLabel ?? null,
      organizationId: input.organizationId ?? null,
      action: input.action,
      resourceType: input.resourceType ?? null,
      resourceId: input.resourceId ?? null,
      status: input.status ?? "success",
      metadata: input.metadata ?? {},
      ip,
      userAgent,
      requestId: input.requestId ?? null,
    });
  } catch (err) {
    // Auditing must never crash the request path, but it must be visible.
    logger.error("audit.write_failed", {
      action: input.action,
      message: err instanceof Error ? err.message : "unknown",
    });
  }
}
