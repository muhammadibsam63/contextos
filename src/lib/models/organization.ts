import { Schema, model, models, type Model, type Types } from "mongoose";
import { ORG_ROLES, PLANS } from "@/lib/domain";

export interface OrganizationDoc {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  ownerId: Types.ObjectId;
  plan: (typeof PLANS)[number];
  settings: { allowExternalSharing: boolean; requireConsentForExchange: boolean };
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<OrganizationDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    plan: { type: String, enum: PLANS, default: "free" },
    settings: {
      allowExternalSharing: { type: Boolean, default: false },
      requireConsentForExchange: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

export const Organization: Model<OrganizationDoc> =
  (models.Organization as Model<OrganizationDoc>) ?? model<OrganizationDoc>("Organization", organizationSchema);

export interface MembershipDoc {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
  userId: Types.ObjectId;
  role: (typeof ORG_ROLES)[number];
  invitedBy: Types.ObjectId | null;
  status: "active" | "invited" | "removed";
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<MembershipDoc>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ORG_ROLES, required: true, default: "member" },
    invitedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    status: { type: String, enum: ["active", "invited", "removed"], default: "active" },
  },
  { timestamps: true },
);

membershipSchema.index({ organizationId: 1, userId: 1 }, { unique: true });

export const Membership: Model<MembershipDoc> =
  (models.Membership as Model<MembershipDoc>) ?? model<MembershipDoc>("Membership", membershipSchema);
