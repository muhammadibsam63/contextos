import { Schema, model, models, type Model, type Types } from "mongoose";
import { ACTIVITY_ACTIONS } from "@/lib/domain";

export interface ActivityLogDoc {
  _id: Types.ObjectId;
  actorType: "user" | "application" | "system";
  actorId: Types.ObjectId | null;
  actorLabel: string | null;
  organizationId: Types.ObjectId | null;
  action: (typeof ACTIVITY_ACTIONS)[number];
  resourceType: string | null;
  resourceId: string | null;
  status: "success" | "denied" | "failure";
  metadata: Record<string, unknown>;
  ip: string | null;
  userAgent: string | null;
  requestId: string | null;
  createdAt: Date;
}

const activitySchema = new Schema<ActivityLogDoc>(
  {
    actorType: { type: String, enum: ["user", "application", "system"], required: true },
    actorId: { type: Schema.Types.ObjectId, default: null, index: true },
    actorLabel: { type: String, default: null },
    organizationId: { type: Schema.Types.ObjectId, default: null, index: true },
    action: { type: String, enum: ACTIVITY_ACTIONS, required: true, index: true },
    resourceType: { type: String, default: null },
    resourceId: { type: String, default: null },
    status: { type: String, enum: ["success", "denied", "failure"], default: "success" },
    metadata: { type: Schema.Types.Mixed, default: {} },
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
    requestId: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ actorId: 1, createdAt: -1 });
activitySchema.index({ organizationId: 1, createdAt: -1 });
activitySchema.index({ action: 1, createdAt: -1 });

export const ActivityLog: Model<ActivityLogDoc> =
  (models.ActivityLog as Model<ActivityLogDoc>) ?? model<ActivityLogDoc>("ActivityLog", activitySchema);

export interface NotificationDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: "security" | "system" | "exchange" | "billing";
  title: string;
  body: string;
  href: string | null;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<NotificationDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["security", "system", "exchange", "billing"], required: true },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    href: { type: String, default: null },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification: Model<NotificationDoc> =
  (models.Notification as Model<NotificationDoc>) ?? model<NotificationDoc>("Notification", notificationSchema);
