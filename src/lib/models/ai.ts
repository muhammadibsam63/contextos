import { Schema, model, models, type Model, type Types } from "mongoose";

export interface AIConversationDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  title: string;
  contextIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<AIConversationDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, default: null, index: true },
    title: { type: String, required: true, maxlength: 200 },
    contextIds: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true },
);

conversationSchema.index({ userId: 1, updatedAt: -1 });

export const AIConversation: Model<AIConversationDoc> =
  (models.AIConversation as Model<AIConversationDoc>) ??
  model<AIConversationDoc>("AIConversation", conversationSchema);

export interface AIMessageDoc {
  _id: Types.ObjectId;
  conversationId: Types.ObjectId;
  role: "user" | "assistant";
  content: string;
  citations: { contextId: string; title: string; snippet: string }[];
  provider: string | null;
  model: string | null;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number | null;
  createdAt: Date;
}

const messageSchema = new Schema<AIMessageDoc>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "AIConversation", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 100_000 },
    citations: { type: [{ contextId: String, title: String, snippet: String }], default: [] },
    provider: { type: String, default: null },
    model: { type: String, default: null },
    promptTokens: { type: Number, default: 0 },
    completionTokens: { type: Number, default: 0 },
    latencyMs: { type: Number, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const AIMessage: Model<AIMessageDoc> =
  (models.AIMessage as Model<AIMessageDoc>) ?? model<AIMessageDoc>("AIMessage", messageSchema);

export interface UsageRecordDoc {
  _id: Types.ObjectId;
  subjectType: "user" | "organization" | "application";
  subjectId: Types.ObjectId;
  metric: "tokens" | "requests" | "storage_bytes";
  quantity: number;
  provider: string | null;
  model: string | null;
  createdAt: Date;
}

const usageSchema = new Schema<UsageRecordDoc>(
  {
    subjectType: { type: String, enum: ["user", "organization", "application"], required: true },
    subjectId: { type: Schema.Types.ObjectId, required: true, index: true },
    metric: { type: String, enum: ["tokens", "requests", "storage_bytes"], required: true },
    quantity: { type: Number, required: true, min: 0 },
    provider: { type: String, default: null },
    model: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

usageSchema.index({ subjectId: 1, metric: 1, createdAt: -1 });

export const UsageRecord: Model<UsageRecordDoc> =
  (models.UsageRecord as Model<UsageRecordDoc>) ?? model<UsageRecordDoc>("UsageRecord", usageSchema);
