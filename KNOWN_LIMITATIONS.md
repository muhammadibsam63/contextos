# Known limitations

- **No encoded hero video ships with the repository.** `CinematicBackground` still contains a real
  `<video>` path (poster + WebM/MP4 sources, visibility-paused playback), now gated behind
  `NEXT_PUBLIC_HERO_VIDEO=1` so no request is made (and no console 404 is logged) until an owner
  publishes an asset. The hero renders the generated poster, the Canvas 2D atmosphere and the WebGL
  planetary system instead. This is the fallback the brief allows, not the video itself.
- **Iconography is fully migrated on the marketing surface, partially elsewhere.** Every marketing
  component, mega menu, footer and homepage section now uses Font Awesome; the signed-in app, admin and
  auth screens still use Lucide. No component mixes the two sets, and the brand icons are imported for
  the icon kit but are not linked as social profiles because no official accounts are published.
- **The custom cursor is desktop-only.** It is suppressed for coarse pointers and for visitors who
  prefer reduced motion. On fine pointers it hides the native arrow to avoid a doubled cursor, but
  text fields, selects and contenteditable areas keep the native caret cursor, and the layer is
  pointer-events-none so every control stays clickable. It is mounted on the marketing layout, so
  auth and signed-in routes keep the plain native cursor. The 3D universe is decorative and has an
  SVG fallback; its node labels are inspected through the built-in overlaid panel, not a separate page.
- **Animation states were not observed live in the QA browser.** The configured headless preview pauses
  animations and timers, so scroll-triggered reveals and GSAP scrub states were verified only as static
  frames. Build, type, lint and route checks passed; a human scroll-through is still the right final check.
- **Email delivery is not implemented.** Registration, password reset and invitations do not send email;
  the CLI `npm run reset-password` is the supported recovery path. Do not claim email verification works.
- **PDF/DOCX extraction is built in but basic.** Text is extracted from PDF content streams and
  DOCX `word/document.xml` without external services. Scanned/image-only PDFs still need OCR and
  are recorded as `failed` with an explanatory error rather than silently stored empty.
- **Billing is not wired to a provider.** Plans and limits exist; upgrades are disabled unless
  `BILLING_PROVIDER` is configured and a verified webhook is implemented.
- **Rate limiting is per-process.** Multi-instance deployments need Redis.
- **Atlas Vector Search is optional.** Without `ATLAS_VECTOR_INDEX`, ranking uses in-application cosine
  similarity over stored embeddings.
- **AI defaults to Basic mode.** Answers are composed locally from authorized records and labelled
  "Basic mode" in the UI. Set `AI_PROVIDER=openai` + `OPENAI_API_KEY`, or
  `AI_PROVIDER=openrouter` + `OPENROUTER_API_KEY`, for full AI answers. A selected provider
  without its key falls back to Basic mode instead of failing.
- **AI answers are not streamed.** `POST /api/v1/query` returns one completed answer; the Intelligence
  UI shows a pending state until it arrives. The OpenAI adapter is a standard non-streaming
  `chat/completions` call with a 30s abort timeout and provider usage metering.
- **Object storage defaults to local disk.** Set `STORAGE_DRIVER=s3` for production. The current Vercel
  deployment uses the local driver, and its filesystem is ephemeral, so uploaded documents are not durable
  there until an S3-compatible bucket is configured.
- **Playwright coverage is smoke-level** (4 tests: homepage, health, auth redirect, login flow). Broader
  route-level E2E is not implemented; the 48 unit/integration tests plus a 44-check live HTTP
  verification cover the critical flows instead.
- **No external security audit or penetration test** has been performed.
- **First registered user becomes admin** (bootstrap). Restrict registration in production or seed an
  admin before opening registration.
- **No background job queue** is used; document processing and embeddings are synchronous.
- **Webhook delivery is synchronous with no retry queue.** Endpoints and secrets are real, signed and
  revocable, but a failed delivery is counted, not retried.
- **Onboarding progress is saved per step, not per keystroke.** A reload resumes at the last completed
  step; text typed into the current, unsubmitted step is not persisted.
- **No federated or Google sign-in.** `/auth/callback` redirects to password sign-in with a notice;
  no OAuth identity provider is configured.
- **Custom domains, multi-region and SSO** are out of scope for this release.
- **Real-time collaboration** is not implemented.
