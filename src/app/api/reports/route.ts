import { nanoid } from "nanoid";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { formatPercent, formatUSDPrecise } from "@/lib/format";
import { checkRateLimit } from "@/lib/rate-limit";
import { CreateReportRequestSchema } from "@/lib/report-schema";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(ip, "reports");
    if (!rate.allowed) {
      return NextResponse.json(
        { error: rate.reason ?? "Too many requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = CreateReportRequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return NextResponse.json(
        {
          error: firstIssue || "Invalid report payload.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          error:
            "Report persistence is unavailable because DATABASE_URL is not configured.",
        },
        { status: 503 }
      );
    }

    const { email, company, role, spendBand, reportType, workloads, summary } =
      parsed.data;

    const id = nanoid(8);
    const currentMonthly = summary.totalCurrentCost;
    const optimizedMonthly = summary.totalOptimizedCost;
    const finalMonthly = summary.totalFinalWithMeterlineCost;
    const monthlySavings = summary.totalSavings;
    const annualSavings = monthlySavings * 12;

    await db.insert(reports).values({
      id,
      email: email ?? null,
      company: company ?? null,
      role: role ?? null,
      spendBand: spendBand ?? null,
      reportType,
      workloads,
      summary,
      currentMonthly,
      optimizedMonthly,
      finalMonthly,
      monthlySavings,
      annualSavings,
    });

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || req.nextUrl.origin;
    const url = `${baseUrl}/r/${id}`;

    let emailSent = false;

    if (email && process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const fromAddress =
          process.env.RESEND_FROM_EMAIL || "Meterline <onboarding@resend.dev>";

        const isPriceAlert = reportType === "price_alert";
        const subject = isPriceAlert
          ? `Meterline Price Alert Saved — Tracked Stack (${formatUSDPrecise(currentMonthly)}/mo)`
          : `Your Meterline Cost Audit: Save ${formatUSDPrecise(monthlySavings)}/mo (${formatUSDPrecise(annualSavings)}/yr)`;

        const textBody = [
          isPriceAlert
            ? "Your Meterline LLM price-drop alert is active."
            : "Your Meterline LLM API Cost Audit is ready.",
          "",
          `Current Monthly Cost:         ${formatUSDPrecise(currentMonthly)}`,
          `Optimized Same-Provider Cost: ${formatUSDPrecise(optimizedMonthly)}`,
          `Final with Meterline (20%):   ${formatUSDPrecise(finalMonthly)}`,
          `Estimated Monthly Savings:    ${formatUSDPrecise(monthlySavings)} (${formatPercent(summary.totalSavingsPercent)})`,
          `Estimated Annual Savings:     ${formatUSDPrecise(annualSavings)}`,
          "",
          `View your shareable report: ${url}`,
        ].join("\n");

        const htmlBody = `
          <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#F4EEE8;padding:32px 16px;color:#2C221E;">
            <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5DBD1;border-radius:16px;padding:28px;">
              <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#765B4B;text-transform:uppercase;letter-spacing:0.06em;">
                Meterline Cost Audit
              </p>
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;color:#2C221E;">
                ${
                  isPriceAlert
                    ? "Your stack price alert is saved"
                    : `Save ${formatUSDPrecise(monthlySavings)}/mo (${formatUSDPrecise(annualSavings)}/yr)`
                }
              </h1>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#5C4D44;">
                ${
                  isPriceAlert
                    ? "We saved your current workload configuration and will notify you when model pricing drops for your stack."
                    : "Here is your deterministic, zero-double-counting LLM API savings breakdown."
                }
              </p>
              <div style="background:#F2F4EE;border:1px solid #D9E0D2;border-radius:12px;padding:16px;margin-bottom:20px;">
                <div style="font-size:13px;color:#5C4D44;margin-bottom:6px;">
                  Current: <strong style="color:#2C221E;">${formatUSDPrecise(currentMonthly)}/mo</strong>
                  &nbsp;&rarr;&nbsp;
                  Final with Meterline: <strong style="color:#66745B;">${formatUSDPrecise(finalMonthly)}/mo</strong>
                </div>
                <div style="font-size:18px;font-weight:700;color:#66745B;">
                  -${formatUSDPrecise(monthlySavings)}/mo (${formatPercent(summary.totalSavingsPercent)} saved)
                </div>
              </div>
              <a href="${url}" style="display:inline-block;background:#765B4B;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 20px;border-radius:10px;">
                Open Shareable Report
              </a>
              <p style="margin:18px 0 0;font-size:12px;color:#8A796E;">
                Direct link: <a href="${url}" style="color:#765B4B;">${url}</a>
              </p>
            </div>
          </div>
        `;

        const { error: resendError } = await resend.emails.send({
          from: fromAddress,
          to: email,
          subject,
          text: textBody,
          html: htmlBody,
        });

        if (!resendError) {
          emailSent = true;
        }
      } catch {
        emailSent = false;
      }
    }

    return NextResponse.json(
      {
        id,
        url,
        path: `/r/${id}`,
        emailSent,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save report right now. Please try again." },
      { status: 500 }
    );
  }
}
