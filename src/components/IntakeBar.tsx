"use client";

import { AlertTriangle, Loader2, Sparkles } from "lucide-react";

export interface ExamplePromptChip {
  label: string;
  prompt: string;
}

export const EXAMPLE_PROMPT_CHIPS: ExamplePromptChip[] = [
  {
    label: "Support bot + ticket tagging",
    prompt:
      "We run a customer support chatbot on Claude Opus 5.5 handling about 40,000 chats a month (1,200 input, 300 output tokens, 60% cached). We also have a nightly job on GPT-6.1 Sol classifying 200,000 tickets/month (250 input, 20 output tokens) that can wait 24 hours. Good enough quality for chat, cheapest for tagging.",
  },
  {
    label: "Coding agent (frontier)",
    prompt:
      "Our engineering agent runs on GPT-6.1 Sol for 15,000 complex multi-step coding tasks per month, averaging 4,000 input tokens and 1,500 output tokens. It must stay frontier quality and runs live so nothing can be batched.",
  },
  {
    label: "DeepSeek overnight batch",
    prompt:
      "We summarize 50,000 research articles a month using DeepSeek V4 Pro (~2,000 input tokens, 400 output tokens). It runs as an overnight async job so 100% can be batched, and good enough quality is fine.",
  },
];

interface IntakeBarProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onParse: () => void;
  onAddManual: () => void;
  isParsing: boolean;
  parseError: string | null;
  parseFallbackNotice: boolean;
}

export function IntakeBar({
  prompt,
  onPromptChange,
  onParse,
  onAddManual,
  isParsing,
  parseError,
  parseFallbackNotice,
}: IntakeBarProps) {
  const trimmedLen = prompt.trim().length;

  return (
    <section className="mx-auto w-full max-w-4xl">
      <div className="rounded-2xl border border-[#E5DBD1] bg-white p-3.5 shadow-md shadow-[#2C221E]/5 sm:p-4">
        <label htmlFor="ai-intake-prompt" className="sr-only">
          Describe your LLM workloads in plain English
        </label>
        <textarea
          id="ai-intake-prompt"
          rows={3}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isParsing && trimmedLen >= 5) {
              e.preventDefault();
              onParse();
            }
          }}
          placeholder="Describe your LLM workloads in plain English (models, monthly requests, token sizes, caching, batching)..."
          className="w-full resize-none rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/45 px-3.5 py-2.5 text-sm leading-relaxed text-[#2C221E] placeholder:text-[#8A796E] focus:border-[#765B4B] focus:bg-white focus:ring-2 focus:ring-[#765B4B]/20 focus:outline-none"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[11px] font-medium text-[#8A796E]">
              Examples:
            </span>
            {EXAMPLE_PROMPT_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  onPromptChange(chip.prompt);
                  document.getElementById("ai-intake-prompt")?.focus();
                }}
                className="cursor-pointer rounded-full border border-[#E5DBD1] bg-[#F4EEE8]/70 px-2.5 py-1 text-[11px] font-medium text-[#5C4D44] transition-colors hover:border-[#765B4B]/50 hover:bg-[#FFF4EC] hover:text-[#2C221E]"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[11px] text-[#8A796E] sm:inline">
              {trimmedLen}/1500
            </span>
            <button
              type="button"
              onClick={onParse}
              disabled={isParsing || trimmedLen < 5}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#765B4B] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#2C221E]/5 transition-colors hover:bg-[#5E4739] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isParsing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{isParsing ? "Parsing..." : "Parse with AI"}</span>
            </button>
          </div>
        </div>

        {parseError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#E5C4C4] bg-[#FAF5F4] px-3.5 py-2.5 text-xs text-[#A46F78]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A46F78]" />
            <div className="space-y-0.5">
              <p className="font-medium text-[#2C221E]">{parseError}</p>
              {parseFallbackNotice && (
                <p className="text-[#5C4D44]">
                  You can still edit cards directly or click{" "}
                  <button
                    type="button"
                    onClick={onAddManual}
                    className="cursor-pointer font-semibold text-[#765B4B] underline underline-offset-2 hover:text-[#5E4739]"
                  >
                    + Add Workload
                  </button>{" "}
                  to calculate everything locally in your browser.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
