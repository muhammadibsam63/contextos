import { Schema, model, models, type Model, type Types } from "mongoose";

export interface APIKeyDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  name: string;
  prefix: string;
  keyHash: string;
  scopes: string[];
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const apiKeySchema = new Schema<APIKeyDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    name: { type: String, required: true, maxlength: 80 },
    prefix: { type: String, required: true, index: true },
    keyHash: { type: String, required: true, unique: true, index: true },
    scopes: { type: [String], default: [] },
    lastUsedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const APIKey: Model<APIKeyDoc> =
  (models.APIKey as Model<APIKeyDoc>) ?? model<APIKeyDoc>("APIKey", apiKeySchema);
