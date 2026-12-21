# Deployment

## Environment

Copy `.env.example` to `.env.local` (or set the variables in the hosting platform). Required in
production: `MONGODB_URI`, `SESSION_SECRET` (>= 32 bytes), `NEXT_PUBLIC_APP_URL`/`APP_URL`.
For AI in production set `AI_PROVIDER=openai` + `OPENAI_API_KEY`, or `AI_PROVIDER=openrouter` + `OPENROUTER_API_KEY`. Without a key the app answers in Basic mode from authorized records. For storage beyond local disk
set `STORAGE_DRIVER=s3` and the S3 variables. Billing is disabled unless `BILLING_PROVIDER` is set.

## Build and run

```bash
npm ci
npm run build
npm run start
```

## Database

Provision a MongoDB Atlas cluster. Run index creation before serving traffic (Mongoose creates
indexes on first use in development; production should pre-build them).

## Health

`GET /api/health` returns `{ status, database, ai, checks }` and is suitable for load-balancer
probes.

## Notes

- Do not commit `.env.local` or anything under `.data/`.
- Rate limiting is per-process; use a shared store for multi-instance deployments.
- No background worker is required for the current feature set.
- No certification or compliance claim is made for this deployment.
