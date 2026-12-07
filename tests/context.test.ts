import { describe, expect, it } from "vitest";
import { createContext, getContext, updateContext, deleteContext, listVersions, restoreVersion, listContexts } from "@/lib/services/context";
import { Context, ContextRelationship, ContextVersion } from "@/lib/models/context";
import { makeContext, makeUser, sessionActor } from "./helpers";

describe("context service", () => {
  it("creates a record with version 1 and a snapshot", async () => {
    const user = await makeUser("owner@example.com");
    const actor = sessionActor(String(user._id));
    const created = await createContext(actor, {
      title: "Rollback plan",
      content: "Revert the router before touching the database.",
      type: "technical",
      visibility: "private",
    });

    expect(created.version).toBe(1);
    expect(created.access).toBe("owner");
    const versions = await listVersions(actor, created.id);
    expect(versions).toHaveLength(1);
    expect(versions[0]?.version).toBe(1);
  });

  it("increments the version and snapshots on update", async () => {
    const user = await makeUser("owner2@example.com");
    const actor = sessionActor(String(user._id));
    const created = await createContext(actor, {
      title: "Initial",
      content: "one",
      type: "personal",
      visibility: "private",
    });

    const updated = await updateContext(actor, created.id, { title: "Changed", content: "two" });
    expect(updated.version).toBe(2);

    const versions = await ContextVersion.find({ contextId: created.id }).sort({ version: 1 }).lean();
    expect(versions.map((v) => v.version)).toEqual([1, 2]);
    expect(versions[1]?.title).toBe("Changed");
  });

  it("restores an earlier version as a new version", async () => {
    const user = await makeUser("owner3@example.com");
    const actor = sessionActor(String(user._id));
    const created = await createContext(actor, { title: "v1 title", type: "personal", visibility: "private" });
    await updateContext(actor, created.id, { title: "v2 title" });
    const restored = await restoreVersion(actor, created.id, 1);
    expect(restored.title).toBe("v1 title");
    expect(restored.version).toBe(3);
  });

  it("archives and restores without deleting history", async () => {
    const user = await makeUser("owner4@example.com");
    const actor = sessionActor(String(user._id));
    const created = await createContext(actor, { title: "Archivable", type: "personal", visibility: "private" });
    const archived = await updateContext(actor, created.id, { status: "archived" });
    expect(archived.status).toBe("archived");
    const active = await listContexts(actor, { status: "active" });
    expect(active.items.find((i) => i.id === created.id)).toBeUndefined();
    const restored = await updateContext(actor, created.id, { status: "active" });
    expect(restored.status).toBe("active");
  });

  it("deletes the record, its versions and relationships", async () => {
    const user = await makeUser("owner5@example.com");
    const actor = sessionActor(String(user._id));
    const a = await createContext(actor, { title: "A", type: "personal", visibility: "private" });
    const b = await createContext(actor, { title: "B", type: "personal", visibility: "private" });
    await ContextRelationship.create({
      fromId: a.id,
      toId: b.id,
      type: "RELATED_TO",
      ownerId: user._id,
      createdBy: user._id,
      status: "confirmed",
      source: "user",
    });

    await deleteContext(actor, a.id);
    expect(await Context.findById(a.id).lean()).toBeNull();
    expect(await ContextVersion.countDocuments({ contextId: a.id })).toBe(0);
    expect(await ContextRelationship.countDocuments({ fromId: a.id })).toBe(0);
  });

  it("prevents a second user from reading a private record", async () => {
    const owner = await makeUser("owner6@example.com");
    const intruder = await makeUser("intruder@example.com");
    const record = await makeContext(String(owner._id), { title: "Private" });
    await expect(getContext(sessionActor(String(intruder._id)), String(record._id))).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("rejects organization visibility without an organization", async () => {
    const user = await makeUser("owner7@example.com");
    await expect(
      createContext(sessionActor(String(user._id)), {
        title: "Shared",
        type: "business",
        visibility: "organization",
      }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });
});
