import { Schema, model, models, type Model, type Types } from "mongoose";

export interface DocumentDoc {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  contextId: Types.ObjectId | null;
  filename: string;
  mimeType: string;
  size: number;
  checksum: string;
  storageDriver: "local" | "s3";
  storageKey: string;
  status: "uploaded" | "processed" | "failed";
  extractedText: string;
  error: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<DocumentDoc>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    contextId: { type: Schema.Types.ObjectId, ref: "Context", default: null, index: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    checksum: { type: String, required: true },
    storageDriver: { type: String, enum: ["local", "s3"], default: "local" },
    storageKey: { type: String, required: true },
    status: { type: String, enum: ["uploaded", "processed", "failed"], default: "uploaded", index: true },
    extractedText: { type: String, default: "", maxlength: 1_000_000 },
    error: { type: String, default: null },
  },
  { timestamps: true },
);

documentSchema.index({ ownerId: 1, createdAt: -1 });

export const Document: Model<DocumentDoc> =
  (models.Document as Model<DocumentDoc>) ?? model<DocumentDoc>("Document", documentSchema);
