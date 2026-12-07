import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IntegrationDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  provider: "github" | "rest" | "webhook";
  name: string;
  status: "connected" | "error" | "disconnected";
  encryptedCredentials: string | null;
  config: Record<string, unknown>;
  lastSyncedAt: Date | null;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const integrationSchema = new Schema<IntegrationDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, default: null, index: true },
    provider: { type: String, enum: ["github", "rest", "webhook"], required: true },
    name: { type: String, required: true, maxlength: 120 },
    status: { type: String, enum: ["connected", "error", "disconnected"], default: "connected", index: true },
    // AES-256-GCM ciphertext; never returned to the client.
    encryptedCredentials: { type: String, default: null },
    config: { type: Schema.Types.Mixed, default: {} },
    lastSyncedAt: { type: Date, default: null },
    lastError: { type: String, default: null },
  },
  { timestamps: true },
);

integrationSchema.index({ userId: 1, provider: 1 }, { unique: true });

export const Integration: Model<IntegrationDoc> =
  (models.Integration as Model<IntegrationDoc>) ?? model<IntegrationDoc>("Integration", integrationSchema);

export interface WebhookDoc {
  _id: Types.ObjectId;
  applicationId: Types.ObjectId;
  userId: Types.ObjectId;
  url: string;
  secretHash: string;
  events: string[];
  active: boolean;
  lastDeliveryAt: Date | null;
  failureCount: number;
  lastResponseStatus: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const webhookSchema = new Schema<WebhookDoc>(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    url: { type: String, required: true },
    secretHash: { type: String, required: true },
    events: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    lastDeliveryAt: { type: Date, default: null },
    failureCount: { type: Number, default: 0 },
    lastResponseStatus: { type: Number, default: null },
  },
  { timestamps: true },
);

export const Webhook: Model<WebhookDoc> =
  (models.Webhook as Model<WebhookDoc>) ?? model<WebhookDoc>("Webhook", webhookSchema);
