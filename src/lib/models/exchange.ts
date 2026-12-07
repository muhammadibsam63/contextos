import { Schema, model, models, type Model, type Types } from "mongoose";
import { SCOPES } from "@/lib/domain";

/** A registered third-party application (the OAuth client). */
export interface ApplicationDoc {
  _id: Types.ObjectId;
  name: string;
  description: string;
  websiteUrl: string | null;
  ownerId: Types.ObjectId;
  organizationId: Types.ObjectId | null;
  clientId: string;
  clientSecretHash: string;
  redirectUris: string[];
  scopes: (typeof SCOPES)[number][];
  status: "active" | "disabled";
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<ApplicationDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 1000 },
    websiteUrl: { type: String, default: null },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    clientId: { type: String, required: true, unique: true, index: true },
    clientSecretHash: { type: String, required: true },
    redirectUris: { type: [String], default: [] },
    scopes: { type: [String], enum: SCOPES, default: [] },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
  },
  { timestamps: true },
);

export const Application: Model<ApplicationDoc> =
  (models.Application as Model<ApplicationDoc>) ?? model<ApplicationDoc>("Application", applicationSchema);

export interface AuthorizationCodeDoc {
  _id: Types.ObjectId;
  codeHash: string;
  applicationId: Types.ObjectId;
  userId: Types.ObjectId;
  scopes: string[];
  redirectUri: string;
  codeChallenge: string;
  codeChallengeMethod: "S256";
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

const authorizationCodeSchema = new Schema<AuthorizationCodeDoc>(
  {
    codeHash: { type: String, required: true, unique: true, index: true },
    applicationId: { type: Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    scopes: { type: [String], required: true },
    redirectUri: { type: String, required: true },
    codeChallenge: { type: String, required: true },
    codeChallengeMethod: { type: String, enum: ["S256"], default: "S256" },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

authorizationCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AuthorizationCode: Model<AuthorizationCodeDoc> =
  (models.AuthorizationCode as Model<AuthorizationCodeDoc>) ??
  model<AuthorizationCodeDoc>("AuthorizationCode", authorizationCodeSchema);

export interface AccessTokenDoc {
  _id: Types.ObjectId;
  tokenHash: string;
  applicationId: Types.ObjectId;
  userId: Types.ObjectId;
  scopes: string[];
  expiresAt: Date;
  revokedAt: Date | null;
  lastUsedAt: Date | null;
  createdAt: Date;
}

const accessTokenSchema = new Schema<AccessTokenDoc>(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    applicationId: { type: Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    scopes: { type: [String], required: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    lastUsedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

accessTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AccessToken: Model<AccessTokenDoc> =
  (models.AccessToken as Model<AccessTokenDoc>) ?? model<AccessTokenDoc>("AccessToken", accessTokenSchema);

export interface ConsentDoc {
  _id: Types.ObjectId;
  applicationId: Types.ObjectId;
  userId: Types.ObjectId;
  scopes: string[];
  grantedAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const consentSchema = new Schema<ConsentDoc>(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    scopes: { type: [String], required: true },
    grantedAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

consentSchema.index({ applicationId: 1, userId: 1, revokedAt: 1 });

export const Consent: Model<ConsentDoc> =
  (models.Consent as Model<ConsentDoc>) ?? model<ConsentDoc>("Consent", consentSchema);

/** Explicit per-resource grants that narrow what an application may read. */
export interface PermissionDoc {
  _id: Types.ObjectId;
  resourceType: "context" | "document";
  resourceId: Types.ObjectId;
  subjectType: "user" | "organization" | "application";
  subjectId: Types.ObjectId;
  actions: ("read" | "write")[];
  organizationId: Types.ObjectId | null;
  grantedBy: Types.ObjectId;
  expiresAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const permissionSchema = new Schema<PermissionDoc>(
  {
    resourceType: { type: String, enum: ["context", "document"], required: true },
    resourceId: { type: Schema.Types.ObjectId, required: true, index: true },
    subjectType: { type: String, enum: ["user", "organization", "application"], required: true },
    subjectId: { type: Schema.Types.ObjectId, required: true, index: true },
    actions: { type: [String], enum: ["read", "write"], default: ["read"] },
    organizationId: { type: Schema.Types.ObjectId, default: null, index: true },
    grantedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

permissionSchema.index({ resourceType: 1, resourceId: 1, subjectType: 1, subjectId: 1 }, { unique: true });

export const Permission: Model<PermissionDoc> =
  (models.Permission as Model<PermissionDoc>) ?? model<PermissionDoc>("Permission", permissionSchema);
