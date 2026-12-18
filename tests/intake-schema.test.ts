import { describe, expect, it } from "vitest";
import { ParseResponseSchema } from "@/lib/intake-schema";

describe("intake-schema", () => {
  it("accepts a valid parsed workload array", () => {
    const valid = {
      workloads: [
        {
          name: "Support Bot",
          provider: "Anthropic",
          modelId: "claude-opus-5.5",
          requestsPerMonth: 40_000,
          avgInputTokens: 1000,
          avgOutputTokens: 250,
          taskType: "chat",
          qualityRequirement: "good_enough",
          cachedPrefixShare: 0.5,
          asyncBatchShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
        },
      ],
    };

    const result = ParseResponseSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("rejects an invented modelId not in the catalog", () => {
    const bad = {
      workloads: [
        {
          name: "Fake Model Bot",
          provider: "OpenAI",
          modelId: "gpt-99-ultra",
          requestsPerMonth: 10_000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityRequirement: "good_enough",
          cachedPrefixShare: 0,
          asyncBatchShare: 0,
          inferredFields: [],
        },
      ],
    };

    const result = ParseResponseSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects out-of-range caching share or negative requests", () => {
    const bad = {
      workloads: [
        {
          name: "Bad Numbers",
          provider: "Google",
          modelId: "gemini-4-hydrogen",
          requestsPerMonth: -500,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "classification",
          qualityRequirement: "cheapest",
          cachedPrefixShare: 1.5,
          asyncBatchShare: 0,
          inferredFields: [],
        },
      ],
    };

    const result = ParseResponseSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });
});