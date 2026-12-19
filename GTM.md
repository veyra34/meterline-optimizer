# Go-To-Market Plan (GTM)

## Target ICP
**Who:** Engineering Leads, Staff/Principal Engineers, and Technical Co-Founders at seed-to-Series B B2B SaaS or AI-native startups (10–80 employees) currently spending **$1,000 to $50,000/month** on Anthropic, OpenAI, or Google Gemini APIs.

**The Trigger Moment:** The founder or VP of Engineering opens their monthly cloud/AI invoice after shipping a new chat, RAG, or classification feature and sees API spend doubling month-over-month. They search for *"reduce OpenAI API bill"*, *"Claude prompt caching savings calculator"*, or *"LLM model routing worth it"*, but only find vague blog posts or vendor pitch decks.

---

## Online Hangouts
- **Communities & Forums:** Hacker News (`Show HN`), `r/LocalLLaMA`, `r/MachineLearning`, Latent Space Discord, AI Engineer Slack/Discord channels, and Indie Hackers.
- **Newsletters & Lists:** Pragmatic Engineer, Ben's Bites, TLDR AI, and FinOps / SaaS CTO X lists.

---

## Zero-Budget Plan for the First 100 Users (Days 1–30)

1. **Architecture Teardowns Using Live `/r/[id]` Share Cards (Weeks 1–2):**
   Publish 3 data-backed posts (*"What 40k support chats + 200k nightly classifications actually cost across 18 models"*) on Hacker News, dev.to, and X, embedding real `/r/[id]` audit links (`https://meterline-optimizer-six.vercel.app/r/gmHSRgpf`) and `opengraph-image` previews showing exact dollar waterfalls.
2. **Open-Source Pricing & Tier Benchmark Gist (Week 2):**
   Share `PRICING_SOURCES.md` and `MODEL_TIERS.md` alongside the live calculator in AI engineering Discords so engineers debate task-level tier placements (`classification` vs. `code`/`agentic`) and try their own numbers.
3. **Direct Warm Outreach to Startup CTOs (Weeks 2–4):**
   Send 25 personalized cold/warm messages to YC/indie founders running production AI features, offering a pre-filled `/r/[id]` estimate based on their public product workflow and asking them to adjust the sliders.
4. **Open-Source CLI / SDK Companion Angle (Week 4):**
   Package `src/lib/cost-engine.ts` as a tiny zero-dependency audit script (`npx meterline-audit`) that reads local token logs and outputs a shareable `/r/[id]` link.

---

## Unfair Distribution Channel Only Meterline Can Use
Every saved report generates a public, PII-stripped `/r/[id]` URL with a `1200x630` Open Graph card (`opengraph-image.tsx`) displaying the exact monthly and annual savings figure. When an engineering lead shares that link in an internal `#eng-infra` Slack channel or finance review to justify switching from Opus/Sol to Sonnet/Terra + caching, every viewer sees a one-click **"Run your own estimate"** button—turning internal FinOps approvals into Meterline's organic acquisition loop.

---

## Conversion Wedge & Week-1 Targets
- **Low-spend stacks (`<$50/mo` savings):** Honest *"already well-optimized"* message + `"Tell me when prices drop for my stack"` email capture (`reportType: "price_alert"`), building an opted-in waitlist that activates as their traffic grows.
- **High-spend stacks (`>$1,000/mo` savings):** Prominent Mocha CTA to book a 15-minute committed-capacity & routing review with Meterline.
- **Good Week-1 Numbers:** 150 unique visitors, 60+ completed workload parses/manual runs (`>= 40%` activation), 15 saved `/r/[id]` reports, 5 captured emails, and 2 qualified `>$1,000/mo` capacity chats booked.
