# Database

MongoDB with Mongoose 8. All collections use strict schemas and timestamps.

## Models

User, Session, Organization, Membership, Context, ContextVersion, ContextRelationship,
Document, Integration, Application, OAuthClient (embedded in Application), Permission (grant),
Consent, APIKey, ActivityLog, AIConversation, AIMessage, Webhook, Notification, Subscription,
UsageRecord, Collection.

## Onboarding state

`User` carries `onboardedAt`, `onboardingStep` (0–8), `workspaceName`, `useCase` and
`defaultVisibility` (`private` | `organization`). `onboardingStep` is written by every onboarding
`PATCH`; `onboardedAt` and `onboardingStep: 8` are only written by the final `POST`. Starting a
workspace creates an `Organization` plus an owner `Membership`, so onboarding never leaves a
half-created tenant behind: the check is idempotent on existing active memberships.

## Tenancy

Every context record carries `ownerId` and an optional `organizationId`. Visibility is one of
`private`, `organization` or `exchange`. The visibility filter (`src/lib/services/context.ts`)
is the single source of truth and is reused by pages, API routes and retrieval.

## Indexes

Declared on the schemas (unique on email, compound on owner+status, text index on contexts, etc.).
Mongoose builds them on first use in development. Production operators should pre-build indexes
with `db.collection.createIndex` or an equivalent migration before serving traffic.

## Collections

`Collection` stores `userId`, name/slug (unique per user), description and an array of context ids.
Membership writes re-run the visibility filter, so a collection can never reference a record the
owner cannot read. Deleting a collection never deletes its records.

## Versioning

`ContextVersion` stores an immutable snapshot per change. Restoring an earlier version writes a
new version rather than mutating history.

## Connection

`src/lib/db.ts` caches a single connection per process, reconnects on failure and exposes
`dbHealth()` for the `/api/health` endpoint and the admin system page.

## Local development

`npm run dev:db` starts a real `mongod` (mongodb-memory-server is only used by the test suite) on
`127.0.0.1:27017` with a persistent `.data/mongo` directory.
