"use client";

import { SlidersHorizontal, Sparkles } from "lucide-react";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { IntakeBar } from "@/components/IntakeBar";
import { ResultsReport } from "@/components/ResultsReport";
import { TopBar } from "@/components/TopBar";
import { WorkloadCard } from "@/components/WorkloadCard";
import { MODELS } from "@/data/models";
import { calculateLineOptimization } from "@/lib/cost-engine";
import {
  aggregateOptimizationResults,
  buildPlainTextReport,
  createManualWorkload,
} from "@/lib/format";
import { ReportWorkloadSchema } from "@/lib/report-schema";
import { LineOptimizationResult, WorkloadLine } from "@/types/workload";

const WORKLOADS_STORAGE_KEY = "meterline_workloads_v1";
const storageListeners = new Set<() => void>();
let inMemoryWorkloadsRaw = "[]";

function subscribeWorkloadsStore(callback: () => void) {
  storageListeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === WORKLOADS_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getWorkloadsSnapshot(): string {
  try {
    return window.localStorage.getItem(WORKLOADS_STORAGE_KEY) ?? "[]";
  } catch {
    return inMemoryWorkloadsRaw;
  }
}

function getWorkloadsServerSnapshot(): string {
  return "[]";
}

function writeWorkloadsSnapshot(nextWorkloads: WorkloadLine[]) {
  const serialized = JSON.stringify(nextWorkloads);
  inMemoryWorkloadsRaw = serialized;
  try {
    if (nextWorkloads.length === 0) {
      window.localStorage.removeItem(WORKLOADS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(WORKLOADS_STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage quota/access errors; inMemoryWorkloadsRaw keeps session state
  }
  for (const listener of storageListeners) {
    listener();
  }
}

function parseWorkloadsSnapshot(raw: string): WorkloadLine[] {
  try {
    const parsedJson = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsedJson)) return [];
    const validLines: WorkloadLine[] = [];
    for (const item of parsedJson) {
      const check = ReportWorkloadSchema.safeParse(item);
      if (check.success) {
        validLines.push(check.data);
      }
    }
    return validLines;
  } catch {
    return [];
  }
}

export function WorkspaceShell() {
  const [prompt, setPrompt] = useState("");
  const workloadsSnapshot = useSyncExternalStore(
    subscribeWorkloadsStore,
    getWorkloadsSnapshot,
    getWorkloadsServerSnapshot
  );
  const workloads = useMemo(
    () => parseWorkloadsSnapshot(workloadsSnapshot),
    [workloadsSnapshot]
  );
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseFallbackNotice, setParseFallbackNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const updateWorkloads = (
    updater: WorkloadLine[] | ((prev: WorkloadLine[]) => WorkloadLine[])
  ) => {
    const current = parseWorkloadsSnapshot(getWorkloadsSnapshot());
    const next = typeof updater === "function" ? updater(current) : updater;
    writeWorkloadsSnapshot(next);
  };

  const results: LineOptimizationResult[] = useMemo(() => {
    return workloads.map((line) => calculateLineOptimization(line, MODELS));
  }, [workloads]);

  const summary = useMemo(() => {
    return aggregateOptimizationResults(results);
  }, [results]);

  const handleAddManual = () => {
    updateWorkloads((prev) => [
      ...prev,
      createManualWorkload(`manual-${Date.now()}-${prev.length + 1}`),
    ]);
    setParseError(null);
  };

  const handleUpdateWorkload = (updated: WorkloadLine) => {
    updateWorkloads((prev) =>
      prev.map((w) => (w.id === updated.id ? updated : w))
    );
  };

  const handleRemoveWorkload = (id: string) => {
    updateWorkloads((prev) => prev.filter((w) => w.id !== id));
  };

  const handleCopyReport = async () => {
    if (results.length === 0) return;
    const text = buildPlainTextReport(results, summary);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  };

  const handleParse = async () => {
    const trimmed = prompt.trim();
    if (trimmed.length < 5 || trimmed.length > 1500) {
      setParseError(
        "Please enter between 5 and 1,500 characters describing your workloads."
      );
      setParseFallbackNotice(false);
      return;
    }

    setIsParsing(true);
    setParseError(null);
    setParseFallbackNotice(false);

    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as {
        workloads?: WorkloadLine[];
        error?: string;
        fallbackToManual?: boolean;
      } | null;

      if (!response.ok || !data?.workloads?.length) {
        const message =
          data?.error ??
          (response.status === 429
            ? "Rate limit reached for AI intake. Please wait a minute or add workloads manually."
            : "We could not parse that description cleanly.");
        setParseError(message);
        setParseFallbackNotice(data?.fallbackToManual ?? true);
        return;
      }

      const normalized: WorkloadLine[] = data.workloads.map((item, idx) => {
        const matched = MODELS.find((m) => m.id === item.modelId);
        return {
          ...item,
          id: item.id || `parsed-${idx + 1}`,
          provider: matched ? matched.provider : item.provider,
        };
      });

      updateWorkloads(normalized);
    } catch {
      setParseError(
        "Unable to reach the AI intake endpoint right now."
      );
      setParseFallbackNotice(true);
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4EEE8] text-[#2C221E]">
      <TopBar
        onAddWorkload={handleAddManual}
        onCopyReport={handleCopyReport}
        copied={copied}
        canCopy={results.length > 0}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6">
        <IntakeBar
          prompt={prompt}
          onPromptChange={setPrompt}
          onParse={handleParse}
          onAddManual={handleAddManual}
          isParsing={isParsing}
          parseError={parseError}
          parseFallbackNotice={parseFallbackNotice}
        />

        {workloads.length === 0 ? (
          <section className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center py-6">
            <div className="w-full rounded-2xl border border-dashed border-[#E5DBD1] bg-white/85 px-6 py-12 text-center shadow-sm shadow-[#2C221E]/5">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#EBC3AD] bg-[#FFF4EC] text-[#B56B52]">
                <Sparkles className="h-5 w-5" />
              </div>
              <h1 className="mt-4 text-base font-semibold text-[#2C221E]">
                Start with a plain-English prompt or add a workload
              </h1>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5C4D44]">
                Click one of the example chips above and press{" "}
                <span className="font-semibold text-[#765B4B]">
                  Parse with AI
                </span>
                , or click{" "}
                <span className="font-semibold text-[#2C221E]">
                  + Add Workload
                </span>{" "}
                to model a workload manually with instant browser calculations.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAddManual}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#765B4B] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#2C221E]/5 transition-colors hover:bg-[#5E4739]"
                >
                  <span>+ Add Workload</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("ai-intake-prompt")?.focus()
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5DBD1] bg-white px-4 py-2 text-xs font-medium text-[#5C4D44] transition-colors hover:border-[#765B4B]/40 hover:text-[#2C221E]"
                >
                  <span>Focus Intake Box</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* Left Pane (~45%): Editable Workload Cards */}
            <section className="w-full space-y-3 lg:w-[45%]">
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#765B4B]" />
                  <h2 className="text-xs font-semibold tracking-wide text-[#5C4D44] uppercase">
                    Workloads ({workloads.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleAddManual}
                  className="cursor-pointer text-xs font-semibold text-[#765B4B] hover:text-[#5E4739] hover:underline"
                >
                  + Add Workload
                </button>
              </div>

              {workloads.map((line, idx) => (
                <WorkloadCard
                  key={line.id}
                  line={line}
                  index={idx}
                  totalCount={workloads.length}
                  result={results[idx]}
                  onChange={handleUpdateWorkload}
                  onRemove={handleRemoveWorkload}
                />
              ))}
            </section>

            {/* Right Pane (~55%, sticky on desktop): Live Optimization Report */}
            <aside className="w-full lg:sticky lg:top-5 lg:w-[55%]">
              <ResultsReport
                workloads={workloads}
                results={results}
                summary={summary}
              />
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
