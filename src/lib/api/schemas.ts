import { z } from "zod";
import { CONTEXT_TYPES, EDGE_TYPES, SCOPES, VISIBILITIES } from "@/lib/domain";

const objectId = z.string().regex(/^[a-f0-9]{24}$/, "Expected a 24 character hex id");

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address").max(320);

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(200, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(200),
});

export const contextCreateSchema = z.object({
  title: z.string().trim().min(1, "A title is required").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  content: z.string().max(200_000).optional().default(""),
  type: z.enum(CONTEXT_TYPES).default("personal"),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
  visibility: z.enum(VISIBILITIES).default("private"),
  organizationId: objectId.nullish(),
});

export const contextUpdateSchema = contextCreateSchema
  .partial()
  .extend({ status: z.enum(["active", "archived"]).optional(), changeNote: z.string().max(280).optional() });

export const contextQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  type: z.enum(CONTEXT_TYPES).optional(),
  status: z.enum(["active", "archived", "all"]).optional().default("active"),
  tag: z.string().trim().max(40).optional(),
  visibility: z.enum(VISIBILITIES).optional(),
  sort: z.enum(["updated", "created", "title"]).optional().default("updated"),
  page: z.coerce.number().int().min(1).max(10_000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(12),
});

export const searchSchema = z.object({
  query: z.string().trim().min(1, "Enter a search query").max(500),
  mode: z.enum(["hybrid", "keyword", "semantic"]).optional().default("hybrid"),
  limit: z.coerce.number().int().min(1).max(25).optional().default(8),
  types: z.array(z.enum(CONTEXT_TYPES)).optional(),
});

export const querySchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Enter a question")
    .max(2000, "Keep the question under 2,000 characters"),
  limit: z.coerce.number().int().min(1).max(12).optional().default(5),
  conversationId: objectId.optional(),
});

export const relationshipCreateSchema = z.object({
  fromId: objectId,
  toId: objectId,
  type: z.enum(EDGE_TYPES).default("RELATED_TO"),
  note: z.string().max(500).optional(),
});

export const apiKeyCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  scopes: z.array(z.enum(SCOPES)).min(1, "Select at least one scope"),
  expiresInDays: z.coerce.number().int().min(1).max(365).optional(),
});

export const applicationCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(""),
  websiteUrl: z.string().url().max(500).optional().or(z.literal("")),
  redirectUris: z.array(z.string().url().max(500)).min(1, "At least one redirect URI is required"),
  scopes: z.array(z.enum(SCOPES)).min(1, "Select at least one scope"),
});

export const exchangeRequestSchema = z.object({
  contextIds: z.array(objectId).optional(),
  types: z.array(z.enum(CONTEXT_TYPES)).optional(),
  tags: z.array(z.string().max(40)).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const organizationCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
});

export const organizationInviteSchema = z.object({
  email: emailSchema,
  role: z.enum(["admin", "member", "viewer"]).default("member"),
});

export const consentDecisionSchema = z.object({
  applicationId: objectId,
  scopes: z.array(z.enum(SCOPES)),
  contextIds: z.array(objectId).max(200).default([]),
  decision: z.enum(["approve", "deny"]),
});

export const integrationConnectSchema = z.object({
  provider: z.enum(["github", "rest", "webhook"]),
  name: z.string().trim().min(2).max(120),
  token: z.string().trim().min(8).max(500),
  endpoint: z.string().url().max(500).optional(),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  markOnboarded: z.boolean().optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: passwordSchema,
});
