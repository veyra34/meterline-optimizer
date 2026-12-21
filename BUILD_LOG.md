# Build Log

## Day 1
2026-12-16
**Hours worked:** 2
**Shipped today:** Initialized Next.js TypeScript repository planning, configured Vitest and GitHub Actions CI scaffolding, and drafted the 18-model catalog structure.
**Learned:** Separating deterministic cost calculation from LLM intake early keeps schema validation clean and prevents double-counting optimization levers.
**Stuck on:** Collecting verified December 2026 per-1M token and cache pricing across all 6 required providers.
**Tomorrow:** Implement `src/data/models.ts`, `src/lib/cost-engine.ts`, and initial unit tests.

## Day 2
2026-12-17
**Hours worked:** 5
**Shipped today:** Committed Next.js baseline (`f5d9af6`), CI workflow (`c17fa07`), and the full 18-model catalog, `src/types/workload.ts`, dual-pass `src/lib/cost-engine.ts`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and 6 `cost-engine.test.ts` unit tests (`8a2e6a7`).
**Learned:** Running two explicit passes (`primary` same-provider vs. `crossProvider`) prevents exaggerating savings that would require SDK rewrites and prompt re-tuning.
**Stuck on:** Verifying exact cache-read and batch discount edge cases for DeepSeek (`0%` standard batch discount).
**Tomorrow:** Build the Gemini plain-English `/api/parse` route, Zod schema validation, and per-IP rate limiting.

## Day 3
2026-12-18
**Hours worked:** 7
**Shipped today:** Built `/api/parse` (`src/app/api/parse/route.ts`), `src/lib/intake-schema.ts`, `src/lib/rate-limit.ts`, and `tests/intake-schema.test.ts` (`60c7d46`). Implemented and then rebuilt Phase 4 into a Blackbox-inspired split-pane workspace (`WorkspaceShell.tsx`, `IntakeBar.tsx`, `WorkloadCard.tsx`, `ResultsReport.tsx`, `src/lib/format.ts`, `tests/format.test.ts`) using the Mocha/Earthy Stone palette (`edaa761`).
**Learned:** On Windows, Turbopack child-process PostCSS evaluation hit `EACCES` loopback errors until switching `next.config.ts` to `experimental.turbopackPluginRuntimeStrategy: "workerThreads"`, and replacing a marketing landing layout with a tool-first split pane made the live calculation loop far clearer.
**Stuck on:** Next.js 16 `cacheComponents` and React 19 `react-hooks/set-state-in-effect` ESLint rules when wiring `localStorage` and Recharts client hydration.
**Tomorrow:** Add Neon Postgres persistence (`/api/reports`), Resend email delivery, public `/r/[id]` share pages, dynamic OG images, and deploy to Vercel.

## Day 4
2026-12-19
**Hours worked:** 8
**Shipped today:** Added Drizzle + Neon Postgres (`src/db/schema.ts`, `src/db/index.ts`), `POST /api/reports`, Resend email support, Recharts `SavingsLeverChart.tsx`, `TopOptionsTable.tsx`, `ReportActionsCard.tsx`, `localStorage` persistence via `useSyncExternalStore`, `/r/[id]/page.tsx` (PII-stripped), and `opengraph-image.tsx` (`f63c640`). Fixed isolated rate-limit scopes, 8s Gemini timeout, and routing split explanations (`9affb1a`), fixed `.github/workflows/ci.yml` (`def63b1`) and `LayoutProps` (`db6f294`), deployed live to Vercel (`https://meterline-optimizer-six.vercel.app/`), verified Mobile Lighthouse (92/95/100/100), and authored Phase 7 documentation (`69aff6b`).
**Learned:** Neon free-tier computes auto-suspend briefly on cold requests, `ci.yml` needed `--legacy-peer-deps` for `vitest@5` against `@types/node@^20`, and isolating `"parse"` vs. `"reports"` rate-limit buckets avoids starving AI intake.
**Stuck on:** Reaching real paying LLM API buyers—early peer outreach surfaced mostly consumer/free-tier AI users rather than production API budget owners.
**Tomorrow:** Record walkthrough demo video, finalize screenshots in `docs/screenshots/`, run final pre-submission audit, and commit final docs.

## Day 5
2026-12-20
**Hours worked:** 2
**Shipped today:** Recorded the 2-minute walkthrough demo video in OBS Studio (covering plain-English intake, deterministic sequential savings, Top-3 model comparison, PII-stripped `/r/gmHSRgpf` share page, dynamic OG preview card, CI status, and Mobile Lighthouse 92/95/100/100), linked it in `README.md`, completed final verification of all root Markdown deliverables and `docs/screenshots/` links, and documented the honest outreach status in `CUSTOMER_CONVERSATIONS.md`.
**Learned:** Auditing the assignment PDF deliverables line by line before the final push caught the exact `BUILD_LOG.md` date-line format and confirmed the mandatory demo video link in `README.md`.
**Stuck on:** Connecting with 3 paying LLM API buyers within the build window; documented honestly in `CUSTOMER_CONVERSATIONS.md` instead of fabricating interviews.

## Day 6
2026-12-21
**Hours worked:** 1
**Shipped today:** Completed final pre-submission cleanup—verified `BUILD_LOG.md` commit hashes and exact date-line formatting, confirmed all 5 required questions in `RETRO.md`, checked `README.md` live demo video URL and `docs/screenshots/` relative links, and ran final lint, typecheck, and test verification before pushing.
**Learned:** Running a final line-by-line audit against the assignment deliverables prevents avoidable formatting or broken-link issues before the automated first-pass review.
**Stuck on:** No technical blockers left; outreach gap for paying LLM API buyers remains documented honestly in `CUSTOMER_CONVERSATIONS.md`.
**Tomorrow:** Submission complete.

