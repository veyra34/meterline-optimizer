import { z } from "zod";
import { MODELS } from "@/data/models";

const VALID_MODEL_IDS = new Set(MODELS.map((m) => m.id));

export const ReportWorkloadSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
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
  routingShareOverride: z.number().finite().min(0).max(1).optional(),
  inferredFields: z.array(z.string()).optional(),
});

export const ReportSummarySchema = z.object({
  totalCurrentCost: z.number().finite().min(0),
  totalOptimizedCost: z.number().finite().min(0),
  totalFinalWithMeterlineCost: z.number().finite().min(0),
  totalSavings: z.number().finite().min(0),
  totalSavingsPercent: z.number().finite().min(0).max(1),
  breakdown: z.object({
    downgrade: z.number().finite().min(0),
    routing: z.number().finite().min(0),
    caching: z.number().finite().min(0),
    batch: z.number().finite().min(0),
    meterline: z.number().finite().min(0),
  }),
  totalCrossProviderFinalCost: z.number().finite().min(0),
  totalExtraCrossProviderSavings: z.number().finite().min(0),
  weightedAssumedRoutingShare: z.number().finite().min(0).max(1),
  isLowSavings: z.boolean(),
});

const OptionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined));

export const CreateReportRequestSchema = z
  .object({
    email: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => v === undefined || z.string().email().safeParse(v).success, {
        message: "Please enter a valid email address.",
      }),
    company: OptionalTrimmedString(120),
    role: OptionalTrimmedString(80),
    spendBand: OptionalTrimmedString(60),
    reportType: z.enum(["standard", "price_alert"]).default("standard"),
    workloads: z.array(ReportWorkloadSchema).min(1).max(20),
    summary: ReportSummarySchema,
  })
  .superRefine((data, ctx) => {
    if (data.reportType === "price_alert" && !data.email) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Email address is required for price drop alerts.",
      });
    }
  });

export type CreateReportRequest = z.infer<typeof CreateReportRequestSchema>;
