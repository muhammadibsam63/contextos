# Architecture

## Shape

Next.js 15 App Router. Server components fetch data directly through the service layer; client
components talk to the REST API through `src/lib/client/api.ts`. There is no separate backend
process.

```
src/
  app/                 routes (marketing, /app, /admin, /api)
  components/          ui, brand, marketing, app, admin
  lib/
    api/               actor resolution, errors, response, validation, rate limit
    auth/              scrypt passwords, DB sessions, session cookie
    services/          business logic (one module per domain)
    models/            Mongoose schemas and indexes
    ai/                provider abstraction + embeddings + retrieval glue
    crypto.ts          hashing, PKCE, AES-256-GCM
    db.ts              connection management
    domain.ts          constants, plan limits, scopes
```

## Engines

- Context Core (`src/lib/services/context.ts`) — CRUD, versioning, archive/restore, search.
- Context Graph (`src/lib/services/graph.ts`) — persisted relationships, React Flow rendering.
- Context Intelligence (`src/lib/services/intelligence.ts`, `retrieval.ts`) — authorized retrieval, grounded answers.
- Context Exchange (`src/lib/services/exchange.ts`, `permission.ts`) — OAuth 2.0-style authorization codes, tokens, consent, grants.
- Context Governance (`src/lib/services/permission.ts`, `audit.ts`, `organization.ts`) — policies, roles, audit.

## Request flow

1. `withApiHandler` wraps every route: connect DB, resolve actor, parse input, call service, serialize.
2. Actor resolution (`src/lib/api/actor.ts`) accepts a session cookie, an API key (`ctx_live_`) or an
   application token (`ctx_at_`), or an OAuth-style bearer. It never trusts client-supplied user ids.
3. Services enforce authorization with `visibleContextFilter` / `assertContextAccess` (deny by default).
4. Every protected mutation records an `ActivityLog` entry with actor, action, resource, status and request id.

## Authorization model

- Owner: full control over their records.
- Organization: members read organization-visible records based on role (viewer / member / admin / owner).
- Application: only records with an explicit, unexpired grant for that application, plus `context:read` scope.
- Admin: platform operators never read private context content; admin views are limited to metadata and counts.

## AI

Provider abstraction (`src/lib/ai/provider.ts`). Default is Basic mode: deterministic hashed embeddings and
local grounded answers, explicitly labelled "Basic mode" in the UI and in responses. OpenAI is
used when `AI_PROVIDER=openai` and `OPENAI_API_KEY` is set; OpenRouter when
`AI_PROVIDER=openrouter` and `OPENROUTER_API_KEY` is set. A selected provider without its key
falls back to Basic mode. Retrieval always runs the authorization
filter before ranking.

## Storage

Local disk in development, S3-compatible in production. Documents are validated by MIME type and size,
text is extracted for `txt`/`md`/`csv`/`json` directly, and for `pdf`/`docx` from their content streams / document XML.

## Motion and 3D

Three.js hero is loaded with `next/dynamic({ ssr: false })` and falls back to a static SVG on
WebGL failure or `prefers-reduced-motion`. Framer Motion handles route and component transitions.
