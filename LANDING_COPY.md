# Landing & Workspace Copy

## Hero / Command Header
- **Hero Headline (8 words):** Cut your LLM bill without inflated savings math.
- **Subheadline (21 words):** Describe your AI workloads in plain English to get an instant, zero-double-counting savings audit across 18 models and 6 providers.
- **Primary CTA Copy:** `Parse with AI` (secondary manual path: `+ Add Workload`)

---

## 3 Core Value Propositions
1. **Zero Double-Counting Waterfall:** Every optimization lever—model downgrade, conservative small-model routing, prompt caching, async batching, and Meterline's 20% committed discount—is applied sequentially to remaining spend so finance and engineering can trust every dollar.
2. **Same-Provider First, Cross-Provider Honest:** Headline savings stay within your current provider with zero SDK rewrites. Cross-provider savings are shown separately alongside explicit prompt re-tuning, rate-limit, and data-residency caveats.
3. **Plain-English Intake with Full Control:** Paste a quick description of your bots or batch jobs; Meterline extracts structured volumes, tags AI guesses as `estimated`, and recalculates instantaneously in your browser as you tweak sliders.

---

## Trust & Social-Proof Strip
- **Trust Guarantees (Live in Product):**
  - `Zero double-counting math` · `No login required` · `PII stripped from public /r/[id] links` · `Works 100% offline from AI via manual entry`
- **Mocked Social Proof Block *(Explicitly Labeled as Mocked)*:**
  > *[Mocked example for launch page]* **"We caught $2,400/month in uncached Opus calls and over-provisioned ticket classifiers in under two minutes—and pasted the `/r/[id]` link straight into our infra review."** — *Mocked Engineering Lead, B2B SaaS (Series A)*

---

## Conditional Results CTAs
- **High-Savings Tier (`> $1,000/month` saved):**
  - **Headline:** *Lock in `$X/mo` (`$Y/yr`) with Meterline*
  - **Body:** *At your volume, a 15-minute architecture & committed-capacity review with Meterline can secure dedicated throughput and validate your routing thresholds before rollout.*
  - **Button:** `Book a Capacity Chat`
- **Low-Savings Tier (`< $50/month` saved):**
  - **Honest Banner:** *Your setup is already well-optimized. Total monthly savings are under $50/month, so there is little excess spend left to trim without changing quality requirements.*
  - **Alert Signup (`reportType: "price_alert"`):** *Tell me when prices drop for my stack* — Button: `Notify Me`

---

## FAQ (5 Real Questions)

1. **Is my data stored?**
   Your workload inputs stay in your browser's `localStorage` until you click **Save & Get Share Link** or **Notify Me**. When you save a report, we store the workload parameters and savings summary in PostgreSQL so your `/r/[id]` link works; if you enter an optional email, company, role, or spend band, those private fields are strictly stripped from the public `/r/[id]` page and Open Graph preview.
2. **How accurate is this?**
   All token rates (`src/data/models.ts`) trace directly to official December 2026 provider pricing pages (`PRICING_SOURCES.md`), including provider-specific rules like DeepSeek's `0%` standard 24h batch discount. Because real latency and edge-case accuracy depend on your prompts, we apply conservative default routing splits (`40%` classification, `25%` chat/RAG/summarisation, `0%` code/agentic) and let you override every assumption.
3. **Do you use AI to calculate my savings or pick models?**
   No. The LLM (`gemini-2.5-flash-lite`) is used only to parse your plain-English description into structured fields, marking guesses as `estimated`. All cost math and model eligibility checks run deterministically in TypeScript.
4. **Why do you separate "Switching providers could save $X more"?**
   Dropping from Claude Opus to Sonnet or GPT-6.1 Sol to Terra keeps your existing SDK, evals, and compliance posture intact. Moving across providers (e.g., to Groq or DeepSeek) requires prompt re-tuning, rate-limit checks, and data-residency sign-off, so we never inflate your headline savings with it.
5. **What happens if the AI parser is unavailable or hits its daily cap?**
   You can continue immediately with `+ Add Workload` or edit any workload card directly. Every calculation runs locally in your browser without needing the AI intake endpoint.
