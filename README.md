# Meterline — LLM API Cost Optimizer

Meterline is a prompt-first LLM API cost optimization workspace built for engineering leads and founders who suspect they are overpaying for frontier models, uncached system prompts, and synchronous inference. Describe your workloads in plain English (or enter them manually) to get a deterministic, zero-double-counting savings audit across 18 models and 6 providers, complete with a shareable `/r/[id]` report and dynamic Open Graph card.

- **Live App:** https://meterline-optimizer-six.vercel.app/
- **Public Share Example:** https://meterline-optimizer-six.vercel.app/r/gmHSRgpf
- **Demo Video:** https://youtu.be/gPzYrn83nU8?si=DP3tqT_1Th0NuXUI

---

## Screenshots

### 1. Workspace Intake & Split-Pane Results

![Workspace Empty State & Plain-English Intake](docs/screenshots/01-workspace-intake.png)

![Split-Pane Workspace & Recharts Breakdown](docs/screenshots/02-split-pane-results-chart.png)

![Cross-Provider Caveat & Share Form](docs/screenshots/03-cross-provider-and-share-form.png)

### 2. Per-Workload Breakdown & Top-3 Model Comparison

![Anthropic Chat Workload & Top-3 Comparison](docs/screenshots/04-model-comparison-anthropic.png)

![OpenAI Batch Classification & Top-3 Comparison](docs/screenshots/05-model-comparison-openai.png)

### 3. Public Share Page (`/r/gmHSRgpf`) & Dynamic OG Card

![Public Share Audit Page /r/gmHSRgpf](docs/screenshots/06-public-share-page.png)

![Dynamic 1200x630 Open Graph Card](docs/screenshots/07-og-image-preview.png)

### 4. Mobile Responsive Views

![Mobile Intake & Workload Editor](docs/screenshots/09-mobile-intake-editor.png)

![Mobile Anthropic Comparison View](docs/screenshots/10-mobile-comparison-anthropic.png)

![Mobile OpenAI Comparison View](docs/screenshots/11-mobile-comparison-openai.png)

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` at the repository root:

```env
# Required for AI plain-English intake (/api/parse)
GOOGLE_API_KEY=your_gemini_api_key

# Required for saving and loading shared reports (/api/reports, /r/[id])
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# Optional: transactional email delivery via Resend
RESEND_API_KEY=re_xxxxxxxxx
RESEND_FROM_EMAIL=Meterline <onboarding@resend.dev>

# Canonical base URL for share links and Open Graph metadata
NEXT_PUBLIC_APP_URL=https://meterline-optimizer-six.vercel.app
```

### 3. Push Drizzle schema & run locally

```bash
npx drizzle-kit push
npm run dev
```

Open `http://localhost:3000`. Note: if `GOOGLE_API_KEY` is omitted, the app still runs end-to-end using `+ Add Workload` and manual editing. Likewise, on Resend's free tier with the default test sender (`onboarding@resend.dev`), outbound emails can only be delivered to your own verified Resend account email—external unverified addresses will not receive email until you verify a custom sending domain, though `POST /api/reports` still saves and returns the shareable `/r/[id]` link (`emailSent: false`).

### 4. Deploy to Vercel

1. Push the repository to GitHub and import it into Vercel.
2. Add `GOOGLE_API_KEY`, `DATABASE_URL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `NEXT_PUBLIC_APP_URL` in Vercel Project Settings.
3. Run `npx drizzle-kit push` against your production Neon database.

---

## Decisions (5 Key Trade-Offs)

1. **Deterministic TypeScript cost engine instead of LLM-generated math (`src/lib/cost-engine.ts`):**
   LLMs hallucinate arithmetic and double-count overlapping discounts. We restricted Gemini strictly to plain-English JSON extraction (`src/app/api/parse/route.ts`) and kept all pricing, routing, caching, batching, and Meterline 20% discount math in pure, unit-tested TypeScript.
2. **Same-provider headline savings with a separate cross-provider callout (`src/components/ResultsReport.tsx`):**
   Switching from Anthropic to Groq or DeepSeek often looks cheapest on paper, but requires SDK changes, prompt re-tuning, and data-residency reviews. Headline savings (`primary`) stay strictly within the user's current provider, while cross-provider upside (`extraCrossProviderSavings`) is surfaced separately with explicit trade-off warnings.
3. **Isolated in-memory rate-limit scopes + strict 8s Gemini timeout (`src/lib/rate-limit.ts`, `src/app/api/parse/route.ts`):**
   `/api/parse` (`10 req/min/IP`, `250/day`) and `/api/reports` (`20 req/min/IP`, `1,000/day`) use separate buckets so lead saves never exhaust the AI intake quota. Each Gemini call is capped at `8,000ms` via `AbortSignal.timeout` + `Promise.race` and falls back to manual editing (`fallbackToManual: true`) on any error. Trade-off: in-memory state resets on serverless cold starts; scaling would move this to Upstash Redis.
4. **Neon serverless Postgres + Drizzle with explicit PII stripping (`src/db/schema.ts`, `src/lib/reports-db.ts`):**
   Lead-capture metadata (`email`, `company`, `role`, `spend_band`, `report_type`) lives in the same `reports` row as the audit snapshot for simple atomic writes, while `getPublicReportById` and `getOgReportMetricsById` explicitly select only public fields so private lead data never reaches `/r/[id]` or `/r/[id]/opengraph-image`.
5. **Tool-first split-pane workspace over a marketing landing page (`src/components/WorkspaceShell.tsx`):**
   Engineers arriving from a tweet or newsletter want to test their own numbers immediately. We removed marketing hero clutter in favor of a compact command-first intake bar, `localStorage`-persisted workload cards (`meterline_workloads_v1`), and a sticky real-time Recharts breakdown.

---

## Verified Quality Gates

- **Tests (`npm test`):** 20 passing tests across 5 files (`cost-engine.test.ts`, `format.test.ts`, `rate-limit.test.ts`, `intake-schema.test.ts`, `report-schema.test.ts`).
- **Typecheck & Lint (`npm run typecheck`, `npm run lint`):** 0 errors; enforced on `main` via `.github/workflows/ci.yml`.
- **Production Build (`npm run build`):** Passes with Next.js 16.5.2 (Turbopack + Cache Components).
- **Mobile Lighthouse (Deployed URL):** Performance **92** (FCP **1.1s**, LCP **1.1s**), Accessibility **95**, Best Practices **100**, SEO **100**.

![Mobile Lighthouse Audit — 92 Performance, 95 Accessibility, 100 Best Practices, 100 SEO](docs/screenshots/08-lighthouse-mobile-audit.png)
