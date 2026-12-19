import { ImageResponse } from "next/og";
import { formatUSDPrecise } from "@/lib/format";
import { getOgReportMetricsById } from "@/lib/reports-db";

export const alt = "Meterline Cost Audit";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let metrics: {
    monthlySavings: number;
    annualSavings: number;
    currentMonthly: number;
    finalMonthly: number;
  } | null = null;

  try {
    metrics = await getOgReportMetricsById(id);
  } catch {
    metrics = null;
  }

  const hasMetrics = metrics !== null;
  const monthlySavingsText = hasMetrics
    ? `${formatUSDPrecise(metrics!.monthlySavings)}/mo`
    : "LLM Cost Audit";
  const annualSavingsText = hasMetrics
    ? `${formatUSDPrecise(metrics!.annualSavings)} saved per year`
    : "Zero-double-counting savings breakdown";
  const currentText = hasMetrics
    ? `${formatUSDPrecise(metrics!.currentMonthly)}/mo`
    : "Baseline";
  const finalText = hasMetrics
    ? `${formatUSDPrecise(metrics!.finalMonthly)}/mo`
    : "With Meterline";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F4EEE8",
          padding: "48px 56px",
          fontFamily: "sans-serif",
          color: "#2C221E",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            backgroundColor: "#FFFFFF",
            border: "2px solid #E5DBD1",
            borderRadius: "28px",
            padding: "48px 54px",
          }}
        >
          {/* Header Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  backgroundColor: "#765B4B",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: "24px",
                  fontWeight: 700,
                }}
              >
                M
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#2C221E",
                  }}
                >
                  Meterline Cost Audit
                </span>
                <span
                  style={{
                    fontSize: "18px",
                    color: "#8A796E",
                  }}
                >
                  Same-provider deterministic optimization
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: "#F2F4EE",
                border: "1px solid #66745B",
                borderRadius: "999px",
                padding: "8px 18px",
                fontSize: "18px",
                fontWeight: 600,
                color: "#66745B",
              }}
            >
              Zero Double-Counting
            </div>
          </div>

          {/* Center Hero Metric */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <span
              style={{
                fontSize: "22px",
                fontWeight: 600,
                color: "#765B4B",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Estimated Savings
            </span>
            <span
              style={{
                fontSize: "76px",
                fontWeight: 800,
                lineHeight: 1.05,
                color: "#66745B",
              }}
            >
              {monthlySavingsText}
            </span>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 600,
                color: "#5C4D44",
              }}
            >
              {annualSavingsText}
            </span>
          </div>

          {/* Footer Cost Trajectory */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#F4EEE8",
              border: "1px solid #E5DBD1",
              borderRadius: "18px",
              padding: "22px 28px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 600,
                  color: "#5C4D44",
                }}
              >
                Current → Final with Meterline:
              </span>
              <span
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: "#2C221E",
                }}
              >
                {currentText}
              </span>
              <span style={{ fontSize: "24px", color: "#8A796E" }}>→</span>
              <span
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: "#66745B",
                }}
              >
                {finalText}
              </span>
            </div>

            <span
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "#765B4B",
              }}
            >
              meterline.ai
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
