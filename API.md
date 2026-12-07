# API

All application endpoints are under `/api/v1` and `/api/oauth`. Responses are JSON of the form
`{ ok, data, meta }` (or `{ ok: false, error: { code, message, details } }` on failure). OAuth
token and revoke responses are raw OAuth shapes by spec.

## Authentication

- `POST /api/auth/register` `{ name, email, password }`
- `POST /api/auth/login` `{ email, password }`
- `POST /api/auth/logout`
- `GET /api/auth/session`

Sessions are HTTP-only cookies (`ctx_session`). API keys (`ctx_live_...`) and application tokens
(`ctx_at_...`) are passed as `Authorization: Bearer`.

## Contexts

- `POST /api/v1/contexts`
- `GET /api/v1/contexts?q=&type=&status=&tag=&sort=&page=&pageSize=`
- `GET /api/v1/contexts/:id`
- `PATCH /api/v1/contexts/:id`
- `DELETE /api/v1/contexts/:id`
- `GET /api/v1/contexts/:id/versions`
- `POST /api/v1/contexts/:id/versions/:version/restore`

## Search and intelligence

- `POST /api/v1/search` `{ query, limit }`
- `POST /api/v1/query` `{ question }`
- `POST /api/v1/intelligence/summarize` `{ contextId }`
- `POST /api/v1/intelligence/suggest` `{ contextId }`

## Graph

- `GET /api/v1/graph`
- `POST /api/v1/relationships` `{ fromId, toId, type }`
- `DELETE /api/v1/relationships/:id`

## Exchange

- `POST /api/v1/applications` register an application
- `GET /api/v1/applications`
- `POST /api/oauth/authorize` (page) / `POST /api/oauth/approve` consent decision
- `POST /api/oauth/token` authorization_code grant
- `POST /api/v1/exchange/request` application token → granted records only
- `POST /api/oauth/revoke`

## API keys

- `POST /api/v1/api-keys` `{ name, scopes, expiresInDays? }`
- `GET /api/v1/api-keys`
- `DELETE /api/v1/api-keys/:id`

## Collections

- `GET /api/v1/collections` — collections owned by the caller
- `POST /api/v1/collections` `{ name, description?, contextIds? }` — every id is checked against the
  caller's visible records; an invisible id rejects the whole request with 403
- `PATCH /api/v1/collections/:id` `{ name?, description?, contextIds? }`
- `DELETE /api/v1/collections/:id`

## Notifications

- `GET /api/v1/notifications` — newest 100 plus an unread count
- `PATCH /api/v1/notifications` — mark every unread notification read
- `PATCH /api/v1/notifications/:id` `{ read }` — toggle one notification

## Webhooks

- `GET /api/v1/webhooks`
- `POST /api/v1/webhooks` `{ applicationId, url, events }` — https only; returns the signing secret
  once and stores only its digest
- `PATCH /api/v1/webhooks/:id` `{ active }`
- `DELETE /api/v1/webhooks/:id`

## Onboarding

- `PATCH /api/v1/onboarding` `{ step?, name?, workspaceName?, useCase?, defaultVisibility? }` —
  saves progress and returns the caller's workspace; creates the organization (with owner membership)
  the first time a `workspaceName` is supplied. Never sets `onboardedAt`.
- `POST /api/v1/onboarding` `{ name?, workspaceName?, useCase?, defaultVisibility?, firstContext?,
  secondContext?, relationshipType?, createApiKey? }` — completes onboarding. Writes `onboardedAt` and
  `onboardingStep: 8`, creates the first (and optional second) context record with the chosen
  visibility, links the two with a confirmed relationship when both exist, and optionally issues a
  scoped read-only API key whose secret is returned exactly once (`apiKey.secret`).

## Other

- `GET /api/v1/activity`
- `GET /api/v1/organizations`, `POST`, members management
- `GET /api/v1/integrations`, `POST`, `PATCH`, `DELETE`
- `GET /api/v1/documents`, `POST` (multipart), `DELETE`, `POST /api/v1/documents/:id/to-context`
- `GET /api/v1/permissions/:id`, `DELETE`
- `GET /api/v1/profile`, `PATCH`
- `POST /api/v1/billing/checkout`
- `GET /api/health`

## Scopes

`context:read`, `context:write`, `search:read`, `graph:read`, `activity:read`,
`exchange:request`, `intelligence:use`.
