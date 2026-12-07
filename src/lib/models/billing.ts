import { Schema, model, models, type Model, type Types } from "mongoose";
import { PLANS } from "@/lib/domain";

export interface SubscriptionDoc {
  _id: Types.ObjectId;
  subjectType: "user" | "organization";
  subjectId: Types.ObjectId;
  plan: (typeof PLANS)[number];
  status: "active" | "canceled" | "past_due" | "incomplete";
  provider: "none" | "stripe";
  providerCustomerId: string | null;
  providerSubscriptionId: string | null;
  currentPeriodEnd: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<SubscriptionDoc>(
  {
    subjectType: { type: String, enum: ["user", "organization"], required: true },
    subjectId: { type: Schema.Types.ObjectId, required: true, index: true },
    plan: { type: String, enum: PLANS, default: "free" },
    status: { type: String, enum: ["active", "canceled", "past_due", "incomplete"], default: "active" },
    provider: { type: String, enum: ["none", "stripe"], default: "none" },
    providerCustomerId: { type: String, default: null },
    providerSubscriptionId: { type: String, default: null },
    currentPeriodEnd: { type: Date, default: null },
  },
  { timestamps: true },
);

subscriptionSchema.index({ subjectType: 1, subjectId: 1 }, { unique: true });

export const Subscription: Model<SubscriptionDoc> =
  (models.Subscription as Model<SubscriptionDoc>) ?? model<SubscriptionDoc>("Subscription", subscriptionSchema);
