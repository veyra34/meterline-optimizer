"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import {
  AggregatedOptimizationSummary,
  formatPercent,
  formatUSDPrecise,
} from "@/lib/format";
import { LineOptimizationResult, SavingsBreakdown } from "@/types/workload";

interface ResultsReportProps {
  results: LineOptimizationResult[];
  summary: AggregatedOptimizationSummary;
}

interface BarSpec {
  key: keyof SavingsBreakdown;
  label: string;
  barColor: string;
  assumptionLabel?: string;
}

function SavingsBars({
  breakdown,
  totalCurrent,
  routingAssumption,
}: {
  breakdown: SavingsBreakdown;
  totalCurrent: number;
  routingAssumption: string;
}) {
  const specs: BarSpec[] = [
    { key: "downgrade", label: "1. Downgrade", barColor: "#66745B" },
    {
      key: "routing",
      label: "2. Routing",
      barColor: "#C6A477",
      assumptionLabel: routingAssumption,
    },
    { key: "caching", label: "3. Caching", barColor: "#C4A58A" },
    { key: "batch", label: "4. Batch", barColor: "#765B4B" },
    { key: "meterline", label: "5. Meterline (20% off)", barColor: "#66745B" },
  ];

  const maxBar = Math.max(
    breakdown.downgrade,
    breakdown.routing,
    breakdown.caching,
    breakdown.batch,
    breakdown.meterline,
    1
  );

  return (
    <div className="space-y-2.5">
      {specs.map((spec) => {
        const amount = breakdown[spec.key];
        const sharePct = totalCurrent > 0 ? (amount / totalCurrent) * 100 : 0;
        const widthPct =
          maxBar > 0
            ? Math.min(100, Math.max(amount > 0 ? 3 : 0, (amount / maxBar) * 100))
            : 0;

        return (
          <div key={spec.key} className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium text-[#2C221E]">{spec.label}</span>
                {spec.assumptionLabel && (
                  <span className="rounded border border-[#E5DBD1] bg-[#F4EEE8]/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#5C4D44]">
                    {spec.assumptionLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span className="text-[11px] text-[#8A796E]">
                  {sharePct.toFixed(1)}%
                </span>
                <span
                  className={`font-semibold ${
                    amount > 0 ? "text-[#66745B]" : "text-[#8A796E]"
                  }`}
                >
                  -{formatUSDPrecise(amount)}
                </span>
              </div>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4EEE8]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: spec.barColor,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ResultsReport({ results, summary }: ResultsReportProps) {
  const [scopeByLine, setScopeByLine] = useState<
    Record<string, "primary" | "cross">
  >({});

  const portfolioRoutingLabel =
    results.length === 1
      ? `Assumed split: ${formatPercent(results[0].primary.assumedRoutingShare)}`
      : `Assumed split: ${formatPercent(summary.weightedAssumedRoutingShare)} avg`;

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
              Live Optimization Report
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

        {/* 5 Separate Non-Overlapping Savings Bars */}
        <div className="mt-5 border-t border-[#E5DBD1] pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[11px] font-semibold tracking-wide text-[#5C4D44] uppercase">
              Sequential Savings Breakdown (Zero Double-Counting)
            </h3>
            <span className="font-mono text-[11px] text-[#8A796E] tabular-nums">
              Sum = {formatUSDPrecise(summary.totalSavings)}
            </span>
          </div>

          <SavingsBars
            breakdown={summary.breakdown}
            totalCurrent={summary.totalCurrentCost}
            routingAssumption={portfolioRoutingLabel}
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

      {/* Per-Workload Breakdown & Top 3 Model Options */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-0.5">
          <Layers className="h-4 w-4 text-[#765B4B]" />
          <h3 className="text-xs font-semibold tracking-wide text-[#5C4D44] uppercase">
            Per-Workload &amp; Top 3 Model Options
          </h3>
        </div>

        {results.map((res) => {
          const p = res.primary;
          const scope = scopeByLine[res.lineId] ?? "primary";
          const activePass = scope === "cross" ? res.crossProvider : res.primary;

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

              {/* Per-line 5 savings bars */}
              <div className="mt-3">
                <SavingsBars
                  breakdown={p.savingsBreakdown}
                  totalCurrent={p.currentMonthlyCost}
                  routingAssumption={`Assumed split: ${formatPercent(p.assumedRoutingShare)}`}
                />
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

              {/* Compact Top 3 Model Options */}
              <div className="mt-3.5 border-t border-[#E5DBD1] pt-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wide text-[#8A796E] uppercase">
                    Top 3 Model Options
                  </span>
                  <div className="inline-flex rounded-lg border border-[#E5DBD1] bg-[#F4EEE8]/70 p-0.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() =>
                        setScopeByLine((prev) => ({
                          ...prev,
                          [res.lineId]: "primary",
                        }))
                      }
                      className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition-colors ${
                        scope === "primary"
                          ? "bg-white text-[#765B4B] shadow-sm shadow-[#2C221E]/5"
                          : "text-[#8A796E] hover:text-[#2C221E]"
                      }`}
                    >
                      Same Provider
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScopeByLine((prev) => ({
                          ...prev,
                          [res.lineId]: "cross",
                        }))
                      }
                      className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition-colors ${
                        scope === "cross"
                          ? "bg-white text-[#B56B52] shadow-sm shadow-[#2C221E]/5"
                          : "text-[#8A796E] hover:text-[#2C221E]"
                      }`}
                    >
                      All Providers
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#E5DBD1] overflow-hidden rounded-xl border border-[#E5DBD1]">
                  {activePass.topOptions.map((opt, idx) => {
                    const isBest = idx === 0;
                    return (
                      <div
                        key={`${scope}-${opt.model.id}`}
                        className={`flex flex-col gap-1 px-3 py-2 text-xs sm:flex-row sm:items-center sm:justify-between ${
                          isBest ? "bg-[#F2F4EE]/65" : "bg-white"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#2C221E]">
                              {opt.model.name}
                            </span>
                            <span className="rounded bg-[#F4EEE8] px-1.5 py-0.5 text-[10px] font-medium text-[#5C4D44]">
                              {opt.model.provider}
                            </span>
                            {isBest && (
                              <span className="rounded bg-[#F2F4EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#66745B]">
                                Best fit
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#5C4D44]">
                            {opt.tradeOff}
                          </p>
                        </div>

                        <div className="shrink-0 font-mono text-xs font-semibold text-[#2C221E] tabular-nums sm:text-right">
                          {formatUSDPrecise(opt.estimatedMonthlyCost)}
                          <span className="ml-1 text-[10px] font-normal text-[#8A796E]">
                            /mo raw
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
