import { apiSuccess, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin, requireActor } from "@/lib/api/actor";
import { organizationInviteSchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";
import { inviteMember, listMembers, removeMember } from "@/lib/services/organization";
import { AppError } from "@/lib/api/errors";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (req, { params }: Params) => {
  await requireActor(req);
  const { id } = await params;
  return apiSuccess({ members: await listMembers(id) });
});

export const POST = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Members are managed from a session.", 403);
  const { id } = await params;
  const body = await parseJson(req, organizationInviteSchema);
  const membershipId = await inviteMember(actor.userId, id, body.email, body.role);
  return apiSuccess({ membershipId }, { status: 201 });
});

export const DELETE = withApiHandler(async (req, { params }: Params) => {
  const actor = await requireActor(req);
  assertSameOrigin(req);
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Members are managed from a session.", 403);
  const { id } = await params;
  const membershipId = new URL(req.url).searchParams.get("membershipId");
  if (!membershipId) throw new AppError("VALIDATION_ERROR", "membershipId query parameter is required.", 422);
  await removeMember(actor.userId, id, membershipId);
  return apiSuccess({ removed: true });
});
