# CONTEXTOS®

Universal, permission-controlled context infrastructure. A Next.js 15 application backed by MongoDB
that lets people and authorized applications store, search, graph, and exchange context with
deny-by-default authorization.

## Status

`npm run lint`, `npx tsc --noEmit`, `npm test` (42 tests) and `npm run build` all pass. The app is
running locally on `http://127.0.0.1:3000` against a real MongoDB instance. See
`PROJECT_STATUS.md` and `KNOWN_LIMITATIONS.md`.

## Stack

- Next.js 15.5 App Router, React 19, TypeScript (strict, `noUncheckedIndexedAccess`)
- Tailwind CSS v4 with `@theme` design tokens (black + lime)
- MongoDB via Mongoose 8, real mongod in development (mongodb-memory-server for tests)
- zod, framer-motion, three.js, @xyflow/react, geist, lucide-react
- Vitest (42 tests), ESLint flat config

## Quick start

```bash
npm install
npm run dev:db        # starts a real mongod on 127.0.0.1:27017 with .data/mongo
cp .env.example .env.local   # edit SESSION_SECRET etc.
npm run dev           # http://127.0.0.1:3000
```

In a second terminal, optionally seed a demo workspace:

```bash
node scripts/seed.mjs
# signs in with SEED_EMAIL / SEED_PASSWORD from .env.local
# (defaults to demo@contextos.local / contextos-demo-2026 when unset)
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run dev:db` | Local real mongod (persistent `.data/mongo`) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (real MongoDB) |
| `npm run seed` | Seed a demo workspace through the public API |
| `npm run reset-password` | Operator password reset |

## Route groups

- Marketing: `/`, `/product`, `/platform`, `/solutions`, `/developers`, `/documentation`, `/pricing`, `/security`, `/about`, `/contact`, `/login`, `/register`, `/forgot-password`, `/privacy`, `/terms`
- Application: `/app` and 15 sub-routes (contexts, graph, knowledge, intelligence, exchange, integrations, developers, api-keys, permissions, activity, organizations, billing, settings)
- Administration: `/admin` and 8 sub-routes (users, organizations, usage, integrations, security, audit, system, settings)

## Documentation

- `ARCHITECTURE.md` — system design and service layering
- `DATABASE.md` — models, indexes, tenancy
- `API.md` — endpoint reference and response shapes
- `SECURITY.md` — authentication, authorization, threat model
- `DEPLOYMENT.md` — environment and deployment guidance
- `PROJECT_STATUS.md` — what is implemented and verified
- `KNOWN_LIMITATIONS.md` — what is not implemented and why
