# Security

## Authentication

- Passwords hashed with scrypt (unique salt per password).
- Sessions are random tokens; only a SHA-256 digest is stored. The raw token lives only in an
  HTTP-only, `SameSite=Lax`, `Secure`-in-production cookie.
- API keys (`ctx_live_`) and application tokens (`ctx_at_`) are stored as SHA-256 digests.
- Authorization codes are single-use and expire in 10 minutes; PKCE S256 is required.
- Integration credentials are encrypted at rest with AES-256-GCM keyed from `SESSION_SECRET`.

## Authorization

Deny by default, enforced server-side on every protected request through
`src/lib/services/context.ts` (`visibleContextFilter`, `assertContextAccess`). Tenant isolation is
tested (`tests/policy.test.ts`). Application tokens can never be treated as the resource owner.

## Input validation

All request bodies are validated with zod. ObjectIds are validated before use. NoSQL injection is
prevented by schema validation and typed Mongoose queries.

## Rate limiting

In-memory buckets per process. Multi-instance deployments must replace this with Redis; the
interface is unchanged.

## Headers

`next.config.ts` sets `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy` and a Content Security Policy.

## Audit

`ActivityLog` records actor, action, resource, status and request id. It never stores context content.

## Known gaps

- No email delivery, so verification/reset/invitation links are not sent automatically.
- No CSRF token beyond `SameSite` cookies and origin checks on mutations (`assertSameOrigin`).
- No penetration test or external audit has been performed. See `KNOWN_LIMITATIONS.md`.
- The first account registered in an empty database becomes an administrator (bootstrap).
