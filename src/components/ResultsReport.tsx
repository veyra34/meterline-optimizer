"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { ReportActionsCard } from "@/components/ReportActionsCard";
import { SavingsLeverChart } from "@/components/SavingsLeverChart";
import { TopOptionsTable } from "@/components/TopOptionsTable";
import {
  AggregatedOptimizationSummary,
  formatPercent,
  formatUSDPrecise,
} from "@/lib/format";
import { LineOptimizationResult, WorkloadLine } from "@/types/workload";

interface ResultsReportProps {
  workloads: WorkloadLine[];
  results: LineOptimizationResult[];
  summary: AggregatedOptimizationSummary;
  readOnly?: boolean;
}

export function ResultsReport({
  workloads,
  results,
  summary,
  readOnly = false,
}: ResultsReportProps) {
  const portfolioRoutingLabel =
    results.length === 1
      ? `Assumed split: ${formatPercent(results[0].primary.assumedRoutingShare)}`
      : `Assumed split: ${formatPercent(summary.weightedAssumedRoutingShare)} avg`;

  const routingHelperNote = readOnly
    ? "Conservative routing defaults: 40% simple classification, 25% chat/RAG/summarisation, 0% code/agentic to protect reasoning accuracy."
    : "Conservative routing defaults: 40% simple classification, 25% chat/RAG/summarisation, 0% code/agentic—override per workload on the left.";

  return (
    <div className="space-y-4">
      {/* Headline Same-Provider Card */}
      <section className="rounded-2xl border border-[#E5DBD1] bg-white p-5 shadow-md shadow-[#2C221E]/5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#66745B]/25 bg-[#F2F4EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#66745B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Same-Provider Primary Plan
            </span>
            <h2 className="mt-2 text-base font-semibold tracking-tight text-[#2C221E]">
              {readOnly ? "Meterline Cost Audit" : "Live Optimization Report"}
            </h2>
          </div>

          <div className="text-right">
            <div className="text-[11px] font-medium text-[#8A796E]">
              Total Monthly Savings
            </div>
            <div className="font-mono text-2xl font-semibold tracking-tight text-[#66745B] tabular-nums">
              -{formatUSDPrecise(summary.totalSavings)}
              <span className="ml-1.5 text-sm font-medium text-[#5C4D44]">
                ({formatPercent(summary.totalSavingsPercent)})
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-[#8A796E] tabular-nums">
              {formatUSDPrecise(summary.totalSavings * 12)} / year
            </div>
          </div>
        </div>

        {/* Cost Trajectory: Current -> Optimized -> Final with Meterline */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/55 p-3.5">
            <div className="text-[11px] font-medium text-[#8A796E]">
              Current Monthly Cost
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-[#2C221E] tabular-nums">
              {formatUSDPrecise(summary.totalCurrentCost)}
            </div>
            <div className="mt-0.5 text-[10px] text-[#5C4D44]">
              Baseline monthly spend
            </div>
          </div>

          <div className="rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/55 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#8A796E]">
              <span>Optimized Cost</span>
              <ArrowRight className="hidden h-3.5 w-3.5 text-[#8A796E] sm:block" />
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-[#2C221E] tabular-nums">
              {formatUSDPrecise(summary.totalOptimizedCost)}
            </div>
            <div className="mt-0.5 text-[10px] text-[#5C4D44]">
              Downgrade, route, cache &amp; batch
            </div>
          </div>

          <div className="rounded-xl border border-[#66745B]/35 bg-[#F2F4EE] p-3.5">
            <div className="text-[11px] font-semibold text-[#66745B]">
              Final with Meterline (20% off)
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-[#2C221E] tabular-nums">
              {formatUSDPrecise(summary.totalFinalWithMeterlineCost)}
            </div>
            <div className="mt-0.5 text-[10px] text-[#66745B]">
              Same provider · zero SDK migration
            </div>
          </div>
        </div>

        {/* Honest Low-Savings Check */}
        {summary.isLowSavings && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/70 px-3.5 py-2.5 text-xs text-[#5C4D44]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#66745B]" />
            <div>
              <p className="font-semibold text-[#2C221E]">
                Your setup is already well-optimized.
              </p>
              <p className="mt-0.5">
                Total monthly savings are under $50/month (
                {formatUSDPrecise(summary.totalSavings)}/mo), so there is little excess spend left to trim without changing quality requirements.
              </p>
            </div>
          </div>
        )}

        {/* Recharts Lever Breakdown Chart + Sequential Bars */}
        <div className="mt-5 border-t border-[#E5DBD1] pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[11px] font-semibold tracking-wide text-[#5C4D44] uppercase">
              Sequential Savings Breakdown (Zero Double-Counting)
            </h3>
            <span className="font-mono text-[11px] text-[#8A796E] tabular-nums">
              Sum = {formatUSDPrecise(summary.totalSavings)}
            </span>
          </div>

          <SavingsLeverChart
            breakdown={summary.breakdown}
            totalCurrent={summary.totalCurrentCost}
            routingAssumptionLabel={portfolioRoutingLabel}
            routingHelperNote={routingHelperNote}
          />
        </div>
      </section>

      {/* Cross-Provider Extra Callout (Strictly Separate) */}
      <section className="rounded-2xl border border-[#EBC3AD] bg-[#FFF4EC] p-4 shadow-sm shadow-[#2C221E]/5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B56B52]" />
            <div>
              <p className="text-xs font-semibold text-[#B56B52]">
                {summary.totalExtraCrossProviderSavings > 0.01
                  ? `Switching providers could save ${formatUSDPrecise(summary.totalExtraCrossProviderSavings)} more`
                  : "Switching providers could save $0.00 more"}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#5C4D44]">
                Cross-provider migration is excluded from the primary headline above because it requires SDK &amp; prompt re-tuning, evaluating provider rate limits, and verifying data-residency commitments.
              </p>
            </div>
          </div>

          {summary.totalExtraCrossProviderSavings > 0.01 && (
            <div className="rounded-xl border border-[#EBC3AD] bg-white/85 px-3 py-1.5 text-right">
              <div className="text-[10px] font-medium text-[#B56B52]">
                Cross-Provider Final
              </div>
              <div className="font-mono text-sm font-semibold text-[#2C221E] tabular-nums">
                {formatUSDPrecise(summary.totalCrossProviderFinalCost)}/mo
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Conditional CTAs + Save & Share Link (Interactive Mode Only) */}
      {!readOnly && <ReportActionsCard workloads={workloads} summary={summary} />}

      {/* Per-Workload Breakdown & Top-3 Model Comparison Table */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-0.5">
          <Layers className="h-4 w-4 text-[#765B4B]" />
          <h3 className="text-xs font-semibold tracking-wide text-[#5C4D44] uppercase">
            Per-Workload &amp; Top-3 Model Options
          </h3>
        </div>

        {results.map((res) => {
          const p = res.primary;
          const lineBreakdown = p.savingsBreakdown;
          const lineBars = [
            { label: "1. Downgrade", val: lineBreakdown.downgrade, color: "#66745B" },
            {
              label: "2. Routing",
              val: lineBreakdown.routing,
              color: "#C6A477",
              note: `Assumed split: ${formatPercent(p.assumedRoutingShare)}`,
            },
            { label: "3. Caching", val: lineBreakdown.caching, color: "#C4A58A" },
            { label: "4. Batch", val: lineBreakdown.batch, color: "#765B4B" },
            { label: "5. Meterline (20%)", val: lineBreakdown.meterline, color: "#66745B" },
          ];
          const maxLineBar = Math.max(...lineBars.map((b) => b.val), 1);

          return (
            <div
              key={res.lineId}
              className="rounded-2xl border border-[#E5DBD1] bg-white p-4 shadow-sm shadow-[#2C221E]/5"
            >
              {/* Line Summary Header */}
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5DBD1] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#2C221E]">
                      {res.lineName}
                    </span>
                    <span className="rounded-md border border-[#E5DBD1] bg-[#F4EEE8]/65 px-2 py-0.5 font-mono text-[11px] font-medium text-[#5C4D44]">
                      {res.currentModel.name} → {p.recommendedModel.name}
                    </span>
                    {p.routedSmallModel && p.assumedRoutingShare > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#E5DBD1] bg-[#FFF4EC] px-2 py-0.5 font-mono text-[10px] font-medium text-[#B56B52]">
                        <GitBranch className="h-3 w-3" />
                        {formatPercent(p.assumedRoutingShare)} →{" "}
                        {p.routedSmallModel.name}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#5C4D44]">{p.reason}</p>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="text-[#8A796E]">
                    {formatUSDPrecise(p.currentMonthlyCost)}
                  </span>
                  <span className="text-[#8A796E]">→</span>
                  <span className="font-semibold text-[#66745B]">
                    {formatUSDPrecise(p.finalWithMeterlineCost)}/mo
                  </span>
                </div>
              </div>

              {/* Per-line 5 sequential bars */}
              <div className="mt-3 space-y-2">
                {lineBars.map((bar) => {
                  const pct =
                    p.currentMonthlyCost > 0
                      ? (bar.val / p.currentMonthlyCost) * 100
                      : 0;
                  const widthPct = Math.min(
                    100,
                    Math.max(bar.val > 0 ? 3 : 0, (bar.val / maxLineBar) * 100)
                  );
                  return (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-[#2C221E]">
                            {bar.label}
                          </span>
                          {bar.note && (
                            <span
                              title="40% simple classification, 25% chat/RAG/summarisation, 0% code/agentic—override per workload on the left."
                              className="rounded border border-[#E5DBD1] bg-[#F4EEE8]/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#5C4D44]"
                            >
                              {bar.note}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 font-mono tabular-nums">
                          <span className="text-[11px] text-[#8A796E]">
                            {pct.toFixed(1)}%
                          </span>
                          <span
                            className={`font-semibold ${
                              bar.val > 0 ? "text-[#66745B]" : "text-[#8A796E]"
                            }`}
                          >
                            -{formatUSDPrecise(bar.val)}
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4EEE8]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: bar.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {res.extraCrossProviderSavings > 0.01 && (
                <div className="mt-3 rounded-xl border border-[#EBC3AD] bg-[#FFF4EC] px-3 py-2 text-[11px] text-[#5C4D44]">
                  <span className="font-semibold text-[#B56B52]">
                    Switching providers could save{" "}
                    {formatUSDPrecise(res.extraCrossProviderSavings)} more
                  </span>{" "}
                  via {res.crossProvider.recommendedModel.provider}{" "}
                  {res.crossProvider.recommendedModel.name} (requires SDK/prompt re-tuning, rate-limit &amp; data-residency review).
                </div>
              )}

              {/* Top-3 Model Comparison Table */}
              <TopOptionsTable
                primary={res.primary}
                crossProvider={res.crossProvider}
              />
            </div>
          );
        })}
      </section>
    </div>
  );
}
