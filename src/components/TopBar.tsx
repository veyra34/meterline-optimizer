"use client";

import { Activity, Check, Copy } from "lucide-react";

interface TopBarProps {
  onAddWorkload: () => void;
  onCopyReport: () => void;
  copied: boolean;
  canCopy: boolean;
}

export function TopBar({
  onAddWorkload,
  onCopyReport,
  copied,
  canCopy,
}: TopBarProps) {
  return (
    <header className="border-b border-[#E5DBD1] bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#765B4B] text-white shadow-sm shadow-[#2C221E]/5">
            <Activity className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-semibold tracking-tight text-[#2C221E]">
              Meterline
            </span>
            <span className="hidden rounded-md bg-[#F4EEE8] px-2 py-0.5 text-[11px] font-medium text-[#5C4D44] sm:inline-block">
              LLM API Cost Optimizer
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddWorkload}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5DBD1] bg-white px-3 py-1.5 text-xs font-medium text-[#2C221E] shadow-sm shadow-[#2C221E]/5 transition-colors hover:border-[#765B4B]/40 hover:bg-[#F4EEE8]/60"
          >
            <span>+ Add Workload</span>
          </button>

          <button
            type="button"
            onClick={onCopyReport}
            disabled={!canCopy}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium shadow-sm shadow-[#2C221E]/5 transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
              copied
                ? "border border-[#66745B]/30 bg-[#F2F4EE] text-[#66745B]"
                : "bg-[#765B4B] text-white hover:bg-[#5E4739]"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied Report</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Report</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
