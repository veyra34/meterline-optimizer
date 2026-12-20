# Meterline Architecture

## 1. System Overview & Data Flow

![Meterline System Architecture Diagram](docs/screenshots/12-architecture-diagram.png)

```text
+-----------------------------------------------------------------------------+
| Browser (Next.js App Router Client: src/components/WorkspaceShell.tsx)      |
|                                                                             |
|  [IntakeBar] --- POST /api/parse ---> [Gemini Flash-Lite Fallback Chain]    |
|       |                                  | (Zod: ParseResponseSchema)       |
|       v                                  v                                  |
|  [WorkloadCard list] <---- inferredFields tagged "estimated"                |
|       |  (persisted in localStorage: "meterline_workloads_v1")              |
|       v                                                                     |
|  [Deterministic Cost Engine: src/lib/cost-engine.ts]                        |
|       |  calculateLineOptimization(line, MODELS)  [0 LLM calls]             |
|       v                                                                     |
|  [ResultsReport + SavingsLeverChart (Recharts) + TopOptionsTable]           |
|       |                                                                     |
|       +--- POST /api/reports ---> [src/app/api/reports/route.ts]            |
+-----------------------------------------|-----------------------------------+
                                          |
                 +------------------------+------------------------+
                 v                                                 v
   [Neon Postgres via Drizzle]                       [Resend Transactional Email]
   src/db/schema.ts (`reports`)                      (only if email + RESEND_API_KEY)
                 |
                 +---> GET /r/[id] (src/app/r/[id]/page.tsx)
                 |     Uses getPublicReportById() -> strips PII
                 |
                 +---> GET /r/[id]/opengraph-image (opengraph-image.tsx)
                       Uses getOgReportMetricsById() -> 1200x630 PNG
```

### End-to-End Request Flow
1. **Plain-English Intake (`POST /api/parse`):** `IntakeBar.tsx` submits 5–1,500 characters to `src/app/api/parse/route.ts`. After per-IP/daily rate-limit checks and Zod validation (`ParseRequestSchema`), the route calls Gemini (`gemini-2.5-flash-lite` -> `gemini-2.5-flash` -> `gemini-3.5-flash-lite`) with `responseMimeType: "application/json"` and an 8-second timeout per attempt. Parsed JSON is validated against `ParseResponseSchema` (`src/lib/intake-schema.ts`). Any failure returns `fallbackToManual: true` so the user can edit or add workloads manually.
2. **Client-Side Modeling (`src/lib/cost-engine.ts`):** Every edit in `WorkloadCard.tsx` runs `calculateLineOptimization(line, MODELS)` and `aggregateOptimizationResults` (`src/lib/format.ts`) synchronously in the browser. Workloads persist across reloads via `useSyncExternalStore` backed by `localStorage` (`meterline_workloads_v1`).
3. **Report Persistence & Email (`POST /api/reports`):** `ReportActionsCard.tsx` submits `workloads`, `summary`, `reportType` (`"standard"` or `"price_alert"`), and optional lead fields (`email`, `company`, `role`, `spendBand`) to `src/app/api/reports/route.ts`. The route validates with `CreateReportRequestSchema` (`src/lib/report-schema.ts`), generates an 8-character ID via `nanoid(8)`, writes to Neon via Drizzle, and optionally sends a Resend email. Note: on Resend's free tier using the default `onboarding@resend.dev` sender, mail delivery is sandboxed to the Resend account owner's verified address until a custom domain is verified; external unverified recipients or missing keys gracefully degrade to `{ id, url, path, emailSent: false }` so the `/r/[id]` link is always returned.
4. **Public Share & OG Card (`/r/[id]`):** `src/app/r/[id]/page.tsx` renders a read-only audit inside a `<Suspense>` boundary (required for Next.js 16 `cacheComponents: true`). `src/app/r/[id]/opengraph-image.tsx` renders a `1200x630` PNG via `ImageResponse`.

---

## 2. Stack Justification

- **Next.js 16.5.2 (App Router) + TypeScript:** Single codebase for React UI, serverless API routes (`/api/parse`, `/api/reports`), Server Component share pages (`/r/[id]`), and dynamic OG image generation (`next/og`).
- **Tailwind CSS v4 + Recharts (`^3.11.3`) + Lucide (`lucide-react`):** Custom Mocha/Warm Stone UI without prebuilt dashboard templates; `SavingsLeverChart.tsx` uses `useSyncExternalStore` to avoid SSR hydration warnings.
- **Zod (`^4.6.7`):** Strict schema enforcement at both API boundaries (`intake-schema.ts`, `report-schema.ts`) and `localStorage` rehydration.
- **Neon Serverless Postgres + Drizzle ORM (`drizzle-orm/neon-http`):** HTTP-based Postgres client ideal for serverless Vercel functions without persistent TCP pools.
- **Resend:** Lightweight transactional email SDK with graceful degradation when unconfigured.

---

## 3. Sequential Cost Math & Routing Split Assumptions

Inside `runOptimizationPass` (`src/lib/cost-engine.ts`), each lever applies strictly to the remaining cost from the prior step so no dollar is ever double-counted (`downgrade + routing + caching + batch + meterline === c0 - c5`):

1. **Baseline (`c0`):** `rawMonthlyCost(currentModel, requests, avgIn, avgOut)` using per-1M token rates in `src/data/models.ts`.
2. **Same-Provider Downgrade (`c1`):** Picks the cheapest model within `currentModel.provider` (or across all providers in the secondary `crossProvider` pass) whose `supportedTasks[taskType]` includes `qualityRequirement`. `downgradeSavings = max(0, c0 - c1)`.
3. **Conservative Routing (`c2`):** If `recommendedModel.tier !== "small"` and a smaller model exists in scope, routes `routeShare = line.routingShareOverride ?? DEFAULT_ROUTING_SPLITS[taskType]` to the cheapest small model: `c2 = c1 * (1 - routeShare) + smallFullCost * routeShare`. `routingSavings = max(0, c1 - c2)`.
   - **Why these default splits (`DEFAULT_ROUTING_SPLITS`):**
     - `classification: 0.40` — 40% of tagging/extraction payloads are unambiguous single-label inputs safe for small models without degrading edge cases.
     - `chat: 0.25`, `rag: 0.25`, `summarisation: 0.25` — roughly a quarter of production queries are routine FAQs, short context lookups, or boilerplate summaries; the remaining 75% stay on the recommended mid/flagship model.
     - `code: 0.00`, `agentic: 0.00` — zero automatic routing by default because multi-step tool calls and syntax/logic errors carry high failure cost; users can explicitly override via `routingShareOverride`.
4. **Prompt Caching (`c3`):** Applied separately to both the `(1 - routeShare)` primary stream and `routeShare` small-model stream using each model's `cacheReadPricePer1M` on `cachedPrefixShare` of input tokens (`cachingSavings = max(0, c2 - c3)`).
5. **Async Batch (`c4`):** Applies `model.batchDiscount` (`0.5` for supported providers, `0` for DeepSeek) strictly to `(uncachedInCost + outCost) * asyncBatchShare` (`batchSavings = max(0, c3 - c4)`).
6. **Meterline Committed Capacity (`c5`):** Flat 20% discount applied last (`c5 = c4 * 0.8`; `meterlineSavings = max(0, c4 - c5)`).

---

## 4. Abuse Protection, Bounded LLM Cost & Privacy

- **Isolated Rate Limits (`src/lib/rate-limit.ts`):**
  - `"parse"` scope: `10 requests / 60s` per IP and `250 requests / day` global cap.
  - `"reports"` scope: `20 requests / 60s` per IP and `1,000 requests / day` global cap.
  - Separating scopes guarantees lead submissions never consume the LLM intake budget. Exceeding either cap returns HTTP `429` JSON; `/api/parse` returns `fallbackToManual: true` so the tool remains usable offline/capped.
  - *Serverless caveat:* `scopeStates` lives in module memory, so counters reset on cold starts and are per-instance on multi-worker deployments.
- **Bounded Cost & Latency:** `ParseRequestSchema` caps prompts at `1,500` characters, `MODEL_FALLBACKS` starts with `gemini-2.5-flash-lite`, and `withTimeout` enforces an `8,000ms` timeout (`AbortSignal.timeout(8_000)` + `Promise.race`) per model attempt.
- **PII Stripping:** `src/db/schema.ts` stores `email`, `company`, `role`, `spend_band`, and `report_type`, while `getPublicReportById` and `getOgReportMetricsById` (`src/lib/reports-db.ts`) explicitly project only public fields (`id`, `workloads`, `summary`, cost totals, `createdAt`).

---

## 5. Scaling to 10,000 Reports / Day

1. **Distributed Rate Limiting:** Move `checkRateLimit` from in-memory Maps to **Upstash Redis** (sliding window + atomic daily `INCR` key with 24h TTL) so limits hold across all serverless instances.
2. **Async Email & Alert Queue:** Offload Resend delivery and scheduled price-drop alert re-evaluations to a queue (Inngest / QStash) so `POST /api/reports` returns in <50ms.
3. **Database Indexing & Caching:** Add an index on `(report_type, created_at)` for alert batch scans, enable Neon connection pooling, and cache immutable `/r/[id]` pages + OG PNGs at the edge via `Cache-Control: public, max-age=3600, s-maxage=86400`.
4. **Intake Caching & Concurrency:** Hash normalized prompts in Redis (short TTL) to serve repeat example prompts in 0 tokens, and cap fallback retries to a single fast model under high load.
