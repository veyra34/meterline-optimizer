# Unit Economics

Meterline is a free self-serve LLM cost audit tool that monetizes as the top-of-funnel acquisition engine for **Meterline Committed Capacity & Routing** (selling discounted committed-use API throughput at 20% off list rates and operating a routing gateway).

---

## 1. Cost-to-Serve Assumptions (Per Visit & Per Report)

| Cost Component | Unit Assumption | Cost per Audit | Source / Cap |
| :--- | :--- | :--- | :--- |
| **AI Intake (`POST /api/parse`)** | ~600 input tokens (`SYSTEM_PROMPT` + user text) + ~250 output tokens on `gemini-2.5-flash-lite` (`$0.10` in / `$0.40` out per 1M) | **~$0.00016 / parse** (conservatively budgeted at **$0.0005**) | `src/app/api/parse/route.ts` |
| **Database (`Neon Postgres`)** | ~2 KB JSONB row in `reports` | **~$0.00001 / report** (covered by Neon Free/Launch `$0–$19/mo`) | `src/db/schema.ts` |
| **Hosting (`Vercel`)** | Static shell + lightweight serverless routes + `next/og` PNG | **~$0.0002 / audit** (Hobby/Pro `$0–$20/mo`) | `next build` |
| **Email (`Resend`)** | 1 transactional email per opt-in lead | **$0.00** up to 3,000 emails/mo (`$0.00067` at `$20/mo` tier) | `src/app/api/reports/route.ts` |
| **Total Variable Cost** | 1 AI parse + 1 saved report + 1 email | **< $0.001 / audit** | — |

### Hard Abuse Cap (`$5/day` Ceiling)
`src/lib/rate-limit.ts` enforces `DAILY_GLOBAL_LIMIT = 250` on `"parse"` (`10 req/min/IP`) and `1,000/day` on `"reports"`. Even if an attacker triggers all 250 daily parses using the maximum 1,500-character prompt and worst-case fallback to `gemini-2.5-flash`, daily Gemini spend remains well under **$0.25/day**—more than **20× below** the `$5/day` hard ceiling.

---

## 2. Customer Value (LTV) & Revenue Model

Assume Meterline's target paying customer is spending **$10,000/month** gross on LLM APIs before optimization. After right-sizing and caching (`~50%` reduction to `$5,000/mo` optimized spend), Meterline supplies committed capacity at **20% off list (`$4,000/mo` customer bill)** while procuring wholesale/committed provider capacity at ~30%–35% below list:
- **Gross Margin Spread:** `10%–15%` net spread on `$5,000/mo` list volume = **$500–$750/month gross profit** (`$6,000–$9,000/yr`), or conservatively **$500/mo gross profit**.
- **Retention Assumption:** 12-month average contract life (low churn once integrated into production API keys/gateway) -> **LTV = $6,000** per converted customer (conservative baseline).

---

## 3. Funnel Math, CAC & Path to $1M ARR in 18 Months

- **CAC by Channel:**
  - Organic HN / X / `/r/[id]` share-card loop: ~$0 paid spend; factoring 10 hours/week of founder/content time at `$75/hr` across 30 leads/mo yields **~$100–$150 blended CAC** per paying customer (or near-zero cash CAC).
  - Direct warm outbound: ~$150–$250 labor-equivalent CAC.
- **Required Funnel Conversion Rates:**
  - `100` visitors -> `15` saved reports (`15%`) -> `4` emails captured (`27%` of saved) -> `1.5` `>$1,000/mo` calls booked (`37.5%` of emails) -> **`0.3` paying customers** (`20%` call-to-close, or **~2% of saved reports**).
  - At **$6,000 LTV** vs. **~$200 CAC**, **LTV:CAC = 30:1** and payback is **< 1 month**.
- **Path to $1M ARR ($83,333/month net revenue or ~$6,000/yr ACV per account):**
  - At `$6,000/yr` net gross-margin ARR per customer, Meterline needs **~167 paying customers** (or ~85 customers averaging `$20k/mo` pre-optimization spend).
  - To win **167 customers over 18 months** (~9.3 closes/month) at a `2%` report-to-customer conversion rate, the tool needs **~465 saved reports/month** (~3,100 monthly visitors)—achievable through weekly `/r/[id]` teardown posts, SDK/CLI integrations, and `price_alert` nurture converting smaller teams as their token volume scales.
