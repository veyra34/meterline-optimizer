# Retrospective

## 1. What worked well, and what broke or surprised you?

Separating the deterministic TypeScript cost engine (`src/lib/cost-engine.ts`) from the Gemini intake layer (`src/app/api/parse/route.ts`) worked exceptionally well. Every UI interaction recalculates instantly in the browser with zero API latency, and proving zero double-counting required only a six-test Vitest suite. Designing `/r/[id]` and `opengraph-image.tsx` around explicit Drizzle column projections (`src/lib/reports-db.ts`) also made PII stripping trivial to verify.

Several infrastructure edge cases surprised us during deployment and CI hardening:
- **Neon compute suspension:** On cold requests to `/api/reports` or `/r/[id]`, Neon's free-tier compute takes a brief wake-up window before serving queries, reminding us to handle transient latency gracefully and keep `/r/[id]` inside a Next.js 16 `<Suspense>` boundary for `cacheComponents: true`.
- **CI configuration & `LayoutProps`:** An early `.github/workflows/ci.yml` missing a valid `jobs:` block and using Next's generated `LayoutProps<"/">` type in `src/app/layout.tsx` broke clean CI builds until fixed in commits `def63b1` and `db6f294` (`React.ReactNode` props).
- **`vitest@5` peer dependency conflict:** `vitest@5.1.2` declares `peerOptional @types/node@"^22.0.0 || >=24.0.0"` against the project's `@types/node@^20`, requiring `--legacy-peer-deps` in CI and local `vite@^7.0.0` resolution on Windows.
- **Windows Turbopack sockets:** PostCSS child processes threw `EACCES 127.0.0.1` until setting `experimental.turbopackPluginRuntimeStrategy: "workerThreads"` in `next.config.ts`.

---

## 2. What decision did you reverse during the week, and why?

Midway through Phase 4, we reversed our entire UI layout direction. The first build (`src/components/`) followed a traditional SaaS marketing page: sticky navbar, centered hero section, elevated showcase frame, provider trust strip, 2×2 bento feature grid, and 3-step workflow footer. Seeing it rendered made the flaw obvious: an engineer arriving from a tweet or Hacker News thread had to scroll past marketing copy just to edit token counts, and the page felt like an AI landing template rather than a financial instrument.

We deleted those seven marketing components and rebuilt the interface in `edaa761` as a prompt-first split-pane workspace inspired by Blackbox AI's tool-first layout (`WorkspaceShell.tsx`): a compact command bar with three one-click example chips on top, `localStorage`-backed editable workload cards on the left (`45%`), and a sticky Recharts audit report on the right (`55%`). We also shifted from a standard emerald-on-gray theme to a warm Mocha/Stone/Olive/Soft-Peach palette (`#F4EEE8` / `#765B4B` / `#66745B` / `#B56B52`) where each color encodes a single semantic role. Simultaneously, we formalized dual-pass calculation (`primary` same-provider vs. `crossProvider` upside) so users never mistake risky cross-SDK migrations for drop-in savings.

---

## 3. How did your intake prompt evolve?

Our first `/api/parse` implementation (`60c7d46`) called a single preview model (`gemini-3.5-flash-lite`) with no per-request timeout and trusted the returned `provider` field alongside `modelId`. When testing edge cases and transient model errors, two failure modes surfaced immediately: single-model availability failures returned 500s, and a stalled upstream call could hang until the serverless timeout. Even more subtly, an LLM could occasionally emit a valid `modelId` paired with an inconsistent `provider` string, or omit which fields it guessed.

We evolved `src/app/api/parse/route.ts` and `WorkspaceShell.tsx` in three concrete steps:
1. **Fallback chain + strict 8s timeout:** Replaced the single model call with `MODEL_FALLBACKS` (`gemini-2.5-flash-lite`, `gemini-2.5-flash`, `gemini-3.5-flash-lite`) wrapped in `withTimeout(..., 8_000)` and `AbortSignal.timeout(8_000)`.
2. **Strict schema + `inferredFields`:** Locked `SYSTEM_PROMPT` to the live `MODELS` list from `src/data/models.ts` and enforced `ParseResponseSchema` (`src/lib/intake-schema.ts`), returning `422` + `fallbackToManual: true` whenever an unlisted `modelId` or out-of-range share appears.
3. **Client normalization & badge clearing:** `WorkspaceShell.tsx` aligns `provider` directly to `matched.provider` in `MODELS`, and `WorkloadCard.tsx` tags every `inferredFields` entry with `"estimated"`, clearing the badge as soon as the user edits that field.

---

## 4. How did you use AI coding tools, and what would you change with another week?

We used AI coding assistants to scaffold Next.js App Router components, Tailwind layouts, Drizzle schema boilerplate, and Vitest test cases. However, we did not trust AI output on three critical areas: pricing numbers, cost-engine arithmetic, and React 19 / Next.js 16 framework rules. Every token rate was cross-checked against provider documentation (`PRICING_SOURCES.md`), and we wrote explicit assertions in `tests/cost-engine.test.ts` proving `downgrade + routing + caching + batch + meterline === currentMonthlyCost - finalWithMeterlineCost` with zero double-counting.

Our pre-deployment audit actually caught two subtle bugs introduced in earlier iterations: first, `src/lib/rate-limit.ts` shared a single `dailyCount` across both `/api/parse` and `/api/reports`, allowing report saves to trip the `"Daily AI intake limit reached"` error (`9affb1a` isolated them into `"parse"` and `"reports"` scopes); second, `SavingsLeverChart.tsx` and `WorkspaceShell.tsx` initially triggered React 19's `react-hooks/set-state-in-effect` ESLint error, which we replaced with `useSyncExternalStore`. With another week, we would move rate limiting from in-memory Maps to Upstash Redis, build a true confirmation step or live prompt spot-check, and automate weekly provider rate-card checks.

---

## 5. What did you learn about LLM API cost optimization, what remains incomplete, and self-ratings?

The biggest lesson from modeling 18 models across 6 providers is that **model tiering dominates all other levers**, while caching and batching are heavily asymmetric across providers. Moving a classification job from a flagship (`$2.00/$10.00`) to a small model (`$0.10/$0.50`) cuts baseline cost by ~95% before any caching or batching even applies. Meanwhile, DeepSeek offers steep base and cache-hit rates (`$0.044`–`$0.006/1M`) with `0%` standard 24h batch discount, whereas Mistral and Llama 8B on Groq offer `50%` batch discounts but minimal/zero prefix-caching uplift in our catalog. Showing those differences transparently builds far more engineering trust than inflating savings percentages.

Honestly, **customer discovery with real paying LLM API buyers remains incomplete** (`CUSTOMER_CONVERSATIONS.md`), as initial peer outreach reached mostly free-tier/consumer users rather than teams paying `$1,000+/mo` for API inference.

**Self-Ratings (1–10):**
- **Discipline (7/10):** Strong end-to-end engineering execution and honest logging, docked because real buyer interviews and 5-day commit spacing are still being completed.
- **Code Quality (9/10):** Clean TypeScript separation, strict Zod boundaries, 20 passing tests, and zero ESLint or type errors.
- **Design Sense (9/10):** Cohesive Mocha/Earthy split-pane workspace scoring 92 Performance and 95 Accessibility on Mobile Lighthouse.
- **Problem-Solving (9/10):** Resolved Next 16 `cacheComponents`, Windows Turbopack sockets, Neon cold-start suspension, and isolated rate limiting cleanly.
- **Product Thinking (8/10):** Same-provider vs. cross-provider separation and honest `<$50/mo` handling prioritize buyer trust over hype.
