import {
  doublePrecision,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { AggregatedOptimizationSummary } from "@/lib/format";
import type { WorkloadLine } from "@/types/workload";

export type ReportType = "standard" | "price_alert";

export const reports = pgTable("reports", {
  id: text("id").primaryKey(),
  // Private lead capture fields (never returned on public /r/[id])
  email: text("email"),
  company: text("company"),
  role: text("role"),
  spendBand: text("spend_band"),
  reportType: text("report_type").$type<ReportType>().notNull().default("standard"),

  // Public optimization payload
  workloads: jsonb("workloads").$type<WorkloadLine[]>().notNull(),
  summary: jsonb("summary").$type<AggregatedOptimizationSummary>().notNull(),
  currentMonthly: doublePrecision("current_monthly").notNull(),
  optimizedMonthly: doublePrecision("optimized_monthly").notNull(),
  finalMonthly: doublePrecision("final_monthly").notNull(),
  monthlySavings: doublePrecision("monthly_savings").notNull(),
  annualSavings: doublePrecision("annual_savings").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ReportRow = typeof reports.$inferSelect;
export type NewReportRow = typeof reports.$inferInsert;
