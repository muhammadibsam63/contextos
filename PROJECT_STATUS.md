# Project status

## Verification (latest run)

- `npm run lint` — pass (0 errors; 1 advisory warning about the Google Fonts `<link>` in the App Router
  layout).
- `npx tsc --noEmit` — pass (strict, `noUncheckedIndexedAccess`).
- `npm test` — 42 tests pass (auth/crypto, context CRUD/versioning, policy/tenancy, exchange, API keys,
  retrieval, intelligence, documents).
- `npm run build` — pass (all routes compiled).
- Live end-to-end verification (`node .data/verify.mjs`) — 44/44 checks pass against the running server.
- Playwright E2E (`npx playwright test`) — 4/4 smoke tests pass (homepage, health, auth redirect, login flow).
- Onboarding flow check (`node .data/onboarding-check.mjs`, gitignored) — 18/18 checks pass against the
  running server: registration, PATCH progress persisted in MongoDB (`onboardingStep`, `workspaceName`,
  owner membership), finish creating both records plus a confirmed graph edge, `onboardedAt` and step 8
  written, and the issued API key authenticating a `Bearer` request.
- New-surface verification (`bash .data/check-new.sh`, gitignored) — 20 route checks plus collection
  create/delete, notification read, webhook create/delete and search all pass against a signed-in session.

## Phases

- Phase 1 (Foundation) — complete: architecture, design system, auth, MongoDB, dashboard.
- Phase 2 (Core product) — complete: context CRUD, search/filter, versioning, graph, activity.
- Phase 3 (Intelligence) — complete with the mock provider; OpenAI path implemented and gated on configuration.
- Phase 4 (Security & exchange) — complete: permission engine, consent, application registration, scoped tokens, revocation, audit.
- Phase 5 (Advanced platform) — complete: documents (text formats), integrations, organizations, developer portal, admin center.
- Phase 6 (Production) — partial: security testing, automated tests and Playwright smoke E2E done. A Vercel
  production deployment is live at https://contextos-six.vercel.app, backed by a MongoDB Atlas cluster
  (database `contextos`, credentials only in Vercel environment variables). Object storage still uses the
  local driver, so document uploads are not durable on serverless (see limitations).
- Phase 7 (Cinematic identity) — complete: warm cinematic palette rebrand, full-bleed hero engine,
  GSAP scroll story, mega-menu navigation, `/resources`, 8-step onboarding with persisted progress.
- Phase 8 (PROJECT OMEGA) — complete: a second visual pass over the whole marketing surface — a
  multi-family type system, a new WebGL planetary universe, a rebuilt hero, four reinvented story acts,
  redesigned section compositions, Font Awesome throughout the marketing site, a signature footer and
  a refined navbar. Application/auth surfaces are unchanged and keep their existing behaviour.

## PROJECT OMEGA pass

- **Typography art direction** — `src/app/layout.tsx` loads Clash Display, Satoshi and General Sans from
  Fontshare, plus Instrument Serif, Bodoni Moda, Playfair Display, Space Grotesk, Syne, Inter and
  JetBrains Mono from Google Fonts. `globals.css` maps them onto `--font-display`, `--font-body`,
  `--font-editorial`, `--font-alt` and `--font-mono`, with `.statement`, `.editorial-italic`,
  `.text-metal`, `.text-outline`, `.tag-line` and `.background-numeral` utilities. Headlines mix display
  sans with oversized italic serif; body copy stays Inter for readability.
- **WebGL universe** — `src/components/marketing/context-universe.tsx` was rebuilt as a metallic core
  with three layered orbital rings, eight selectable satellites, floating wireframe shards, a warm
  particle field, four lights and a radial glow sprite. It pauses offscreen, renders a single frame
  under reduced motion, caps device pixel ratio, ships fewer particles for coarse pointers and falls
  back to an SVG system when WebGL is unavailable. Renderer sizing uses `updateStyle=false` so the
  canvas never contributes fixed pixels to layout.
- **Hero** — full-bleed instrument design: index rail, three-line mixed-font statement, magnetic CTAs,
  edge annotations (2xl only), orbit decoration, the 3D system, a three-part capability strip and a
  scroll cue. Lines use masked word/line reveals that respect reduced motion.
- **Story** — Act I is now an oversized editorial statement with an animated fragment stack and a
  marquee; Act II pairs a rebuilt orbital diagram with Font Awesome mechanisms; Act III is a numbered
  horizontal engine ledger; Act IV is a photographic closing band with the primary CTAs.
- **Sections** — each homepage section has its own composition: bento engines with a feature tile,
  framed live-graph instrument, protocol timeline, terminal plus endpoint index, policy ledger,
  staggered use-case cards, mechanism grid, editorial pricing and an orbital final CTA.
- **Navigation & footer** — the navbar carries numbered links, Font Awesome mega-menu entries, a
  metallic active rule and a wrapped CTA so it no longer wraps at 1440px. The footer is a closing
  scene: editorial statement, oversized `CONTEXTOS` wordmark, four navigation columns, security status,
  legal links and a functional back-to-top control. No social profiles are linked because none exist.
- **Micro-interactions** — magnetic buttons, cards with pointer tilt support, animated link underlines,
  a desktop-only ember cursor, a scroll-progress rail, hover-intent mega menus, and reduced-motion
  fallbacks throughout. No control is decorative-only: every button and link
  points at an existing route.
- **Cursor engine** — `src/components/marketing/custom-cursor.tsx` writes both layers synchronously
  from real `pointermove` viewport coordinates (no animation-frame loop owns the position), so
  scrolling, resizing, route changes and throttled frames cannot leave the ring stuck at a fixed
  point. Scale/state transitions are CSS on an inner element, and the native cursor is hidden only
  after a real pointer position is received, with the native caret kept inside form fields.
- **Verification** — visual QA was performed with local browser screenshots at 1440×900 and 390×844.
  Mobile horizontal overflow caused by the WebGL canvas was found and fixed during that pass. The
  headless browser pauses timers, so scroll-triggered GSAP/Framer Motion states were not observed as
  motion; reduced-motion and static layouts were checked.

## Cinematic identity pass

- **Palette** — the token system in `src/app/globals.css` was rewritten to the warm cinematic set
  (obsidian `#090909`, charcoal `#151211`, orange `#FF5722`, sunset/coral/pink/magenta/purple,
  gold/champagne, warm white `#FFF7EF`). No blue or cyan remains in the design tokens or components.
  Token names (`accent`, `surface`, `border`, …) were preserved so all ~70 pages re-skin in place.
- **Hero video engine** — `src/components/marketing/cinematic-background.tsx` renders a generated
  poster image plus a Canvas 2D cinematic universe (orbital rings, particles, warm glows) as the
  always-available visual. It probes for `/media/hero/contextos-hero.webm` (then `.mp4`) with a silent
  `HEAD` request and mounts a real `<video>` only when an encoded asset exists. Playback pauses when
  the tab is hidden or the hero leaves the viewport, and the whole animation falls back to the static
  poster under `prefers-reduced-motion`. No video file ships with the repository (see limitations).
- **Navigation** — `src/components/marketing/site-header.tsx` has hover-intent mega menus with grouped
  columns, keyboard-reachable links, a full-screen mobile menu and a gradient CTA.
- **Scroll story** — `src/components/marketing/cinematic-story.tsx` uses GSAP + ScrollTrigger for four
  acts: fragmented panels, an SVG context-layer path draw, the five engines, and a future band over the
  generated `flow.jpg` artwork. Reduced-motion users get the static composition.
- **Iconography** — Font Awesome (free-solid) is adopted in the hero, scroll story and navigation via
  `src/components/ui/fa.tsx`. The existing application surfaces still use Lucide; both sets render at
  the same optical size and are not mixed inside a single component.

## Onboarding

`/onboarding` is an eight-step flow: welcome, profile, workspace, use case, first context, graph,
applications, permissions. Advancing a step issues `PATCH /api/v1/onboarding`, which persists
`onboardingStep` (plus any profile/workspace/use-case/visibility values) so a reload resumes where the
user stopped. Finishing issues `POST /api/v1/onboarding`, which:

- creates the user's organization (and owner membership) once when a workspace name is given,
- writes `onboardedAt`, `onboardingStep: 8`, `workspaceName`, `useCase` and `defaultVisibility`,
- creates the optional first context record with the chosen default visibility,
- optionally creates a second record and a real confirmed graph relationship between the two,
- optionally issues a scoped read-only API key, shown exactly once on the completion screen.

If no workspace exists, the “Workspace” visibility choice is disabled before submission and any
organization visibility is downgraded to private server-side rather than failing.

## Route coverage

62 pages and 43 API route handlers are compiled. Marketing includes `/integrations`, `/resources` and
the `/developers/{docs,api,playground,keys,webhooks}` set; the application includes collections,
search, history, notifications, webhooks, analytics, profile, team and help; admin keeps its nine
modules. Auth adds `/signup` (alias of `/register`), `/onboarding`, `/verify-email`,
`/reset-password` and `/auth/callback`.

Loading skeletons and error/not-found boundaries are wired. Verified by HTTP in the live checks.
