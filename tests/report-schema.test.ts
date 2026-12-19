import { describe, expect, it } from "vitest";
import { MODELS } from "../src/data/models";
import { calculateLineOptimization } from "../src/lib/cost-engine";
import {
  aggregateOptimizationResults,
  createStarterWorkloads,
} from "../src/lib/format";
import { CreateReportRequestSchema } from "../src/lib/report-schema";

describe("CreateReportRequestSchema", () => {
  const workloads = createStarterWorkloads();
  const results = workloads.map((w) => calculateLineOptimization(w, MODELS));
  const summary = aggregateOptimizationResults(results);

  it("allows anonymous standard report without email", () => {
    const parsed = CreateReportRequestSchema.safeParse({
      email: "",
      company: "Acme",
      role: "",
      spendBand: "$1,000 – $5,000 / mo",
      reportType: "standard",
      workloads,
      summary,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBeUndefined();
      expect(parsed.data.company).toBe("Acme");
      expect(parsed.data.role).toBeUndefined();
    }
  });

  it("requires a valid email when reportType is price_alert", () => {
    const missingEmail = CreateReportRequestSchema.safeParse({
      email: "",
      reportType: "price_alert",
      workloads,
      summary,
    });
    expect(missingEmail.success).toBe(false);

    const withEmail = CreateReportRequestSchema.safeParse({
      email: "eng@acme.com",
      reportType: "price_alert",
      workloads,
      summary,
    });
    expect(withEmail.success).toBe(true);
  });

  it("rejects malformed email addresses", () => {
    const invalid = CreateReportRequestSchema.safeParse({
      email: "not-an-email",
      reportType: "standard",
      workloads,
      summary,
    });
    expect(invalid.success).toBe(false);
  });
});
