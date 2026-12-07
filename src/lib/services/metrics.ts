import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Context, ContextRelationship } from "@/lib/models/context";
import { Integration } from "@/lib/models/integration";
import { Document } from "@/lib/models/document";
import { ActivityLog } from "@/lib/models/activity";
import { AIMessage } from "@/lib/models/ai";
import { APIKey } from "@/lib/models/api-key";
import { AccessToken, Application, Consent } from "@/lib/models/exchange";
import { Membership, Organization } from "@/lib/models/organization";
import { User } from "@/lib/models/user";
import type { SessionUser } from "@/lib/auth/session";

export interface DashboardOverview {
  contexts: { total: number; active: number; archived: number; createdThisWeek: number };
  graph: { relationships: number; suggested: number };
  integrations: { connected: number };
  api: { keys: number; requests7d: number; activeTokens: number };
  ai: { messages: number; tokensThisMonth: number };
  storage: { bytes: number; documents: number };
  security: { events7d: number; failedLogins7d: number };
  organizations: { count: number };
  recentContexts: { id: string; title: string; type: string; updatedAt: string; status: string }[];
  recentActivity: { id: string; action: string; status: string; resourceType: string | null; createdAt: string }[];
}

function weekAgo(): Date {
  return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
}

function monthStart(): Date {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function dashboardOverview(user: SessionUser): Promise<DashboardOverview> {
  await connectDB();
  const uid = new Types.ObjectId(user.id);
  const memberships = await Membership.find({ userId: uid, status: "active" }).lean();
  const orgIds = memberships.map((m) => m.organizationId);

  const visible = {
    $or: [
      { ownerId: uid },
      ...(orgIds.length ? [{ organizationId: { $in: orgIds }, visibility: "organization" }] : []),
    ],
  };

  const [
    active,
    archived,
    createdThisWeek,
    relationships,
    suggested,
    integrations,
    keys,
    activeTokens,
    documents,
    storageRow,
    aiMessages,
    aiTokens,
    securityEvents,
    failedLogins,
    recentContexts,
    recentActivity,
    consents,
  ] = await Promise.all([
    Context.countDocuments({ ...visible, status: "active" }),
    Context.countDocuments({ ownerId: uid, status: "archived" }),
    Context.countDocuments({ ownerId: uid, createdAt: { $gte: weekAgo() } }),
    ContextRelationship.countDocuments({ ownerId: uid, status: "confirmed" }),
    ContextRelationship.countDocuments({ ownerId: uid, status: "suggested" }),
    Integration.countDocuments({ userId: uid, status: "connected" }),
    APIKey.countDocuments({ userId: uid, revokedAt: null }),
    AccessToken.countDocuments({ userId: uid, revokedAt: null, expiresAt: { $gt: new Date() } }),
    Document.countDocuments({ ownerId: uid }),
    Document.aggregate<{ total: number }>([
      { $match: { ownerId: uid } },
      { $group: { _id: null, total: { $sum: "$size" } } },
    ]),
    AIMessage.countDocuments({ conversationId: { $exists: true }, role: "assistant" }).catch(() => 0),
    AIMessage.aggregate<{ total: number }>([
      { $match: { role: "assistant", createdAt: { $gte: monthStart() } } },
      { $group: { _id: null, total: { $sum: { $add: ["$promptTokens", "$completionTokens"] } } } },
    ]),
    ActivityLog.countDocuments({ actorId: uid, createdAt: { $gte: weekAgo() } }),
    ActivityLog.countDocuments({ actorId: uid, action: "auth.login", status: "failure", createdAt: { $gte: weekAgo() } }),
    Context.find({ ...visible, status: "active" }).sort({ updatedAt: -1 }).limit(5).lean(),
    ActivityLog.find({ actorId: uid }).sort({ createdAt: -1 }).limit(8).lean(),
    Consent.countDocuments({ userId: uid, revokedAt: null }),
  ]);

  void consents;

  const requests7d = await ActivityLog.countDocuments({
    actorId: uid,
    createdAt: { $gte: weekAgo() },
    action: { $in: ["exchange.request", "ai.query"] },
  });

  return {
    contexts: { total: active + archived, active, archived, createdThisWeek },
    graph: { relationships, suggested },
    integrations: { connected: integrations },
    api: { keys, requests7d, activeTokens },
    ai: { messages: aiMessages, tokensThisMonth: aiTokens[0]?.total ?? 0 },
    storage: { bytes: storageRow[0]?.total ?? 0, documents },
    security: { events7d: securityEvents, failedLogins7d: failedLogins },
    organizations: { count: memberships.length },
    recentContexts: recentContexts.map((c) => ({
      id: String(c._id),
      title: c.title,
      type: c.type,
      updatedAt: c.updatedAt.toISOString(),
      status: c.status,
    })),
    recentActivity: recentActivity.map((a) => ({
      id: String(a._id),
      action: a.action,
      status: a.status,
      resourceType: a.resourceType,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}

export async function platformMetrics() {
  await connectDB();
  const [users, orgs, contexts, relationships, apps, documents, tokens, logins7d, recent] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    Organization.countDocuments({}),
    Context.countDocuments({ status: "active" }),
    ContextRelationship.countDocuments({ status: "confirmed" }),
    Application.countDocuments({ status: "active" }),
    Document.countDocuments({}),
    AccessToken.countDocuments({ revokedAt: null, expiresAt: { $gt: new Date() } }),
    ActivityLog.countDocuments({ action: "auth.login", createdAt: { $gte: weekAgo() } }),
    ActivityLog.find({}).sort({ createdAt: -1 }).limit(25).lean(),
  ]);

  const storageRows = await Document.aggregate<{ total: number }>([
    { $group: { _id: null, total: { $sum: "$size" } } },
  ]);

  const actionBreakdown = await ActivityLog.aggregate<{ _id: string; count: number }>([
    { $match: { createdAt: { $gte: weekAgo() } } },
    { $group: { _id: "$action", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
  ]);

  const signupSeries = await User.aggregate<{ _id: string; count: number }>([
    { $match: { createdAt: { $gte: new Date(Date.now() - 14 * 86_400_000) } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  return {
    users,
    organizations: orgs,
    contexts,
    relationships,
    applications: apps,
    documents,
    activeTokens: tokens,
    logins7d,
    storageBytes: storageRows[0]?.total ?? 0,
    recent: recent.map((r) => ({
      id: String(r._id),
      action: r.action,
      status: r.status,
      actorLabel: r.actorLabel,
      createdAt: r.createdAt.toISOString(),
    })),
    actionBreakdown: actionBreakdown.map((a) => ({ action: a._id, count: a.count })),
    signupSeries: signupSeries.map((s) => ({ date: s._id, count: s.count })),
  };
}
