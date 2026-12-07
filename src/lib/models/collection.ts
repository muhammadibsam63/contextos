import { Schema, model, models, type Model, type Types } from "mongoose";

export interface CollectionDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  name: string;
  slug: string;
  description: string;
  contextIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const collectionSchema = new Schema<CollectionDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, lowercase: true, trim: true, maxlength: 140 },
    description: { type: String, default: "", maxlength: 1000 },
    contextIds: { type: [Schema.Types.ObjectId], ref: "Context", default: [] },
  },
  { timestamps: true },
);

collectionSchema.index({ userId: 1, slug: 1 }, { unique: true });
collectionSchema.index({ userId: 1, updatedAt: -1 });

export const Collection: Model<CollectionDoc> =
  (models.Collection as Model<CollectionDoc>) ?? model<CollectionDoc>("Collection", collectionSchema);
