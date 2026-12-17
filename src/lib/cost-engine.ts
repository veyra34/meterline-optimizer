import {
  LineOptimizationResult,
  ModelOptionComparison,
  ModelSpec,
  OptimizationPass,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

export const DEFAULT_ROUTING_SPLITS: Record<TaskType, number> = {
  classification: 0.4,
  chat: 0.25,
  rag: 0.25,
  summarisation: 0.25,
  code: 0.0,
  agentic: 0.0,
};

export function rawMonthlyCost(
  model: ModelSpec,
  requests: number,
  avgIn: number,
  avgOut: number
): number {
  const inputCost = ((requests * avgIn) / 1_000_000) * model.inputPricePer1M;
  const outputCost = ((requests * avgOut) / 1_000_000) * model.outputPricePer1M;
  return inputCost + outputCost;
}

export function runOptimizationPass(
  line: WorkloadLine,
  currentModel: ModelSpec,
  catalog: ModelSpec[],
  allowCrossProvider: boolean
): OptimizationPass {
  const candidatePool = allowCrossProvider
    ? catalog
    : catalog.filter((m) => m.provider === currentModel.provider);

  const c0 = rawMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const eligibleModels = candidatePool
    .filter((m) => m.supportedTasks[line.taskType]?.includes(line.qualityRequirement))
    .sort(
      (a, b) =>
        rawMonthlyCost(a, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) -
        rawMonthlyCost(b, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
    );

  const cheapestEligible = eligibleModels[0];
  const recommendedModel =
    cheapestEligible &&
    rawMonthlyCost(cheapestEligible, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) < c0
      ? cheapestEligible
      : currentModel;

  const c1 = rawMonthlyCost(
    recommendedModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );
  const downgradeSavings = Math.max(0, c0 - c1);

  const routingPool = allowCrossProvider
    ? catalog
    : catalog.filter((m) => m.provider === recommendedModel.provider);

  const cheapestSmall = routingPool
    .filter((m) => m.tier === "small")
    .sort(
      (a, b) =>
        rawMonthlyCost(a, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) -
        rawMonthlyCost(b, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
    )[0];

  const baseRoutingShare = line.routingShareOverride ?? DEFAULT_ROUTING_SPLITS[line.taskType];
  const routeShare =
    recommendedModel.tier !== "small" && cheapestSmall && cheapestSmall.id !== recommendedModel.id
      ? baseRoutingShare
      : 0;

  const routedSmallModel = routeShare > 0 ? cheapestSmall : null;
  const smallFullCost = routedSmallModel
    ? rawMonthlyCost(routedSmallModel, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
    : c1;

  const c2 = c1 * (1 - routeShare) + smallFullCost * routeShare;
  const routingSavings = Math.max(0, c1 - c2);

  const applyCachingAndBatch = (model: ModelSpec, trafficShare: number) => {
    const reqs = line.requestsPerMonth * trafficShare;
    const totalIn = reqs * line.avgInputTokens;
    const totalOut = reqs * line.avgOutputTokens;

    const cachedTokens = totalIn * line.cachedPrefixShare;
    const uncachedIn = totalIn - cachedTokens;

    const uncachedInCost = (uncachedIn / 1_000_000) * model.inputPricePer1M;
    const cachedInCost = (cachedTokens / 1_000_000) * model.cacheReadPricePer1M;
    const outCost = (totalOut / 1_000_000) * model.outputPricePer1M;

    const afterCache = uncachedInCost + cachedInCost + outCost;

    const batchableCost = (uncachedInCost + outCost) * line.asyncBatchShare;
    const afterBatch = afterCache - batchableCost * model.batchDiscount;

    return { afterCache, afterBatch };
  };

  const primaryStats = applyCachingAndBatch(recommendedModel, 1 - routeShare);
  const routedStats =
    routedSmallModel && routeShare > 0
      ? applyCachingAndBatch(routedSmallModel, routeShare)
      : { afterCache: 0, afterBatch: 0 };

  const c3 = primaryStats.afterCache + routedStats.afterCache;
  const cachingSavings = Math.max(0, c2 - c3);

  const c4 = primaryStats.afterBatch + routedStats.afterBatch;
  const batchSavings = Math.max(0, c3 - c4);

  const c5 = c4 * 0.8;
  const meterlineSavings = Math.max(0, c4 - c5);

  const topOptions: ModelOptionComparison[] = eligibleModels.slice(0, 3).map((m) => ({
    model: m,
    estimatedMonthlyCost: rawMonthlyCost(
      m,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens
    ),
    qualityNote: `${m.tier.toUpperCase()} tier (${m.provider}) for ${line.taskType}`,
    tradeOff:
      m.tier === "small"
        ? "Lowest cost and latency; best for simple or high-volume tasks."
        : m.tier === "mid"
        ? "Balanced cost-to-quality ratio for general production traffic."
        : "Highest reasoning accuracy at higher token cost.",
  }));

  const scopeLabel = allowCrossProvider ? "across all providers" : `within ${currentModel.provider}`;
  const reason =
    recommendedModel.id !== currentModel.id
      ? `Switching from ${currentModel.name} to ${recommendedModel.name} (${scopeLabel}) meets your "${line.qualityRequirement}" bar for ${line.taskType} at a lower rate.`
      : `${currentModel.name} is already the lowest-cost option ${scopeLabel} for your "${line.qualityRequirement}" bar.`;

  return {
    recommendedModel,
    routedSmallModel,
    assumedRoutingShare: routeShare,
    currentMonthlyCost: c0,
    optimizedMonthlyCost: c4,
    finalWithMeterlineCost: c5,
    savingsBreakdown: {
      downgrade: downgradeSavings,
      routing: routingSavings,
      caching: cachingSavings,
      batch: batchSavings,
      meterline: meterlineSavings,
    },
    reason,
    topOptions,
  };
}

export function calculateLineOptimization(
  line: WorkloadLine,
  catalog: ModelSpec[]
): LineOptimizationResult {
  const currentModel = catalog.find((m) => m.id === line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${line.modelId}`);
  }

  const primary = runOptimizationPass(line, currentModel, catalog, false);
  const crossProvider = runOptimizationPass(line, currentModel, catalog, true);

  return {
    lineId: line.id,
    lineName: line.name,
    currentModel,
    primary,
    crossProvider,
    extraCrossProviderSavings: Math.max(
      0,
      primary.finalWithMeterlineCost - crossProvider.finalWithMeterlineCost
    ),
  };
}