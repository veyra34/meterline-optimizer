"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUSDPrecise } from "@/lib/format";
import { SavingsBreakdown } from "@/types/workload";

interface SavingsLeverChartProps {
  breakdown: SavingsBreakdown;
  totalCurrent: number;
  routingAssumptionLabel: string;
  routingHelperNote?: string;
}

interface ChartDatum {
  key: keyof SavingsBreakdown;
  name: string;
  shortName: string;
  amount: number;
  sharePct: number;
  fill: string;
  assumption?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartDatum }>;
}

function WarmTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length || !payload[0]?.payload) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#E5DBD1] bg-white px-3 py-2 text-xs shadow-md shadow-[#2C221E]/10">
      <div className="font-semibold text-[#2C221E]">{item.name}</div>
      <div className="mt-1 flex items-center gap-2 font-mono tabular-nums">
        <span className="font-semibold text-[#66745B]">
          -{formatUSDPrecise(item.amount)}/mo
        </span>
        <span className="text-[#8A796E]">({item.sharePct.toFixed(1)}%)</span>
      </div>
      {item.assumption && (
        <div className="mt-1 text-[10px] text-[#5C4D44]">{item.assumption}</div>
      )}
    </div>
  );
}

const emptySubscribe = () => () => {};

export function SavingsLeverChart({
  breakdown,
  totalCurrent,
  routingAssumptionLabel,
  routingHelperNote,
}: SavingsLeverChartProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const data: ChartDatum[] = [
    {
      key: "downgrade",
      name: "1. Downgrade",
      shortName: "Downgrade",
      amount: breakdown.downgrade,
      sharePct: totalCurrent > 0 ? (breakdown.downgrade / totalCurrent) * 100 : 0,
      fill: "#66745B",
    },
    {
      key: "routing",
      name: "2. Routing",
      shortName: "Routing",
      amount: breakdown.routing,
      sharePct: totalCurrent > 0 ? (breakdown.routing / totalCurrent) * 100 : 0,
      fill: "#C6A477",
      assumption: routingAssumptionLabel,
    },
    {
      key: "caching",
      name: "3. Caching",
      shortName: "Caching",
      amount: breakdown.caching,
      sharePct: totalCurrent > 0 ? (breakdown.caching / totalCurrent) * 100 : 0,
      fill: "#C4A58A",
    },
    {
      key: "batch",
      name: "4. Batch",
      shortName: "Batch",
      amount: breakdown.batch,
      sharePct: totalCurrent > 0 ? (breakdown.batch / totalCurrent) * 100 : 0,
      fill: "#765B4B",
    },
    {
      key: "meterline",
      name: "5. Meterline (20% off)",
      shortName: "Meterline",
      amount: breakdown.meterline,
      sharePct: totalCurrent > 0 ? (breakdown.meterline / totalCurrent) * 100 : 0,
      fill: "#66745B",
    },
  ];

  return (
    <div className="space-y-3">
      {/* Recharts Horizontal Bar Chart */}
      <div className="h-52 w-full rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/30 px-2 py-2.5">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#E5DBD1"
              />
              <XAxis
                type="number"
                tickFormatter={(val: number) => `$${Math.round(val)}`}
                tick={{ fill: "#8A796E", fontSize: 11 }}
                axisLine={{ stroke: "#E5DBD1" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                width={78}
                tick={{ fill: "#2C221E", fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#F4EEE8", opacity: 0.65 }}
                content={<WarmTooltip />}
              />
              <Bar dataKey="amount" radius={[0, 6, 6, 0]} barSize={20}>
                {data.map((entry) => (
                  <Cell key={entry.key} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[#8A796E]">
            Loading savings breakdown chart...
          </div>
        )}
      </div>

      {/* Exact Labeled Breakdown Rows (Zero Ambiguity + Routing Assumption) */}
      <div className="divide-y divide-[#E5DBD1] overflow-hidden rounded-xl border border-[#E5DBD1] bg-white">
        {data.map((item) => (
          <div
            key={item.key}
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: item.fill }}
              />
              <span className="font-medium text-[#2C221E]">{item.name}</span>
              {item.assumption && (
                <span
                  title="Conservative defaults: 40% simple classification, 25% chat/RAG/summarisation, 0% code/agentic."
                  className="rounded border border-[#E5DBD1] bg-[#F4EEE8]/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#5C4D44]"
                >
                  {item.assumption}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 font-mono tabular-nums">
              <span className="text-[11px] text-[#8A796E]">
                {item.sharePct.toFixed(1)}%
              </span>
              <span
                className={`font-semibold ${
                  item.amount > 0 ? "text-[#66745B]" : "text-[#8A796E]"
                }`}
              >
                -{formatUSDPrecise(item.amount)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {routingHelperNote && (
        <p className="px-0.5 text-[11px] leading-relaxed text-[#8A796E]">
          {routingHelperNote}
        </p>
      )}
    </div>
  );
}
