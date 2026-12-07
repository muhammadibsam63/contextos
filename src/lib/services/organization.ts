import "server-only";
import { connectDB } from "@/lib/db";
import { AppError } from "@/lib/api/errors";
import { Membership, Organization, type OrganizationDoc } from "@/lib/models/organization";
import { ORG_ROLE_RANK, type OrgRole } from "@/lib/domain";
import { User } from "@/lib/models/user";
import { recordActivity } from "@/lib/services/audit";

export interface OrganizationView {
  id: string;
  name: string;
  slug: string;
  plan: OrganizationDoc["plan"];
  ownerId: string;
  settings: { allowExternalSharing: boolean; requireConsentForExchange: boolean };
  createdAt: string;
}

export interface MembershipView {
  organization: OrganizationView;
  role: OrgRole;
}

function toOrgView(doc: OrganizationDoc): OrganizationView {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    plan: doc.plan,
    ownerId: String(doc.ownerId),
    settings: {
      allowExternalSharing: Boolean(doc.settings?.allowExternalSharing),
      requireConsentForExchange: Boolean(doc.settings?.requireConsentForExchange),
    },
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function listMemberships(userId: string): Promise<MembershipView[]> {
  await connectDB();
  const memberships = await Membership.find({ userId, status: "active" }).lean();
  if (memberships.length === 0) return [];
  const orgs = await Organization.find({ _id: { $in: memberships.map((m) => m.organizationId) } }).lean();
  const byId = new Map(orgs.map((o) => [String(o._id), o]));
  return memberships
    .map((m) => {
      const organization = byId.get(String(m.organizationId));
      return organization ? { organization: toOrgView(organization as unknown as OrganizationDoc), role: m.role } : null;
    })
    .filter((v): v is MembershipView => v !== null);
}

export async function getMembership(userId: string, organizationId: string): Promise<MembershipView | null> {
  await connectDB();
  const membership = await Membership.findOne({ userId, organizationId, status: "active" }).lean();
  if (!membership) return null;
  const organization = await Organization.findById(organizationId).lean();
  if (!organization) return null;
  return { organization: toOrgView(organization as unknown as OrganizationDoc), role: membership.role };
}

/** Throws unless the caller holds at least `min` role in the organization. */
export async function requireMembership(
  userId: string,
  organizationId: string,
  min: OrgRole = "viewer",
): Promise<MembershipView> {
  const membership = await getMembership(userId, organizationId);
  if (!membership) throw new AppError("FORBIDDEN", "You are not a member of this organization.", 403);
  if (ORG_ROLE_RANK[membership.role] < ORG_ROLE_RANK[min]) {
    throw new AppError("FORBIDDEN", `This action requires the "${min}" role or higher.`, 403);
  }
  return membership;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function createOrganization(userId: string, name: string): Promise<OrganizationView> {
  await connectDB();
  const base = slugify(name) || "workspace";
  let slug = base;
  for (let i = 0; i < 5; i += 1) {
    const exists = await Organization.exists({ slug });
    if (!exists) break;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  const organization = await Organization.create({ name, slug, ownerId: userId, plan: "team" });
  await Membership.create({ organizationId: organization._id, userId, role: "owner", status: "active" });
  await recordActivity({
    actorId: userId,
    action: "organization.create",
    resourceType: "organization",
    resourceId: String(organization._id),
    organizationId: String(organization._id),
  });
  return toOrgView(organization.toObject() as unknown as OrganizationDoc);
}

export async function listMembers(organizationId: string) {
  await connectDB();
  const memberships = await Membership.find({ organizationId, status: { $ne: "removed" } }).lean();
  const users = await User.find({ _id: { $in: memberships.map((m) => m.userId) } })
    .select("name email")
    .lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));
  return memberships.map((m) => {
    const user = byId.get(String(m.userId));
    return {
      id: String(m._id),
      userId: String(m.userId),
      name: user?.name ?? "Unknown",
      email: user?.email ?? "",
      role: m.role,
      status: m.status,
      joinedAt: m.createdAt,
    };
  });
}

export async function inviteMember(
  actorId: string,
  organizationId: string,
  email: string,
  role: "admin" | "member" | "viewer",
) {
  await requireMembership(actorId, organizationId, "admin");
  await connectDB();
  const invitee = await User.findOne({ email }).lean();
  if (!invitee) {
    throw new AppError(
      "NOT_FOUND",
      "No CONTEXTOS account uses that email yet. Ask them to register first, then invite them.",
      404,
    );
  }
  const existing = await Membership.findOne({ organizationId, userId: invitee._id });
  if (existing && existing.status !== "removed") {
    throw new AppError("CONFLICT", "That person is already a member of this organization.", 409);
  }
  if (existing) {
    existing.status = "active";
    existing.role = role;
    await existing.save();
    await recordActivity({
      actorId,
      action: "organization.invite",
      resourceType: "organization",
      resourceId: organizationId,
      organizationId,
      metadata: { role },
    });
    return String(existing._id);
  }
  const created = await Membership.create({
    organizationId,
    userId: invitee._id,
    role,
    invitedBy: actorId,
    status: "active",
  });
  await recordActivity({
    actorId,
    action: "organization.invite",
    resourceType: "organization",
    resourceId: organizationId,
    organizationId,
    metadata: { role },
  });
  return String(created._id);
}

export async function removeMember(actorId: string, organizationId: string, membershipId: string) {
  await requireMembership(actorId, organizationId, "admin");
  await connectDB();
  const membership = await Membership.findOne({ _id: membershipId, organizationId });
  if (!membership) throw new AppError("NOT_FOUND", "Membership not found.", 404);
  if (membership.role === "owner") {
    throw new AppError("FORBIDDEN", "The organization owner cannot be removed.", 403);
  }
  membership.status = "removed";
  await membership.save();
  await recordActivity({
    actorId,
    action: "organization.member.remove",
    resourceType: "organization",
    resourceId: organizationId,
    organizationId,
  });
}
