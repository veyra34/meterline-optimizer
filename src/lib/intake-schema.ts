import { z } from "zod";
import { MODELS } from "@/data/models";

const VALID_MODEL_IDS = new Set(MODELS.map((m) => m.id));

export const ParsedWorkloadLineSchema = z.object({
  name: z.string().min(1).max(80),
  provider: z.enum(["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"]),
  modelId: z.string().refine((id) => VALID_MODEL_IDS.has(id), {
    message: "Invalid modelId not in catalog",
  }),
  requestsPerMonth: z.number().finite().positive().max(100_000_000),
  avgInputTokens: z.number().finite().positive().max(200_000),
  avgOutputTokens: z.number().finite().positive().max(100_000),
  taskType: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  qualityRequirement: z.enum(["frontier", "good_enough", "cheapest"]),
  cachedPrefixShare: z.number().finite().min(0).max(1),
  asyncBatchShare: z.number().finite().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const ParseResponseSchema = z.object({
  workloads: z.array(ParsedWorkloadLineSchema).min(1).max(10),
});

export const ParseRequestSchema = z.object({
  prompt: z.string().trim().min(5).max(1500),
});

export type ParsedWorkloadLine = z.infer<typeof ParsedWorkloadLineSchema>;