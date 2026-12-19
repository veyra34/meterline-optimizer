import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { reports } from "@/db/schema";

export const getPublicReportById = cache(async (id: string) => {
  if (!process.env.DATABASE_URL || !id) {
    return null;
  }

  const rows = await db
    .select({
      id: reports.id,
      workloads: reports.workloads,
      summary: reports.summary,
      currentMonthly: reports.currentMonthly,
      optimizedMonthly: reports.optimizedMonthly,
      finalMonthly: reports.finalMonthly,
      monthlySavings: reports.monthlySavings,
      annualSavings: reports.annualSavings,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .where(eq(reports.id, id))
    .limit(1);

  return rows[0] ?? null;
});

export async function getOgReportMetricsById(id: string) {
  if (!process.env.DATABASE_URL || !id) {
    return null;
  }

  const rows = await db
    .select({
      monthlySavings: reports.monthlySavings,
      annualSavings: reports.annualSavings,
      currentMonthly: reports.currentMonthly,
      finalMonthly: reports.finalMonthly,
    })
    .from(reports)
    .where(eq(reports.id, id))
    .limit(1);

  return rows[0] ?? null;
}
