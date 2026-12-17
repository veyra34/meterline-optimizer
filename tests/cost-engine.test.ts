import { describe, expect, it } from "vitest";
import { MODELS } from "../src/data/models";
import { calculateLineOptimization, rawMonthlyCost } from "../src/lib/cost-engine";
import { WorkloadLine } from "../src/types/workload";

describe("cost-engine", () => {
  it("calculates baseline raw monthly cost accurately", () => {
    const opus = MODELS.find((m) => m.id === "claude-opus-5.5")!;
    expect(rawMonthlyCost(opus, 1000, 1000, 1000)).toBeCloseTo(24.0, 4);
  });

  it("proves levers do not double-count in both primary and cross-provider passes", () => {
    const line: WorkloadLine = {
      id: "line-1",
      name: "Support Bot",
      provider: "Anthropic",
      modelId: "claude-opus-5.5",
      requestsPerMonth: 50_000,
      avgInputTokens: 1200,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cachedPrefixShare: 0.6,
      asyncBatchShare: 0.4,
    };

    const result = calculateLineOptimization(line, MODELS);

    for (const pass of [result.primary, result.crossProvider]) {
      const { downgrade, routing, caching, batch, meterline } = pass.savingsBreakdown;
      const sumSavings = downgrade + routing + caching + batch + meterline;
      expect(sumSavings).toBeCloseTo(pass.currentMonthlyCost - pass.finalWithMeterlineCost, 4);
    }
  });

  it("keeps primary recommendation within the user's current provider", () => {
    const line: WorkloadLine = {
      id: "line-2",
      name: "OpenAI Chat",
      provider: "OpenAI",
      modelId: "gpt-6.1-sol",
      requestsPerMonth: 25_000,
      avgInputTokens: 1000,
      avgOutputTokens: 250,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cachedPrefixShare: 0.5,
      asyncBatchShare: 0.2,
    };

    const result = calculateLineOptimization(line, MODELS);
    expect(result.primary.recommendedModel.provider).toBe("OpenAI");
  });

  it("applies zero batch discount for DeepSeek models", () => {
    const line: WorkloadLine = {
      id: "line-3",
      name: "DeepSeek Batch Job",
      provider: "DeepSeek",
      modelId: "deepseek-v4-pro",
      requestsPerMonth: 20_000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: "agentic",
      qualityRequirement: "frontier",
      cachedPrefixShare: 0.0,
      asyncBatchShare: 1.0,
    };

    const result = calculateLineOptimization(line, MODELS);
    expect(result.primary.savingsBreakdown.batch).toBe(0);
    expect(result.primary.savingsBreakdown.routing).toBe(0);
  });

  it("honors custom routingShareOverride when provided", () => {
    const line: WorkloadLine = {
      id: "line-4",
      name: "Custom Routed Chat",
      provider: "Anthropic",
      modelId: "claude-opus-5.5",
      requestsPerMonth: 10_000,
      avgInputTokens: 800,
      avgOutputTokens: 200,
      taskType: "chat",
      qualityRequirement: "frontier",
      cachedPrefixShare: 0,
      asyncBatchShare: 0,
      routingShareOverride: 0.1,
    };

    const result = calculateLineOptimization(line, MODELS);
    expect(result.primary.assumedRoutingShare).toBe(0.1);
  });

  it("throws an error for an unknown modelId", () => {
    const line: WorkloadLine = {
      id: "bad-line",
      name: "Unknown",
      provider: "OpenAI",
      modelId: "does-not-exist",
      requestsPerMonth: 100,
      avgInputTokens: 100,
      avgOutputTokens: 100,
      taskType: "chat",
      qualityRequirement: "cheapest",
      cachedPrefixShare: 0,
      asyncBatchShare: 0,
    };

    expect(() => calculateLineOptimization(line, MODELS)).toThrow("Unknown modelId");
  });
});