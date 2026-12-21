/**
 * Domain vocabulary shared by models, services, API contracts and the UI.
 * Keep in sync with src/lib/models/*.
 */

export const CONTEXT_TYPES = [
  "personal",
  "project",
  "professional",
  "research",
  "business",
  "technical",
  "educational",
  "custom",
] as const;
export type ContextType = (typeof CONTEXT_TYPES)[number];

export const CONTEXT_STATUSES = ["active", "archived"] as const;
export type ContextStatus = (typeof CONTEXT_STATUSES)[number];

export const VISIBILITIES = ["private", "organization", "exchange"] as const;
export type Visibility = (typeof VISIBILITIES)[number];

export const NODE_TYPES = [
  "context",
  "project",
  "document",
  "concept",
  "application",
  "user",
  "organization",
  "knowledge_source",
] as const;
export type NodeType = (typeof NODE_TYPES)[number];

export const EDGE_TYPES = [
  "RELATED_TO",
  "REFERENCES",
  "DEPENDS_ON",
  "CREATED_FROM",
  "BELONGS_TO",
  "USED_BY",
  "CONNECTED_TO",
] as const;
export type EdgeType = (typeof EDGE_TYPES)[number];

export const RELATIONSHIP_SOURCES = ["user", "ai_suggested"] as const;

export const ORG_ROLES = ["owner", "admin", "member", "viewer"] as const;
export type OrgRole = (typeof ORG_ROLES)[number];

export const ORG_ROLE_RANK: Record<OrgRole, number> = {
  viewer: 1,
  member: 2,
  admin: 3,
  owner: 4,
};

export const PLANS = ["free", "pro", "team", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

export const PLAN_LIMITS: Record<Plan, { contexts: number; storageMb: number; aiTokens: number; members: number; integrations: number; label: string }> = {
  free: { contexts: 50, storageMb: 100, aiTokens: 20_000, members: 1, integrations: 2, label: "Free" },
  pro: { contexts: 2_000, storageMb: 5_000, aiTokens: 500_000, members: 1, integrations: 10, label: "Pro" },
  team: { contexts: 20_000, storageMb: 25_000, aiTokens: 2_000_000, members: 25, integrations: 25, label: "Team" },
  enterprise: { contexts: 1_000_000, storageMb: 500_000, aiTokens: 20_000_000, members: 1_000, integrations: 100, label: "Enterprise" },
};

/** OAuth-style scopes a third-party application can request. */
export const SCOPES = [
  "context:read",
  "context:write",
  "search:read",
  "graph:read",
  "activity:read",
] as const;
export type Scope = (typeof SCOPES)[number];

export const SCOPE_DESCRIPTIONS: Record<Scope, string> = {
  "context:read": "Read the specific context records you authorize.",
  "context:write": "Create and update context records on your behalf.",
  "search:read": "Run semantic and keyword search over your authorized context.",
  "graph:read": "Read relationships between your context records.",
  "activity:read": "Read the activity log of your own account.",
};

export const ACTIVITY_ACTIONS = [
  "auth.register",
  "auth.login",
  "auth.logout",
  "context.create",
  "context.update",
  "context.archive",
  "context.restore",
  "context.delete",
  "context.export",
  "context.import",
  "document.upload",
  "document.delete",
  "graph.relationship.create",
  "graph.relationship.suggest",
  "graph.relationship.reject",
  "apikey.create",
  "apikey.revoke",
  "application.register",
  "consent.grant",
  "consent.revoke",
  "exchange.request",
  "exchange.approved",
  "exchange.denied",
  "integration.connect",
  "integration.disconnect",
  "organization.create",
  "organization.invite",
  "organization.member.remove",
  "organization.settings.update",
  "ai.query",
  "admin.action",
  "user.export",
  "user.delete",
] as const;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export const AI_PROVIDERS = ["basic", "openai", "openrouter"] as const;
export type AIProviderName = (typeof AI_PROVIDERS)[number];

export interface Citation {
  contextId: string;
  title: string;
  snippet: string;
}

/** Consistent envelope for /api/v1/* responses. */
export interface ApiMeta {
  requestId: string;
  page?: number;
  pageSize?: number;
  total?: number;
  hasMore?: boolean;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta: ApiMeta;
}

export interface ApiFailure {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta: ApiMeta;
}
