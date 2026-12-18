"use client";

import { ChevronDown, ChevronUp, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { MODELS } from "@/data/models";
import { DEFAULT_ROUTING_SPLITS } from "@/lib/cost-engine";
import {
  formatPercent,
  formatUSD,
  getModelsForProvider,
  pickModelForProvider,
  PROVIDERS,
  QUALITY_LABELS,
  TASK_TYPE_LABELS,
} from "@/lib/format";
import {
  LineOptimizationResult,
  Provider,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

interface WorkloadCardProps {
  line: WorkloadLine;
  index: number;
  totalCount: number;
  result: LineOptimizationResult;
  onChange: (updated: WorkloadLine) => void;
  onRemove: (id: string) => void;
}

function EstimatedBadge() {
  return (
    <span className="inline-flex items-center rounded border border-[#EBC3AD] bg-[#FFF4EC] px-1.5 py-0.5 text-[10px] font-medium text-[#B56B52]">
      estimated
    </span>
  );
}

export function WorkloadCard({
  line,
  index,
  totalCount,
  result,
  onChange,
  onRemove,
}: WorkloadCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const isCollapsible = totalCount >= 2;
  const isExpanded = !isCollapsible || !collapsed;

  const providerModels = getModelsForProvider(line.provider, MODELS);
  const inferred = new Set(line.inferredFields ?? []);

  const updateField = <K extends keyof WorkloadLine>(
    field: K,
    value: WorkloadLine[K]
  ) => {
    const nextInferred = (line.inferredFields ?? []).filter((f) => f !== field);
    onChange({
      ...line,
      [field]: value,
      inferredFields: nextInferred.length > 0 ? nextInferred : undefined,
    });
  };

  const handleProviderChange = (nextProvider: Provider) => {
    const currentModel = MODELS.find((m) => m.id === line.modelId);
    const nextModel = pickModelForProvider(
      nextProvider,
      currentModel?.tier,
      MODELS
    );
    const nextInferred = (line.inferredFields ?? []).filter(
      (f) => f !== "provider" && f !== "modelId"
    );
    onChange({
      ...line,
      provider: nextProvider,
      modelId: nextModel.id,
      inferredFields: nextInferred.length > 0 ? nextInferred : undefined,
    });
  };

  const defaultRoutingSplit = DEFAULT_ROUTING_SPLITS[line.taskType];
  const hasRoutingOverride = line.routingShareOverride !== undefined;
  const effectiveRoutingSplit =
    line.routingShareOverride ?? defaultRoutingSplit;

  const lineSavings = Math.max(
    0,
    result.primary.currentMonthlyCost - result.primary.finalWithMeterlineCost
  );

  return (
    <article className="rounded-2xl border border-[#E5DBD1] bg-white shadow-sm shadow-[#2C221E]/5">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#E5DBD1] bg-[#F4EEE8]/70 font-mono text-[11px] font-semibold text-[#5C4D44]">
            {index + 1}
          </span>
          <input
            type="text"
            value={line.name}
            aria-label={`Workload ${index + 1} name`}
            onChange={(e) => updateField("name", e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold text-[#2C221E] hover:border-[#E5DBD1] focus:border-[#765B4B] focus:bg-[#F4EEE8]/40 focus:outline-none"
          />
          {inferred.has("name") && <EstimatedBadge />}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden items-center gap-1.5 rounded-lg bg-[#F2F4EE] px-2 py-1 font-mono text-[11px] tabular-nums sm:flex">
            <span className="text-[#5C4D44]">
              {formatUSD(result.primary.currentMonthlyCost)}
            </span>
            <span className="text-[#8A796E]">→</span>
            <span className="font-semibold text-[#66745B]">
              {formatUSD(result.primary.finalWithMeterlineCost)}
            </span>
            {lineSavings > 0 && (
              <span className="text-[10px] text-[#66745B]">
                (-{formatUSD(lineSavings)})
              </span>
            )}
          </div>

          {isCollapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={isExpanded ? "Collapse workload card" : "Expand workload card"}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5DBD1] bg-[#F4EEE8]/60 px-2 py-1 text-[11px] font-medium text-[#5C4D44] transition-colors hover:border-[#765B4B]/40 hover:text-[#2C221E]"
            >
              {isExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              <span>{isExpanded ? "Collapse" : "Expand"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onRemove(line.id)}
            aria-label={`Delete ${line.name}`}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-transparent p-1.5 text-[#8A796E] transition-colors hover:border-[#E5C4C4] hover:bg-[#FAF5F4] hover:text-[#A46F78]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Editable Form Body */}
      {isExpanded && (
        <div className="space-y-3 border-t border-[#E5DBD1] bg-[#F4EEE8]/30 px-4 py-3.5">
          {/* Provider & Model */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1.5">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Provider
                </label>
                {inferred.has("provider") && <EstimatedBadge />}
              </div>
              <select
                value={line.provider}
                onChange={(e) =>
                  handleProviderChange(e.target.value as Provider)
                }
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C221E] focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-1.5">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Current Model
                </label>
                {inferred.has("modelId") && <EstimatedBadge />}
              </div>
              <select
                value={line.modelId}
                onChange={(e) => updateField("modelId", e.target.value)}
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C221E] focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              >
                {providerModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (${m.inputPricePer1M}/${m.outputPricePer1M})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Volume & Tokens */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Requests / mo
                </label>
                {inferred.has("requestsPerMonth") && <EstimatedBadge />}
              </div>
              <input
                type="number"
                min={1}
                max={100_000_000}
                step={1000}
                value={line.requestsPerMonth}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val)) {
                    updateField(
                      "requestsPerMonth",
                      Math.max(1, Math.min(100_000_000, Math.round(val)))
                    );
                  }
                }}
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 font-mono text-xs text-[#2C221E] tabular-nums focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Avg Input Tokens
                </label>
                {inferred.has("avgInputTokens") && <EstimatedBadge />}
              </div>
              <input
                type="number"
                min={1}
                max={200_000}
                step={50}
                value={line.avgInputTokens}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val)) {
                    updateField(
                      "avgInputTokens",
                      Math.max(1, Math.min(200_000, Math.round(val)))
                    );
                  }
                }}
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 font-mono text-xs text-[#2C221E] tabular-nums focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Avg Output Tokens
                </label>
                {inferred.has("avgOutputTokens") && <EstimatedBadge />}
              </div>
              <input
                type="number"
                min={1}
                max={100_000}
                step={25}
                value={line.avgOutputTokens}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val)) {
                    updateField(
                      "avgOutputTokens",
                      Math.max(1, Math.min(100_000, Math.round(val)))
                    );
                  }
                }}
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 font-mono text-xs text-[#2C221E] tabular-nums focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              />
            </div>
          </div>

          {/* Task Type & Quality Bar */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1.5">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Task Type
                </label>
                {inferred.has("taskType") && <EstimatedBadge />}
              </div>
              <select
                value={line.taskType}
                onChange={(e) =>
                  updateField("taskType", e.target.value as TaskType)
                }
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C221E] focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              >
                {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((t) => (
                  <option key={t} value={t}>
                    {TASK_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-1.5">
                <label className="text-[11px] font-medium text-[#5C4D44]">
                  Quality Requirement
                </label>
                {inferred.has("qualityRequirement") && <EstimatedBadge />}
              </div>
              <select
                value={line.qualityRequirement}
                onChange={(e) =>
                  updateField(
                    "qualityRequirement",
                    e.target.value as QualityRequirement
                  )
                }
                className="w-full rounded-lg border border-[#E5DBD1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C221E] focus:border-[#765B4B] focus:ring-2 focus:ring-[#765B4B]/15 focus:outline-none"
              >
                {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map(
                  (q) => (
                    <option key={q} value={q}>
                      {QUALITY_LABELS[q]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {/* Sliders: Caching, Batch, Routing Override */}
          <div className="space-y-2.5 pt-0.5">
            <div className="rounded-xl border border-[#E5DBD1] bg-white px-3 py-2">
              <div className="mb-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-medium text-[#5C4D44]">
                    Cached Prefix Share
                  </label>
                  {inferred.has("cachedPrefixShare") && <EstimatedBadge />}
                </div>
                <span className="font-mono text-xs font-semibold text-[#2C221E] tabular-nums">
                  {formatPercent(line.cachedPrefixShare)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={95}
                step={5}
                value={Math.round(line.cachedPrefixShare * 100)}
                aria-label="Cached prefix share percentage"
                onChange={(e) =>
                  updateField("cachedPrefixShare", Number(e.target.value) / 100)
                }
                className="meterline-range h-1.5 w-full cursor-pointer"
              />
            </div>

            <div className="rounded-xl border border-[#E5DBD1] bg-white px-3 py-2">
              <div className="mb-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-medium text-[#5C4D44]">
                    Async Batch Share
                  </label>
                  {inferred.has("asyncBatchShare") && <EstimatedBadge />}
                </div>
                <span className="font-mono text-xs font-semibold text-[#2C221E] tabular-nums">
                  {formatPercent(line.asyncBatchShare)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(line.asyncBatchShare * 100)}
                aria-label="Async batch share percentage"
                onChange={(e) =>
                  updateField("asyncBatchShare", Number(e.target.value) / 100)
                }
                className="meterline-range h-1.5 w-full cursor-pointer"
              />
              {line.provider === "DeepSeek" && line.asyncBatchShare > 0 && (
                <p className="mt-1 text-[10px] text-[#8A796E]">
                  DeepSeek does not offer a standard 24h batch discount (0% modeled).
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#E5DBD1] bg-white px-3 py-2">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-medium text-[#5C4D44]">
                    Routing Split Override
                  </label>
                  <span className="text-[10px] text-[#8A796E]">
                    {hasRoutingOverride
                      ? `(custom · default ${formatPercent(defaultRoutingSplit)})`
                      : `(using default ${formatPercent(defaultRoutingSplit)})`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {hasRoutingOverride && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField("routingShareOverride", undefined)
                      }
                      className="inline-flex cursor-pointer items-center gap-0.5 text-[10px] font-medium text-[#765B4B] hover:text-[#5E4739] hover:underline"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      <span>Reset</span>
                    </button>
                  )}
                  <span className="font-mono text-xs font-semibold text-[#2C221E] tabular-nums">
                    {formatPercent(effectiveRoutingSplit)}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(effectiveRoutingSplit * 100)}
                aria-label="Routing split override percentage"
                onChange={(e) =>
                  updateField(
                    "routingShareOverride",
                    Number(e.target.value) / 100
                  )
                }
                className="meterline-range h-1.5 w-full cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
