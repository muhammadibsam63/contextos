import { describe, expect, it } from "vitest";
import { deflateRawSync } from "node:zlib";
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

  it("extracts text from a real PDF content stream", async () => {
    const user = await makeUser("docs3@example.com");
    const actor = sessionActor(String(user._id));
    const pdf = [
      "%PDF-1.4",
      "1 0 obj << /Length 90 >> stream",
      "BT /F1 12 Tf (Rollback the database before the release) Tj ET",
      "endstream endobj",
      "%%EOF",
    ].join("\n");
    const result = await uploadDocument(actor, fileOf("report.pdf", "application/pdf", pdf));
    expect(result.status).toBe("processed");
    expect(result.characters).toBeGreaterThan(20);
  });

  it("extracts text from a DOCX document.xml entry", async () => {
    const user = await makeUser("docs3b@example.com");
    const actor = sessionActor(String(user._id));
    const xml =
      '<?xml version="1.0"?><w:document xmlns:w="urn:x"><w:body>' +
      "<w:p><w:r><w:t>Migration decision: cut over reads first.</w:t></w:r></w:p>" +
      "</w:body></w:document>";
    const compressed = deflateRawSync(Buffer.from(xml));
    const name = Buffer.from("word/document.xml");
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(8, 8); // deflate
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(xml.length, 22);
    header.writeUInt16LE(name.length, 26);
    const docx = Buffer.concat([header, name, compressed]);
    const result = await uploadDocument(
      actor,
      new File([docx], "plan.docx", {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    );
    expect(result.status).toBe("processed");
    expect(result.characters).toBeGreaterThan(20);
  });

  it("reports a textless PDF as failed instead of storing silence", async () => {
    const user = await makeUser("docs3c@example.com");
    const actor = sessionActor(String(user._id));
    const result = await uploadDocument(actor, fileOf("scan.pdf", "application/pdf", "%PDF-1.4"));
    expect(result.status).toBe("failed");
    expect(result.error).toContain("No readable text");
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
