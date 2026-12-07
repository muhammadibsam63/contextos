import "server-only";
import { randomBytes } from "node:crypto";
import type { Actor } from "@/lib/api/actor";
import { AppError } from "@/lib/api/errors";
import { sha256 } from "@/lib/crypto";
import { connectDB } from "@/lib/db";
import { Application } from "@/lib/models/exchange";
import { Webhook, type WebhookDoc } from "@/lib/models/integration";

export const WEBHOOK_EVENTS = [
  "context.created",
  "context.updated",
  "context.deleted",
  "consent.granted",
  "consent.revoked",
  "token.revoked",
] as const;

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

export interface WebhookView {
  id: string;
  applicationId: string;
  applicationName: string;
  url: string;
  events: string[];
  active: boolean;
  lastDeliveryAt: string | null;
  failureCount: number;
  lastResponseStatus: number | null;
  createdAt: string;
}

function toView(doc: WebhookDoc, applicationName: string): WebhookView {
  return {
    id: String(doc._id),
    applicationId: String(doc.applicationId),
    applicationName,
    url: doc.url,
    events: doc.events,
    active: doc.active,
    lastDeliveryAt: doc.lastDeliveryAt ? doc.lastDeliveryAt.toISOString() : null,
    failureCount: doc.failureCount,
    lastResponseStatus: doc.lastResponseStatus,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function listWebhooks(actor: Actor) {
  await connectDB();
  const [hooks, apps] = await Promise.all([
    Webhook.find({ userId: actor.userId }).sort({ createdAt: -1 }).lean(),
    Application.find({ ownerId: actor.userId }).select("_id name").lean(),
  ]);
  const names = new Map(apps.map((a) => [String(a._id), a.name]));
  return (hooks as unknown as WebhookDoc[]).map((hook) =>
    toView(hook, names.get(String(hook.applicationId)) ?? "Unknown application"),
  );
}

function assertUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new AppError("VALIDATION_ERROR", "Enter a valid https URL.", 422);
  }
  if (url.protocol !== "https:") {
    throw new AppError("VALIDATION_ERROR", "Webhook endpoints must use https.", 422);
  }
  return url.toString();
}

export async function createWebhook(
  actor: Actor,
  input: { applicationId: string; url: string; events: string[] },
) {
  if (actor.kind !== "session") throw new AppError("FORBIDDEN", "Sessions manage webhooks.", 403);
  await connectDB();

  const app = await Application.findOne({ _id: input.applicationId, ownerId: actor.userId }).lean();
  if (!app) throw new AppError("NOT_FOUND", "Application not found.", 404);

  const events = input.events.filter((e) => (WEBHOOK_EVENTS as readonly string[]).includes(e));
  if (events.length === 0) throw new AppError("VALIDATION_ERROR", "Select at least one event.", 422);

  const secret = `whsec_${randomBytes(24).toString("hex")}`;
  const doc = await Webhook.create({
    applicationId: app._id,
    userId: actor.userId,
    url: assertUrl(input.url),
    secretHash: sha256(secret),
    events,
    active: true,
  });

  return { ...toView(doc.toObject() as WebhookDoc, app.name), secret };
}

export async function deleteWebhook(actor: Actor, id: string) {
  await connectDB();
  const result = await Webhook.deleteOne({ _id: id, userId: actor.userId });
  if (result.deletedCount === 0) throw new AppError("NOT_FOUND", "Webhook not found.", 404);
  return { deleted: true as const };
}

export async function setWebhookActive(actor: Actor, id: string, active: boolean) {
  await connectDB();
  const doc = await Webhook.findOneAndUpdate(
    { _id: id, userId: actor.userId },
    { $set: { active } },
    { new: true },
  ).lean();
  if (!doc) throw new AppError("NOT_FOUND", "Webhook not found.", 404);
  const app = await Application.findById(doc.applicationId).select("name").lean();
  return toView(doc as unknown as WebhookDoc, app?.name ?? "Unknown application");
}
