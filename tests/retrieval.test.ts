import { describe, expect, it } from "vitest";
import { retrieve } from "@/lib/services/retrieval";
import { answerQuestion } from "@/lib/services/intelligence";
import { createContext } from "@/lib/services/context";
import { makeContext, makeUser, sessionActor } from "./helpers";
import type { Actor } from "@/lib/api/actor";

describe("retrieval authorization", () => {
  it("only ranks records the caller can read", async () => {
    const alice = await makeUser("alice@example.com");
    const bob = await makeUser("bob@example.com");
    await makeContext(String(alice._id), {
      title: "Alice rollback plan",
      content: "Rollback the router first, then the database migration.",
    });
    await makeContext(String(bob._id), {
      title: "Bob rollback plan",
      content: "Rollback procedure for an unrelated system.",
    });

    const result = await retrieve(sessionActor(String(alice._id)), "rollback plan", { limit: 10 });
    expect(result.results.length).toBe(1);
    expect(result.results[0]?.title).toBe("Alice rollback plan");
  });

  it("returns nothing to an application without a grant", async () => {
    const owner = await makeUser("owner@example.com");
    await makeContext(String(owner._id), { title: "Exchangeable", visibility: "exchange" });
    const appActor: Actor = {
      kind: "application",
      userId: String(owner._id),
      organizationId: null,
      scopes: ["context:read"],
      isAdmin: false,
      label: "app:test",
      applicationId: "60f0000000000000000000bb",
    };
    const result = await retrieve(appActor, "exchangeable", { limit: 10 });
    expect(result.results).toHaveLength(0);
  });

  it("never returns archived records", async () => {
    const user = await makeUser("archived@example.com");
    const actor = sessionActor(String(user._id));
    const created = await createContext(actor, { title: "Old plan", type: "technical", visibility: "private" });
    const { updateContext } = await import("@/lib/services/context");
    await updateContext(actor, created.id, { status: "archived" });
    const result = await retrieve(actor, "old plan", { limit: 5 });
    expect(result.results).toHaveLength(0);
  });
});

describe("grounded answers", () => {
  it("cites the record it used", async () => {
    const user = await makeUser("ai@example.com");
    const actor = sessionActor(String(user._id));
    await createContext(actor, {
      title: "Deployment policy",
      content: "Deployments happen on Tuesdays only. Rollback requires two approvals from the platform team.",
      type: "technical",
      visibility: "private",
    });

    const result = await answerQuestion(actor, { question: "When do deployments happen?" });
    expect(result.citations.length).toBeGreaterThan(0);
    expect(result.citations[0]?.title).toBe("Deployment policy");
    expect(result.provider.local).toBe(true);
    expect(result.answer.length).toBeGreaterThan(20);
    expect(result.tokens.completion).toBeGreaterThan(0);
  });

  it("states plainly when nothing is authorized", async () => {
    const user = await makeUser("empty@example.com");
    const result = await answerQuestion(sessionActor(String(user._id)), { question: "What is the meaning of life?" });
    expect(result.citations).toHaveLength(0);
    expect(result.answer.toLowerCase()).toContain("no authorized context");
  });
});
