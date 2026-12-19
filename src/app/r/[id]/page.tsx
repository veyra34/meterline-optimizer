import { Activity, ArrowRight, Calendar, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ResultsReport } from "@/components/ResultsReport";
import { MODELS } from "@/data/models";
import { calculateLineOptimization } from "@/lib/cost-engine";
import {
  aggregateOptimizationResults,
  formatCompactNumber,
  formatPercent,
  formatUSDPrecise,
  QUALITY_LABELS,
  TASK_TYPE_LABELS,
} from "@/lib/format";
import { getPublicReportById } from "@/lib/reports-db";

type SharePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: SharePageProps): Promise<Metadata> {
  const { id } = await params;
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || undefined;

  let title = "Meterline Cost Audit";
  let description =
    "Deterministic LLM API savings breakdown across Downgrade, Routing, Caching, Batch, and Meterline.";

  try {
    const report = await getPublicReportById(id);
    if (report) {
      title = `Save ${formatUSDPrecise(report.monthlySavings)}/mo (${formatUSDPrecise(report.annualSavings)}/yr) — Meterline Cost Audit`;
      description = `Current ${formatUSDPrecise(report.currentMonthly)}/mo → Final with Meterline ${formatUSDPrecise(report.finalMonthly)}/mo across ${report.workloads.length} LLM workload${report.workloads.length === 1 ? "" : "s"}.`;
    }
  } catch {
    // Fall back to default metadata if database is unavailable
  }

  const ogImageUrl = `/r/${id}/opengraph-image`;

  return {
    metadataBase: appUrl ? new URL(appUrl) : undefined,
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function SharedReportContent({ params }: SharePageProps) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    notFound();
  }

  const results = report.workloads.map((line) =>
    calculateLineOptimization(line, MODELS)
  );
  const computedSummary =
    results.length > 0 ? aggregateOptimizationResults(results) : report.summary;

  const formattedDate = new Date(report.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      {/* Audit Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5DBD1] bg-white p-5 shadow-sm shadow-[#2C221E]/5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[#EBC3AD] bg-[#FFF4EC] px-2 py-0.5 text-[11px] font-semibold text-[#B56B52]">
              Public Share Audit
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8A796E]">
              <Calendar className="h-3 w-3" />
              {formattedDate}
            </span>
            <span className="font-mono text-[11px] text-[#8A796E]">
              ID: {report.id}
            </span>
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#2C221E]">
            LLM API Cost Optimization Audit
          </h1>
          <p className="mt-1 text-xs text-[#5C4D44]">
            Read-only snapshot of {report.workloads.length} workload
            {report.workloads.length === 1 ? "" : "s"} modeled with deterministic, non-overlapping savings levers.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#765B4B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#2C221E]/5 transition-colors hover:bg-[#5E4739]"
        >
          <span>Run your own estimate</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Split-Pane Read-Only View */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {/* Left Pane: Read-Only Workloads */}
        <section className="w-full space-y-3 lg:w-[42%]">
          <div className="flex items-center gap-2 px-0.5">
            <SlidersHorizontal className="h-4 w-4 text-[#765B4B]" />
            <h2 className="text-xs font-semibold tracking-wide text-[#5C4D44] uppercase">
              Audited Workloads ({report.workloads.length})
            </h2>
          </div>

          {report.workloads.map((line, idx) => {
            const model = MODELS.find((m) => m.id === line.modelId);
            return (
              <article
                key={line.id}
                className="rounded-2xl border border-[#E5DBD1] bg-white p-4 shadow-sm shadow-[#2C221E]/5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E5DBD1] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#E5DBD1] bg-[#F4EEE8]/70 font-mono text-[11px] font-semibold text-[#5C4D44]">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-[#2C221E]">
                      {line.name}
                    </h3>
                  </div>
                  <span className="rounded bg-[#F4EEE8] px-2 py-0.5 text-[11px] font-medium text-[#5C4D44]">
                    {line.provider}
                  </span>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="text-[10px] font-medium text-[#8A796E]">
                      Baseline Model
                    </dt>
                    <dd className="font-medium text-[#2C221E]">
                      {model?.name ?? line.modelId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium text-[#8A796E]">
                      Task / Quality
                    </dt>
                    <dd className="text-[#5C4D44]">
                      {TASK_TYPE_LABELS[line.taskType]} ·{" "}
                      {QUALITY_LABELS[line.qualityRequirement]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium text-[#8A796E]">
                      Requests / mo
                    </dt>
                    <dd className="font-mono font-medium text-[#2C221E] tabular-nums">
                      {formatCompactNumber(line.requestsPerMonth)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium text-[#8A796E]">
                      Avg Tokens (In / Out)
                    </dt>
                    <dd className="font-mono font-medium text-[#2C221E] tabular-nums">
                      {formatCompactNumber(line.avgInputTokens)} /{" "}
                      {formatCompactNumber(line.avgOutputTokens)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium text-[#8A796E]">
                      Cached Prefix
                    </dt>
                    <dd className="font-mono text-[#5C4D44]">
                      {formatPercent(line.cachedPrefixShare)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium text-[#8A796E]">
                      Async Batch
                    </dt>
                    <dd className="font-mono text-[#5C4D44]">
                      {formatPercent(line.asyncBatchShare)}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </section>

        {/* Right Pane: Read-Only Optimization Report */}
        <aside className="w-full lg:w-[58%]">
          <ResultsReport
            workloads={report.workloads}
            results={results}
            summary={computedSummary}
            readOnly
          />
        </aside>
      </div>
    </main>
  );
}

export default function SharedReportPage(props: SharePageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4EEE8] text-[#2C221E]">
      <header className="border-b border-[#E5DBD1] bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#765B4B] text-white shadow-sm shadow-[#2C221E]/5">
              <Activity className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <span className="text-base font-semibold tracking-tight text-[#2C221E]">
              Meterline
            </span>
            <span className="hidden rounded-md bg-[#F4EEE8] px-2 py-0.5 text-[11px] font-medium text-[#5C4D44] sm:inline-block">
              Shared Cost Audit
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#765B4B] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-[#2C221E]/5 transition-colors hover:bg-[#5E4739]"
          >
            <span>Run your own estimate</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6">
            <div className="rounded-2xl border border-[#E5DBD1] bg-white p-8 text-center text-sm text-[#5C4D44]">
              Loading shared Meterline cost audit...
            </div>
          </main>
        }
      >
        <SharedReportContent params={props.params} />
      </Suspense>
    </div>
  );
}
