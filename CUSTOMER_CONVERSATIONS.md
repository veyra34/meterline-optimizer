# Customer Conversations

> **Transparency Note:** No interviews are fabricated here. Prior to deployment, outreach across immediate peers and developer contacts surfaced primarily **free-tier and consumer LLM users** (ChatGPT/Claude web UI users or hobbyists spending `$0–$10/mo` on personal API keys) rather than engineering leads or founders paying `$1,000+/month` for production LLM APIs. Because those conversations did not represent paying API buyers, they are not presented as 3 ICP customer interviews.

---

## Product Insight Reinforced by Early Outreach
Even though immediate contacts were not high-spend enterprise buyers, observing how lower-volume developers reacted to AI cost tools reinforced two concrete design decisions already shipped in Meterline:
1. **Honest `<$50/month` Threshold (`ResultsReport.tsx`, `src/lib/format.ts`):** Hobbyists and small-volume teams hate calculators that exaggerate `$4/month` into fake "85% enterprise savings!" headlines. When total savings fall under `$50/month`, Meterline explicitly states *"Your setup is already well-optimized"* rather than manufacturing urgency.
2. **Price-Drop Alert Wedge (`ReportActionsCard.tsx`, `reportType: "price_alert"`):** Low-spend builders aren't ready for a committed-capacity sales call today, but they *do* want to know when provider price cuts make upgrading or scaling viable—capturing early opt-in leads honestly (`"Tell me when prices drop for my stack"`).


