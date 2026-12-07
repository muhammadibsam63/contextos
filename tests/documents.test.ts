import { describe, expect, it } from "vitest";
import { documentToContext, listDocuments, uploadDocument } from "@/lib/services/document";
import { makeUser, sessionActor } from "./helpers";

function fileOf(name: string, type: string, body: string) {
  return new File([body], name, { type });
}

describe("document pipeline", () => {
  it("processes a markdown upload and extracts text", async () => {
    const user = await makeUser("docs@example.com");
    const actor = sessionActor(String(user._id));
    const result = await uploadDocument(actor, fileOf("notes.md", "text/markdown", "# Notes\n\nRollback first."));
    expect(result.status).toBe("processed");
    expect(result.characters).toBeGreaterThan(10);

    const list = await listDocuments(actor);
    expect(list).toHaveLength(1);
    expect(list[0]?.filename).toBe("notes.md");
  });

  it("rejects an unsupported MIME type", async () => {
    const user = await makeUser("docs2@example.com");
    const actor = sessionActor(String(user._id));
    await expect(
      uploadDocument(actor, fileOf("app.exe", "application/x-msdownload", "MZ")),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });

  it("reports binary extraction as failed instead of storing silence", async () => {
    const user = await makeUser("docs3@example.com");
    const actor = sessionActor(String(user._id));
    const result = await uploadDocument(actor, fileOf("report.pdf", "application/pdf", "%PDF-1.4"));
    expect(result.status).toBe("failed");
    expect(result.error).toContain("not enabled");
  });

  it("converts a processed document into a context record", async () => {
    const user = await makeUser("docs4@example.com");
    const actor = sessionActor(String(user._id));
    const uploaded = await uploadDocument(
      actor,
      fileOf("research.txt", "text/plain", "Finding: latency improved by 40 percent after the cache change."),
    );
    const context = await documentToContext(actor, uploaded.id);
    expect(context.title).toBe("research");
    expect(context.content).toContain("latency improved");
  });

  it("refuses to convert another user's document", async () => {
    const owner = await makeUser("docs5@example.com");
    const other = await makeUser("docs6@example.com");
    const uploaded = await uploadDocument(
      sessionActor(String(owner._id)),
      fileOf("private.txt", "text/plain", "secret content here"),
    );
    await expect(
      documentToContext(sessionActor(String(other._id)), uploaded.id),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
