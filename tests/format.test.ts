import { describe, expect, it } from "vitest";
import { MODELS } from "../src/data/models";
import { calculateLineOptimization } from "../src/lib/cost-engine";
import {
  aggregateOptimizationResults,
  buildPlainTextReport,
  createStarterWorkloads,
  getModelsForProvider,
  pickModelForProvider,
} from "../src/lib/format";
import { WorkloadLine } from "../src/types/workload";

describe("format & portfolio aggregation helpers", () => {
  it("filters models strictly by selected provider", () => {
    const anthropicModels = getModelsForProvider("Anthropic", MODELS);
    expect(anthropicModels.length).toBe(3);
    expect(anthropicModels.every((m) => m.provider === "Anthropic")).toBe(true);
  });

  it("picks a matching tier model when switching providers", () => {
    const picked = pickModelForProvider("Groq", "small", MODELS);
    expect(picked.provider).toBe("Groq");
    expect(picked.tier).toBe("small");
  });

  it("aggregates starter workloads without double-counting", () => {
    const workloads = createStarterWorkloads();
    const results = workloads.map((w) => calculateLineOptimization(w, MODELS));
    const summary = aggregateOptimizationResults(results);

    const sumBreakdown =
      summary.breakdown.downgrade +
      summary.breakdown.routing +
      summary.breakdown.caching +
      summary.breakdown.batch +
      summary.breakdown.meterline;

    expect(sumBreakdown).toBeCloseTo(summary.totalSavings, 4);
    expect(summary.totalCurrentCost).toBeGreaterThan(summary.totalOptimizedCost);
    expect(summary.totalOptimizedCost).toBeGreaterThan(
      summary.totalFinalWithMeterlineCost
    );
    expect(summary.isLowSavings).toBe(false);
  });

  it("flags isLowSavings when total monthly savings are under $50", () => {
    const smallLine: WorkloadLine = {
      id: "tiny-line",
      name: "Low Volume Haiku",
      provider: "Anthropic",
      modelId: "claude-haiku-5.5",
      requestsPerMonth: 5_000,
      avgInputTokens: 500,
      avgOutputTokens: 150,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cachedPrefixShare: 0.2,
      asyncBatchShare: 0,
    };

    const results = [calculateLineOptimization(smallLine, MODELS)];
    const summary = aggregateOptimizationResults(results);

    expect(summary.totalSavings).toBeLessThan(50);
    expect(summary.isLowSavings).toBe(true);
  });

  it("formats a plain-text report with non-overlapping breakdown", () => {
    const workloads = createStarterWorkloads();
    const results = workloads.map((w) => calculateLineOptimization(w, MODELS));
    const summary = aggregateOptimizationResults(results);
    const report = buildPlainTextReport(results, summary);

    expect(report).toContain("METERLINE LLM API COST OPTIMIZATION REPORT");
    expect(report).toContain("Downgrade:");
    expect(report).toContain("Routing");
    expect(report).toContain("Meterline (20% off):");
    expect(report).toContain("Customer Support Assistant");
  });
});
