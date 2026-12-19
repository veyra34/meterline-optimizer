"use client";

import { useState } from "react";
import { formatUSDPrecise } from "@/lib/format";
import { ModelTier, OptimizationPass } from "@/types/workload";

interface TopOptionsTableProps {
  primary: OptimizationPass;
  crossProvider: OptimizationPass;
}

const TIER_LABELS: Record<ModelTier, string> = {
  flagship: "Flagship",
  mid: "Mid-tier",
  small: "Small",
};

export function TopOptionsTable({
  primary,
  crossProvider,
}: TopOptionsTableProps) {
  const [scope, setScope] = useState<"primary" | "cross">("primary");
  const activePass = scope === "cross" ? crossProvider : primary;

  return (
    <div className="mt-3.5 border-t border-[#E5DBD1] pt-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-wide text-[#8A796E] uppercase">
          Top-3 Model Comparison
        </span>
        <div className="inline-flex rounded-lg border border-[#E5DBD1] bg-[#F4EEE8]/70 p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => setScope("primary")}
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
            onClick={() => setScope("cross")}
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

      <div className="overflow-x-auto rounded-xl border border-[#E5DBD1]">
        <table className="w-full min-w-[480px] border-collapse text-left text-xs">
          <thead className="border-b border-[#E5DBD1] bg-[#F4EEE8]/65 text-[10px] font-semibold tracking-wide text-[#5C4D44] uppercase">
            <tr>
              <th className="px-3 py-2">Model</th>
              <th className="px-2.5 py-2">Provider</th>
              <th className="px-2.5 py-2">Quality Tier</th>
              <th className="px-2.5 py-2 text-right">Monthly Cost</th>
              <th className="px-3 py-2">Trade-off Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5DBD1]">
            {activePass.topOptions.map((opt, idx) => {
              const isBest = idx === 0;
              return (
                <tr
                  key={`${scope}-${opt.model.id}`}
                  className={isBest ? "bg-[#F2F4EE]/60" : "bg-white"}
                >
                  <td className="px-3 py-2 font-semibold text-[#2C221E]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{opt.model.name}</span>
                      {isBest && (
                        <span className="rounded bg-[#F2F4EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#66745B] ring-1 ring-[#66745B]/25 ring-inset">
                          Best fit
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-2.5 py-2 text-[#5C4D44]">
                    {opt.model.provider}
                  </td>
                  <td className="px-2.5 py-2">
                    <span className="rounded bg-[#F4EEE8] px-1.5 py-0.5 text-[10px] font-medium text-[#5C4D44]">
                      {TIER_LABELS[opt.model.tier]}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono font-semibold text-[#2C221E] tabular-nums">
                    {formatUSDPrecise(opt.estimatedMonthlyCost)}
                  </td>
                  <td className="px-3 py-2 text-[11px] leading-snug text-[#5C4D44]">
                    {opt.tradeOff}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
