import { Schema, model, models, type Model, type Types } from "mongoose";
import { CONTEXT_STATUSES, CONTEXT_TYPES, EDGE_TYPES, VISIBILITIES } from "@/lib/domain";

export interface ContextDoc {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  title: string;
  description: string;
  content: string;
  type: (typeof CONTEXT_TYPES)[number];
  tags: string[];
  metadata: Record<string, unknown>;
  visibility: (typeof VISIBILITIES)[number];
  version: number;
  status: (typeof CONTEXT_STATUSES)[number];
  embedding: number[] | null;
  embeddingModel: string | null;
  searchTokens: string;
  createdAt: Date;
  updatedAt: Date;
}

const contextSchema = new Schema<ContextDoc>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 2000 },
    content: { type: String, default: "", maxlength: 200_000 },
    type: { type: String, enum: CONTEXT_TYPES, required: true, index: true },
    tags: { type: [String], default: [], index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    visibility: { type: String, enum: VISIBILITIES, default: "private", index: true },
    version: { type: Number, default: 1 },
    status: { type: String, enum: CONTEXT_STATUSES, default: "active", index: true },
    embedding: { type: [Number], default: null },
    embeddingModel: { type: String, default: null },
    // denormalised lowercase text used by the keyword arm of hybrid retrieval
    searchTokens: { type: String, default: "", index: true },
  },
  { timestamps: true },
);

// Compound index covers the dashboard list and tenant-scoped queries.
contextSchema.index({ ownerId: 1, status: 1, updatedAt: -1 });
contextSchema.index({ organizationId: 1, status: 1, updatedAt: -1 });
contextSchema.index({ ownerId: 1, type: 1, status: 1 });
contextSchema.index({ title: "text", description: "text", content: "text", tags: "text" }, {
  weights: { title: 10, tags: 6, description: 3, content: 1 },
  name: "context_text",
});

export const Context: Model<ContextDoc> =
  (models.Context as Model<ContextDoc>) ?? model<ContextDoc>("Context", contextSchema);

export interface ContextVersionDoc {
  _id: Types.ObjectId;
  contextId: Types.ObjectId;
  ownerId: Types.ObjectId;
  version: number;
  title: string;
  description: string;
  content: string;
  type: string;
  tags: string[];
  editedBy: Types.ObjectId;
  changeNote: string | null;
  createdAt: Date;
}

const contextVersionSchema = new Schema<ContextVersionDoc>(
  {
    contextId: { type: Schema.Types.ObjectId, ref: "Context", required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    version: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    content: { type: String, default: "" },
    type: { type: String, required: true },
    tags: { type: [String], default: [] },
    editedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    changeNote: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

contextVersionSchema.index({ contextId: 1, version: -1 }, { unique: true });

export const ContextVersion: Model<ContextVersionDoc> =
  (models.ContextVersion as Model<ContextVersionDoc>) ??
  model<ContextVersionDoc>("ContextVersion", contextVersionSchema);

export interface ContextRelationshipDoc {
  _id: Types.ObjectId;
  fromId: Types.ObjectId;
  toId: Types.ObjectId;
  type: (typeof EDGE_TYPES)[number];
  ownerId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  source: "user" | "ai_suggested";
  status: "confirmed" | "suggested" | "rejected";
  confidence: number | null;
  note: string | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const relationshipSchema = new Schema<ContextRelationshipDoc>(
  {
    fromId: { type: Schema.Types.ObjectId, ref: "Context", required: true, index: true },
    toId: { type: Schema.Types.ObjectId, ref: "Context", required: true, index: true },
    type: { type: String, enum: EDGE_TYPES, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    source: { type: String, enum: ["user", "ai_suggested"], default: "user" },
    status: { type: String, enum: ["confirmed", "suggested", "rejected"], default: "confirmed", index: true },
    confidence: { type: Number, default: null, min: 0, max: 1 },
    note: { type: String, default: null, maxlength: 500 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

relationshipSchema.index({ fromId: 1, toId: 1, type: 1 }, { unique: true });
relationshipSchema.index({ ownerId: 1, status: 1 });

export const ContextRelationship: Model<ContextRelationshipDoc> =
  (models.ContextRelationship as Model<ContextRelationshipDoc>) ??
  model<ContextRelationshipDoc>("ContextRelationship", relationshipSchema);
