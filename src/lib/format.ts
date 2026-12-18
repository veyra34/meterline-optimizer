import { MODELS } from "@/data/models";
import {
  LineOptimizationResult,
  ModelSpec,
  ModelTier,
  Provider,
  QualityRequirement,
  SavingsBreakdown,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

export const PROVIDERS: Provider[] = [
  "Anthropic",
  "OpenAI",
  "Google",
  "DeepSeek",
  "Mistral",
  "Groq",
];

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat / Support",
  classification: "Classification / Tagging",
  summarisation: "Summarisation",
  code: "Code Generation",
  rag: "RAG / Retrieval",
  agentic: "Agentic Workflows",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export function formatUSD(amount: number): string {
  if (!Number.isFinite(amount)) return "$0.00";
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: abs >= 1000 ? 0 : 2,
    maximumFractionDigits: abs >= 1000 ? 0 : 2,
  });
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}

export function formatUSDPrecise(amount: number): string {
  if (!Number.isFinite(amount)) return "$0.00";
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}

export function formatPercent(ratio: number): string {
  if (!Number.isFinite(ratio)) return "0%";
  return `${Math.round(ratio * 100)}%`;
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("en-US");
}

export function getModelsForProvider(provider: Provider, catalog: ModelSpec[] = MODELS): ModelSpec[] {
  return catalog.filter((m) => m.provider === provider);
}

export function pickModelForProvider(
  provider: Provider,
  preferredTier?: ModelTier,
  catalog: ModelSpec[] = MODELS
): ModelSpec {
  const providerModels = getModelsForProvider(provider, catalog);
  if (preferredTier) {
    const tierMatch = providerModels.find((m) => m.tier === preferredTier);
    if (tierMatch) return tierMatch;
  }
  return providerModels[0] ?? catalog[0];
}

export function createStarterWorkloads(): WorkloadLine[] {
  return [
    {
      id: "starter-1",
      name: "Customer Support Assistant",
      provider: "Anthropic",
      modelId: "claude-opus-5.5",
      requestsPerMonth: 120_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 350,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cachedPrefixShare: 0.6,
      asyncBatchShare: 0.1,
    },
    {
      id: "starter-2",
      name: "Nightly Ticket Classifier",
      provider: "OpenAI",
      modelId: "gpt-6.1-sol",
      requestsPerMonth: 200_000,
      avgInputTokens: 600,
      avgOutputTokens: 80,
      taskType: "classification",
      qualityRequirement: "cheapest",
      cachedPrefixShare: 0.4,
      asyncBatchShare: 0.8,
    },
  ];
}

export function createManualWorkload(id: string): WorkloadLine {
  return {
    id,
    name: "New LLM Workload",
    provider: "OpenAI",
    modelId: "gpt-6.1-sol",
    requestsPerMonth: 50_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 250,
    taskType: "chat",
    qualityRequirement: "good_enough",
    cachedPrefixShare: 0.4,
    asyncBatchShare: 0.0,
  };
}

export interface AggregatedOptimizationSummary {
  totalCurrentCost: number;
  totalOptimizedCost: number;
  totalFinalWithMeterlineCost: number;
  totalSavings: number;
  totalSavingsPercent: number;
  breakdown: SavingsBreakdown;
  totalCrossProviderFinalCost: number;
  totalExtraCrossProviderSavings: number;
  weightedAssumedRoutingShare: number;
  isLowSavings: boolean;
}

export function aggregateOptimizationResults(
  results: LineOptimizationResult[]
): AggregatedOptimizationSummary {
  const breakdown: SavingsBreakdown = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    meterline: 0,
  };

  let totalCurrentCost = 0;
  let totalOptimizedCost = 0;
  let totalFinalWithMeterlineCost = 0;
  let totalCrossProviderFinalCost = 0;
  let totalExtraCrossProviderSavings = 0;
  let routingWeightSum = 0;
  let routingCostWeight = 0;

  for (const res of results) {
    const p = res.primary;
    totalCurrentCost += p.currentMonthlyCost;
    totalOptimizedCost += p.optimizedMonthlyCost;
    totalFinalWithMeterlineCost += p.finalWithMeterlineCost;

    breakdown.downgrade += p.savingsBreakdown.downgrade;
    breakdown.routing += p.savingsBreakdown.routing;
    breakdown.caching += p.savingsBreakdown.caching;
    breakdown.batch += p.savingsBreakdown.batch;
    breakdown.meterline += p.savingsBreakdown.meterline;

    totalCrossProviderFinalCost += res.crossProvider.finalWithMeterlineCost;
    totalExtraCrossProviderSavings += res.extraCrossProviderSavings;

    const linePostDowngrade = Math.max(0, p.currentMonthlyCost - p.savingsBreakdown.downgrade);
    routingWeightSum += p.assumedRoutingShare * linePostDowngrade;
    routingCostWeight += linePostDowngrade;
  }

  const totalSavings = Math.max(0, totalCurrentCost - totalFinalWithMeterlineCost);
  const totalSavingsPercent = totalCurrentCost > 0 ? totalSavings / totalCurrentCost : 0;
  const weightedAssumedRoutingShare =
    routingCostWeight > 0
      ? routingWeightSum / routingCostWeight
      : results.length > 0
      ? results.reduce((acc, r) => acc + r.primary.assumedRoutingShare, 0) / results.length
      : 0;

  return {
    totalCurrentCost,
    totalOptimizedCost,
    totalFinalWithMeterlineCost,
    totalSavings,
    totalSavingsPercent,
    breakdown,
    totalCrossProviderFinalCost,
    totalExtraCrossProviderSavings,
    weightedAssumedRoutingShare,
    isLowSavings: results.length > 0 && totalSavings < 50,
  };
}

export function buildPlainTextReport(
  results: LineOptimizationResult[],
  summary: AggregatedOptimizationSummary
): string {
  if (results.length === 0) {
    return "Meterline LLM API Cost Report — No workloads configured.";
  }

  const lines: string[] = [
    "METERLINE LLM API COST OPTIMIZATION REPORT",
    "==========================================",
    `Current Monthly Cost:         ${formatUSDPrecise(summary.totalCurrentCost)}`,
    `Optimized Cost (Same-Prov.):  ${formatUSDPrecise(summary.totalOptimizedCost)}`,
    `Final with Meterline (20%):   ${formatUSDPrecise(summary.totalFinalWithMeterlineCost)}`,
    `Total Monthly Savings:        ${formatUSDPrecise(summary.totalSavings)} (${formatPercent(summary.totalSavingsPercent)})`,
    "",
    "Sequential Savings Breakdown (Zero Double-Counting):",
    `- Downgrade:                  -${formatUSDPrecise(summary.breakdown.downgrade)}`,
    `- Routing (${formatPercent(summary.weightedAssumedRoutingShare)} split):        -${formatUSDPrecise(summary.breakdown.routing)}`,
    `- Caching:                    -${formatUSDPrecise(summary.breakdown.caching)}`,
    `- Batch:                      -${formatUSDPrecise(summary.breakdown.batch)}`,
    `- Meterline (20% off):        -${formatUSDPrecise(summary.breakdown.meterline)}`,
  ];

  if (summary.isLowSavings) {
    lines.push(
      "",
      "Note: Total monthly savings are under $50/month; your current setup is already well-optimized."
    );
  }

  if (summary.totalExtraCrossProviderSavings > 0.01) {
    lines.push(
      "",
      `Cross-Provider Opportunity: Switching providers could save ${formatUSDPrecise(summary.totalExtraCrossProviderSavings)} more/month (requires SDK/prompt re-tuning, rate-limit checks, and data-residency review).`
    );
  }

  lines.push("", "Workloads:");
  for (const r of results) {
    lines.push(
      `* ${r.lineName}: ${r.currentModel.name} -> ${r.primary.recommendedModel.name} | ${formatUSDPrecise(r.primary.currentMonthlyCost)} -> ${formatUSDPrecise(r.primary.finalWithMeterlineCost)}/mo (Routing split: ${formatPercent(r.primary.assumedRoutingShare)})`
    );
  }

  return lines.join("\n");
}
