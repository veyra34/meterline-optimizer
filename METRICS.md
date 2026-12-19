# Product & Engineering Metrics

Because Meterline is an episodic FinOps audit tool that engineering teams run a few times a year (during invoice spikes or quarterly reviews), **Daily Active Users (DAU) is the wrong metric**. Success is measured by audit completion, shareability, and high-intent buyer conversion.

---

## North Star Metric
**Qualified Monthly Savings Audited (`>$1,000/mo` Cohort) & High-Intent Leads Captured:**
Specifically, the count of weekly saved reports showing **`> $1,000/month` in verified savings** that capture an email or book a capacity review. This metric balances genuine product value (high-spend teams finding real, uninflated savings) with Meterline's GTM goal (identifying teams ready for committed capacity and routing).

---

## 3 Input Metrics That Drive the North Star
1. **Intake-to-Calculation Activation Rate (`%` of visitors who reach >=1 active workload):** Measures whether the command-first intake bar, 3 example chips, and manual fallback eliminate the "blank form / unknown token count" drop-off.
2. **Report Save & Share Rate (`%` of active sessions calling `POST /api/reports` or `Copy Report`):** Measures trust in the 5-lever breakdown and drives the `/r/[id]` internal Slack/finance sharing loop.
3. **High-Spend Lead Conversion (`%` of `>$1,000/mo` audits submitting email/company or clicking `Book a Capacity Chat`):** Measures whether the Mocha CTA and post-results lead form convert real budget owners without gating the calculator behind a login wall.

---

## What We Would Instrument First
Before adding complex analytics, instrument **5 lightweight server/client events** tied to existing endpoints:
1. `intake_parsed` (success vs. `fallbackToManual`, latency ms, `inferredFields` count) in `/api/parse`.
2. `workload_edited` (manual add vs. slider/model override) in `WorkspaceShell.tsx`.
3. `report_saved` (`reportType`: `"standard"` vs. `"price_alert"`, savings tier bucket `<$50` / `$50–$1k` / `>$1k`, `emailProvided`, `emailSent`) in `/api/reports`.
4. `report_copied` (`Copy Report` or share-link copy click).
5. `share_page_viewed` (views on `/r/[id]` and clicks on `"Run your own estimate"` to measure viral K-factor).

---

## Guardrail Metrics & Pivot Trigger
- **Guardrails:** `/api/parse` fallback rate `< 5%`, p95 parse latency `< 3s` (hard cap `8s`), daily LLM spend `< $5/day`, and Mobile Lighthouse staying `>= 85` Performance / `>= 90` Accessibility & Best Practices (currently **92 / 95 / 100 / 100**).
- **Pivot Trigger:** If after **500+ active workload sessions** from targeted engineering channels, **`< 5%` of `>$1,000/mo` audits save/share a link** or **`< 2%` submit an email**, the calculator lacks trust or workflow urgency—prompting a pivot toward an automated CLI/OpenAI-CSV usage importer (`npx meterline-audit`) rather than manual/prompt intake.
