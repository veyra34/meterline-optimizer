"use client";

import {
  ArrowUpRight,
  Bell,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  MailCheck,
  PhoneCall,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { AggregatedOptimizationSummary, formatUSDPrecise } from "@/lib/format";
import { WorkloadLine } from "@/types/workload";

interface ReportActionsCardProps {
  workloads: WorkloadLine[];
  summary: AggregatedOptimizationSummary;
}

interface SavedReportResult {
  id: string;
  url: string;
  path: string;
  emailSent: boolean;
  reportType: "standard" | "price_alert";
}

const SPEND_BANDS = [
  "Under $1,000 / mo",
  "$1,000 – $5,000 / mo",
  "$5,000 – $25,000 / mo",
  "$25,000 – $100,000 / mo",
  "$100,000+ / mo",
];

export function ReportActionsCard({
  workloads,
  summary,
}: ReportActionsCardProps) {
  // Standard Share & Save Form State
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedReport, setSavedReport] = useState<SavedReportResult | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Price Alert Form State (shown when totalSavings < $50)
  const [alertEmail, setAlertEmail] = useState("");
  const [isSavingAlert, setIsSavingAlert] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [savedAlert, setSavedAlert] = useState<SavedReportResult | null>(null);

  const isHighSavings = summary.totalSavings > 1000;
  const isLowSavings = summary.isLowSavings;

  const submitReport = async (
    type: "standard" | "price_alert",
    payloadEmail: string
  ) => {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: payloadEmail,
        company: type === "standard" ? company : undefined,
        role: type === "standard" ? role : undefined,
        spendBand: type === "standard" ? spendBand : undefined,
        reportType: type,
        workloads,
        summary,
      }),
    });

    const data = (await response.json().catch(() => null)) as {
      id?: string;
      url?: string;
      path?: string;
      emailSent?: boolean;
      error?: string;
    } | null;

    if (!response.ok || !data?.id) {
      throw new Error(
        data?.error || "Could not save report right now. Please try again."
      );
    }

    return {
      id: data.id,
      url: data.url || `/r/${data.id}`,
      path: data.path || `/r/${data.id}`,
      emailSent: Boolean(data.emailSent),
      reportType: type,
    };
  };

  const handleSaveStandard = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);

    try {
      const result = await submitReport("standard", email);
      setSavedReport(result);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to create share link."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePriceAlert = async (e: FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) {
      setAlertError("Please enter an email address for price drop alerts.");
      return;
    }
    setIsSavingAlert(true);
    setAlertError(null);

    try {
      const result = await submitReport("price_alert", alertEmail);
      setSavedAlert(result);
    } catch (err) {
      setAlertError(
        err instanceof Error ? err.message : "Failed to save price alert."
      );
    } finally {
      setIsSavingAlert(false);
    }
  };

  const handleCopyShareUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <div className="space-y-4">
      {/* High-Savings (> $1,000/mo) Prominent Mocha Card */}
      {isHighSavings && (
        <section className="rounded-2xl border border-[#5E4739] bg-[#765B4B] p-5 text-white shadow-md shadow-[#2C221E]/10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF4EC]">
                <PhoneCall className="h-3.5 w-3.5" />
                <span>High-Impact Savings Tier</span>
              </div>
              <h3 className="mt-2 text-base font-semibold tracking-tight text-white">
                Lock in {formatUSDPrecise(summary.totalSavings)}/mo (
                {formatUSDPrecise(summary.totalSavings * 12)}/yr) with Meterline
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#F4EEE8]">
                At your volume, a 15-minute architecture &amp; committed-capacity review with Meterline can secure dedicated throughput and validate your routing thresholds before rollout.
              </p>
            </div>

            <a
              href="mailto:founders@meterline.ai?subject=Meterline%20Committed%20Capacity%20Review"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#2C221E] shadow-sm transition-colors hover:bg-[#FFF4EC]"
            >
              <span>Book a Capacity Chat</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#765B4B]" />
            </a>
          </div>
        </section>
      )}

      {/* Low-Savings (< $50/mo) Price Drop Alert Form */}
      {isLowSavings && (
        <section className="rounded-2xl border border-[#EBC3AD] bg-[#FFF4EC] p-4 shadow-sm shadow-[#2C221E]/5">
          <div className="flex items-start gap-2.5">
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#B56B52]" />
            <div className="flex-1">
              <h3 className="text-xs font-semibold text-[#2C221E]">
                Tell me when prices drop for my stack
              </h3>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#5C4D44]">
                Since your stack is already well-optimized, leave your email and we will alert you if Anthropic, OpenAI, Google, DeepSeek, Mistral, or Groq cut rates for these workloads.
              </p>

              <form
                onSubmit={handleSavePriceAlert}
                className="mt-3 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-label="Email for price drop alerts"
                  className="flex-1 rounded-xl border border-[#EBC3AD] bg-white px-3 py-2 text-xs text-[#2C221E] placeholder:text-[#8A796E] focus:border-[#765B4B] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSavingAlert}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#765B4B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E4739] disabled:opacity-50"
                >
                  {isSavingAlert ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bell className="h-3.5 w-3.5" />
                  )}
                  <span>{isSavingAlert ? "Saving..." : "Notify Me"}</span>
                </button>
              </form>

              {alertError && (
                <p className="mt-2 rounded-lg border border-[#E5C4C4] bg-[#FAF5F4] px-3 py-1.5 text-[11px] text-[#A46F78]">
                  {alertError}
                </p>
              )}

              {savedAlert && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#66745B]/30 bg-[#F2F4EE] px-3 py-2 text-[11px] text-[#66745B]">
                  <span className="font-medium">
                    Price alert saved!{" "}
                    {savedAlert.emailSent
                      ? "Confirmation sent to your inbox."
                      : "Bookmark your stack snapshot:"}
                  </span>
                  <Link
                    href={savedAlert.path}
                    className="inline-flex items-center gap-1 font-mono font-semibold text-[#2C221E] underline underline-offset-2"
                  >
                    <span>{savedAlert.path}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Always-Available Save & Get Share Link Form */}
      <section className="rounded-2xl border border-[#E5DBD1] bg-white p-5 shadow-sm shadow-[#2C221E]/5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[#765B4B]" />
              <h3 className="text-sm font-semibold text-[#2C221E]">
                Save &amp; Get Share Link
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#5C4D44]">
              Generate a public read-only audit URL (<code className="font-mono text-[11px] text-[#765B4B]">/r/[id]</code>). Your email, company, role, and spend band stay private and are never shown on the shared page.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveStandard} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5C4D44]">
                Work Email <span className="text-[#8A796E]">(optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="w-full rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/35 px-3 py-2 text-xs text-[#2C221E] placeholder:text-[#8A796E] focus:border-[#765B4B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5C4D44]">
                Company <span className="text-[#8A796E]">(optional)</span>
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Labs"
                className="w-full rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/35 px-3 py-2 text-xs text-[#2C221E] placeholder:text-[#8A796E] focus:border-[#765B4B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5C4D44]">
                Role <span className="text-[#8A796E]">(optional)</span>
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="VP Engineering / ML Lead"
                className="w-full rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/35 px-3 py-2 text-xs text-[#2C221E] placeholder:text-[#8A796E] focus:border-[#765B4B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#5C4D44]">
                Monthly LLM Spend Band{" "}
                <span className="text-[#8A796E]">(optional)</span>
              </label>
              <select
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
                className="w-full rounded-xl border border-[#E5DBD1] bg-[#F4EEE8]/35 px-3 py-2 text-xs text-[#2C221E] focus:border-[#765B4B] focus:bg-white focus:outline-none"
              >
                <option value="">Select spend band</option>
                {SPEND_BANDS.map((band) => (
                  <option key={band} value={band}>
                    {band}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-[#8A796E]">
              {email.trim()
                ? "We will also email you the report link."
                : "Leave email blank for an instant anonymous share link."}
            </span>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#765B4B] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#2C221E]/5 transition-colors hover:bg-[#5E4739] disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              <span>{isSaving ? "Saving report..." : "Save & Get Share Link"}</span>
            </button>
          </div>
        </form>

        {saveError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[#E5C4C4] bg-[#FAF5F4] px-3.5 py-2 text-xs text-[#A46F78]"
          >
            {saveError}
          </div>
        )}

        {savedReport && (
          <div className="mt-3.5 rounded-xl border border-[#66745B]/35 bg-[#F2F4EE] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#66745B]">
                <Check className="h-4 w-4" />
                <span>Shareable audit saved</span>
                {savedReport.emailSent && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#66745B]">
                    <MailCheck className="h-3 w-3" />
                    Email sent
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleCopyShareUrl(savedReport.url)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#66745B]/30 bg-white px-2.5 py-1 text-[11px] font-medium text-[#2C221E] transition-colors hover:bg-[#F4EEE8]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3 w-3 text-[#66745B]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#765B4B]" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Link
                href={savedReport.path}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#765B4B] underline underline-offset-2 hover:text-[#5E4739]"
              >
                <span>{savedReport.path}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <span className="text-[11px] text-[#5C4D44]">
                ({savedReport.url})
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
