import "server-only";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import path from "node:path";
import { AppError } from "@/lib/api/errors";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME: Record<string, "text" | "unsupported-extraction"> = {
  "text/plain": "text",
  "text/markdown": "text",
  "text/x-markdown": "text",
  "application/json": "text",
  "text/csv": "text",
  "application/pdf": "unsupported-extraction",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "unsupported-extraction",
};

function uploadDir(): string {
  return path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? ".data/uploads");
}

export function assertUploadAllowed(file: { size: number; type: string; name: string }) {
  if (file.size <= 0) throw new AppError("VALIDATION_ERROR", "The file is empty.", 422);
  if (file.size > MAX_BYTES) {
    throw new AppError("VALIDATION_ERROR", "Files must be 10 MB or smaller.", 413);
  }
  if (!ALLOWED_MIME[file.type]) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Unsupported file type "${file.type || "unknown"}". Allowed: TXT, Markdown, CSV, JSON, PDF, DOCX.`,
      415,
    );
  }
  if (/[\u0000-\u001f]/.test(file.name)) {
    throw new AppError("VALIDATION_ERROR", "Invalid filename.", 422);
  }
}

export async function putObject(key: string, data: Buffer): Promise<{ driver: "local"; key: string }> {
  const driver = process.env.STORAGE_DRIVER ?? "local";
  if (driver === "s3") {
    // Real S3 storage requires S3_* credentials; refuse instead of pretending.
    throw new AppError(
      "SERVICE_UNAVAILABLE",
      "S3 storage is selected but not configured in this deployment. Set STORAGE_DRIVER=local or provide S3 credentials.",
      503,
    );
  }
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, "_");
  await writeFile(path.join(dir, safeKey), data, { mode: 0o600 });
  return { driver: "local", key: safeKey };
}

export async function getObject(key: string): Promise<Buffer> {
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, "_");
  try {
    return await readFile(path.join(uploadDir(), safeKey));
  } catch {
    throw new AppError("NOT_FOUND", "Stored file is unavailable.", 404);
  }
}

export async function deleteObject(key: string): Promise<void> {
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, "_");
  await unlink(path.join(uploadDir(), safeKey)).catch(() => undefined);
}
