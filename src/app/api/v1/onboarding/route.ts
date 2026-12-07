import { z } from "zod";
import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { AppError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/validate";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/user";
import { createContext } from "@/lib/services/context";
import { createRelationship } from "@/lib/services/graph";
import { createApiKey } from "@/lib/services/api-keys";
import { createOrganization, listMemberships } from "@/lib/services/organization";
import { EDGE_TYPES } from "@/lib/domain";

export const dynamic = "force-dynamic";

const visibility = z.enum(["private", "organization"]);

const patchSchema = z.object({
  step: z.number().int().min(0).max(8).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  workspaceName: z.string().trim().min(2).max(80).optional(),
  useCase: z.string().trim().max(60).optional(),
  defaultVisibility: visibility.optional(),
});

const recordSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().max(20_000).optional().default(""),
});

const finishSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  workspaceName: z.string().trim().min(2).max(80).optional(),
  useCase: z.string().trim().max(60).optional(),
  defaultVisibility: visibility.optional(),
  firstContext: recordSchema.optional(),
  secondContext: recordSchema.optional(),
  relationshipType: z.enum(EDGE_TYPES).optional(),
  createApiKey: z.boolean().optional(),
});

/** Resolves the caller's workspace, creating their organization on first use. */
async function ensureWorkspace(userId: string, workspaceName?: string) {
  await connectDB();
  const memberships = await listMemberships(userId);
  const first = memberships[0];
  if (first) {
    return { id: first.organization.id, name: first.organization.name };
  }
  if (!workspaceName) return null;
  const created = await createOrganization(userId, workspaceName);
  return { id: created.id, name: created.name };
}

/**
 * Saves onboarding progress so a half-finished setup survives a reload.
 * Never marks the account as onboarded — that only happens in POST.
 */
export const PATCH = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions complete onboarding.", 403);
  const body = await parseJson(req, patchSchema);
  await connectDB();

  const set: Record<string, unknown> = {};
  if (body.step !== undefined) set.onboardingStep = body.step;
  if (body.name) set.name = body.name;
  if (body.workspaceName) set.workspaceName = body.workspaceName;
  if (body.useCase) set.useCase = body.useCase;
  if (body.defaultVisibility) set.defaultVisibility = body.defaultVisibility;

  if (Object.keys(set).length > 0) {
    await User.updateOne({ _id: actor.userId }, { $set: set });
  }

  const workspace = await ensureWorkspace(actor.userId, body.workspaceName);
  if (workspace && body.workspaceName) {
    await User.updateOne({ _id: actor.userId }, { $set: { workspaceName: workspace.name } });
  }

  return apiSuccess({ saved: true, step: body.step ?? null, workspace });
});

/**
 * Completes onboarding: profile, workspace, chosen use case, optional starter
 * records (with a real graph edge between them) and an optional developer key.
 */
export const POST = withApiHandler(async (req) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions complete onboarding.", 403);
  const body = await parseJson(req, finishSchema);
  await connectDB();

  const current = await User.findById(actor.userId).lean();
  if (!current) throw new AppError("NOT_FOUND", "Account not found.", 404);

  const defaultVisibility = body.defaultVisibility ?? current.defaultVisibility ?? "private";
  const workspace = await ensureWorkspace(actor.userId, body.workspaceName);

  // Organization visibility needs a workspace; fall back to private rather than fail.
  const effectiveVisibility = defaultVisibility === "organization" && !workspace ? "private" : defaultVisibility;

  const set: Record<string, unknown> = {
    onboardedAt: new Date(),
    onboardingStep: 8,
    defaultVisibility: effectiveVisibility,
  };
  if (body.name) set.name = body.name;
  if (body.useCase) set.useCase = body.useCase;
  if (workspace) set.workspaceName = workspace.name;

  const user = await User.findByIdAndUpdate(actor.userId, { $set: set }, { new: true }).lean();
  if (!user) throw new AppError("NOT_FOUND", "Account not found.", 404);

  let createdContextId: string | null = null;
  let secondContextId: string | null = null;
  let relationshipId: string | null = null;

  if (body.firstContext) {
    const created = await createContext(actor, {
      title: body.firstContext.title,
      content: body.firstContext.content ?? "",
      description: "",
      type: "personal",
      tags: [],
      metadata: {},
      visibility: effectiveVisibility,
      organizationId: effectiveVisibility === "organization" ? (workspace?.id ?? null) : null,
    });
    createdContextId = created.id;

    if (body.secondContext && body.secondContext.title.trim()) {
      const second = await createContext(actor, {
        title: body.secondContext.title,
        content: body.secondContext.content ?? "",
        description: "",
        type: "personal",
        tags: [],
        metadata: {},
        visibility: effectiveVisibility,
        organizationId: effectiveVisibility === "organization" ? (workspace?.id ?? null) : null,
      });
      secondContextId = second.id;
      const edge = await createRelationship(actor, {
        fromId: created.id,
        toId: second.id,
        type: body.relationshipType ?? "RELATED_TO",
      });
      relationshipId = String(edge?._id ?? "") || null;
    }
  }

  let apiKey: { secret: string; prefix: string } | null = null;
  if (body.createApiKey) {
    try {
      const key = await createApiKey(actor.userId, {
        name: "Onboarding key",
        scopes: ["context:read", "search:read", "graph:read"],
      });
      apiKey = { secret: key.secret, prefix: key.prefix };
    } catch {
      // A key is a convenience, never a reason to fail the whole setup.
      apiKey = null;
    }
  }

  return apiSuccess({
    onboardedAt: new Date().toISOString(),
    createdContextId,
    secondContextId,
    relationshipId,
    workspace,
    apiKey,
  });
});
