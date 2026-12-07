import { describe, expect, it } from "vitest";
import { createOrganization } from "@/lib/services/organization";
import { Membership } from "@/lib/models/organization";
import { assertContextAccess, visibleContextFilter, getContext, deleteContext } from "@/lib/services/context";
import { grantPermission } from "@/lib/services/permission";
import { Context } from "@/lib/models/context";
import { makeContext, makeUser, sessionActor } from "./helpers";
import type { Actor } from "@/lib/api/actor";

describe("tenant isolation", () => {
  it("denies cross-user access to private context", async () => {
    const owner = await makeUser("a@example.com");
    const other = await makeUser("b@example.com");
    const record = await makeContext(String(owner._id), { title: "Secret" });

    await expect(
      assertContextAccess(sessionActor(String(other._id)), record.toObject() as never, "read"),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("excludes private records from organization members", async () => {
    const owner = await makeUser("owner@corp.example");
    const member = await makeUser("member@corp.example");
    const org = await createOrganization(String(owner._id), "Corp");
    await Membership.create({ organizationId: org.id, userId: member._id, role: "admin", status: "active" });

    const privateRecord = await Context.create({
      ownerId: owner._id,
      organizationId: org.id,
      title: "Private within org",
      type: "personal",
      visibility: "private",
    });

    await expect(
      getContext(sessionActor(String(member._id)), String(privateRecord._id)),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("allows members to read organization-visible context", async () => {
    const owner = await makeUser("owner2@corp.example");
    const member = await makeUser("member2@corp.example");
    const org = await createOrganization(String(owner._id), "Corp Two");
    await Membership.create({ organizationId: org.id, userId: member._id, role: "viewer", status: "active" });

    const shared = await Context.create({
      ownerId: owner._id,
      organizationId: org.id,
      title: "Shared playbook",
      type: "business",
      visibility: "organization",
      status: "active",
    });

    const access = await assertContextAccess(sessionActor(String(member._id)), shared.toObject() as never, "read");
    expect(access).toBe("organization");
  });

  it("blocks viewers from writing organization context but allows admins", async () => {
    const owner = await makeUser("owner3@corp.example");
    const viewer = await makeUser("viewer@corp.example");
    const admin = await makeUser("admin@corp.example");
    const org = await createOrganization(String(owner._id), "Corp Three");
    await Membership.create({ organizationId: org.id, userId: viewer._id, role: "viewer", status: "active" });
    await Membership.create({ organizationId: org.id, userId: admin._id, role: "admin", status: "active" });

    const shared = await Context.create({
      ownerId: owner._id,
      organizationId: org.id,
      title: "Writable",
      type: "business",
      visibility: "organization",
      status: "active",
    });

    await expect(
      assertContextAccess(sessionActor(String(viewer._id)), shared.toObject() as never, "write"),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    const adminAccess = await assertContextAccess(sessionActor(String(admin._id)), shared.toObject() as never, "write");
    expect(adminAccess).toBe("organization");
  });

  it("scopes the visibility filter to owned and shared records", async () => {
    const owner = await makeUser("filter-owner@example.com");
    const other = await makeUser("filter-other@example.com");
    await makeContext(String(owner._id), { title: "Owned" });
    await makeContext(String(other._id), { title: "Not mine" });

    const filter = await visibleContextFilter(sessionActor(String(owner._id)));
    const rows = await Context.find(filter).lean();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.title).toBe("Owned");
  });

  it("requires a grant for an application token, even with exchange visibility", async () => {
    const owner = await makeUser("grant-owner@example.com");
    const record = await makeContext(String(owner._id), { title: "Exchangeable", visibility: "exchange" });

    const appActor: Actor = {
      kind: "application",
      userId: String(owner._id),
      organizationId: null,
      scopes: ["context:read"],
      isAdmin: false,
      label: "app:test",
      applicationId: "60f0000000000000000000aa",
    };

    await expect(
      assertContextAccess(appActor, record.toObject() as never, "read"),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    await grantPermission({
      resourceType: "context",
      resourceId: String(record._id),
      subjectType: "application",
      subjectId: "60f0000000000000000000aa",
      actions: ["read"],
      grantedBy: String(owner._id),
    });

    const access = await assertContextAccess(appActor, record.toObject() as never, "read");
    expect(access).toBe("granted");

    // The same token must not gain write access, and must not be treated as the owner.
    await expect(
      assertContextAccess(appActor, record.toObject() as never, "write"),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("does not let an application token delete the consenting user's context", async () => {
    const owner = await makeUser("delete-owner@example.com");
    const record = await makeContext(String(owner._id), { title: "Protected", visibility: "exchange" });
    const appActor: Actor = {
      kind: "application",
      userId: String(owner._id),
      organizationId: null,
      scopes: ["context:write"],
      isAdmin: false,
      label: "app:test",
      applicationId: "60f0000000000000000000cc",
    };
    await expect(deleteContext(appActor, String(record._id))).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await Context.findById(record._id).lean()).not.toBeNull();
  });
});
