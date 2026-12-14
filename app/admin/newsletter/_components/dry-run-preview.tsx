"use client"

import { useState } from "react"
import { Code2, FileText, ShieldCheck } from "lucide-react"
import {
  formatAdminDateTime,
  type AdminDryRunReportView
} from "@/lib/newsletter/admin-overview-model"
import { cn } from "@/lib/utils"

interface DryRunPreviewProps {
  report: AdminDryRunReportView
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

export function DryRunPreview({ report }: DryRunPreviewProps) {
  const [mode, setMode] = useState<"text" | "html">("text")

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-lg border bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 sm:col-span-2">
          <div className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Subject
          </div>
          <div className="mt-1 break-words text-sm font-semibold text-slate-900">
            {report.subject}
          </div>
          {report.previewText ? (
            <p className="text-muted-foreground mt-1 break-words text-xs">
              Preview text: {report.previewText}
            </p>
          ) : null}
        </div>

        <div className="min-w-0">
          <div className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Rendered at
          </div>
          <div className="mt-1 text-sm font-medium text-slate-900">
            {formatAdminDateTime(report.renderedAt)}
          </div>
          <p className="text-muted-foreground mt-1 text-xs">
            {report.itemCount} item{report.itemCount === 1 ? "" : "s"} rendered
          </p>
        </div>

        <div className="min-w-0">
          <div className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Dry-run audience estimate
          </div>
          {report.recipientSummary ? (
            <div className="mt-1 space-y-0.5 text-xs text-slate-700">
              <div className="text-sm font-semibold text-slate-900">
                {report.recipientSummary.eligibleSubscribers.toLocaleString(
                  "en-US"
                )}{" "}
                eligible
              </div>
              <div>
                Canary slice:{" "}
                {report.recipientSummary.wouldBeCanarySize === null
                  ? "Skipped (< 100 eligible)"
                  : `${report.recipientSummary.wouldBeCanarySize.toLocaleString("en-US")} recipients`}
              </div>
              <div>
                Distinct variants:{" "}
                {report.recipientSummary.distinctVariants.toLocaleString(
                  "en-US"
                )}
              </div>
            </div>
          ) : (
            <div className="text-muted-foreground mt-1 text-sm">—</div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap gap-2"
          role="group"
          aria-label="Dry-run preview mode"
        >
          <button
            type="button"
            aria-pressed={mode === "text"}
            onClick={() => setMode("text")}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              mode === "text"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <FileText className="size-4 shrink-0" aria-hidden="true" />
            Plain-text preview
          </button>

          <button
            type="button"
            aria-pressed={mode === "html"}
            onClick={() => setMode("html")}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              mode === "html"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <Code2 className="size-4 shrink-0" aria-hidden="true" />
            Stored HTML source ({formatByteSize(report.htmlByteLength)})
          </button>
        </div>

        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <ShieldCheck
            className="size-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          Safe text preview (no iframe or raw HTML injection).
        </p>
      </div>

      {mode === "text" ? (
        <div className="rounded-lg border bg-white p-4 shadow-inner">
          <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-800">
            {report.text ||
              "No plain-text body was stored in this dry-run report."}
          </pre>
        </div>
      ) : (
        <div className="rounded-lg border bg-slate-950 p-4 text-slate-100">
          <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-all font-mono text-xs leading-relaxed">
            <code>
              {report.html || "No HTML body was stored in this dry-run report."}
            </code>
          </pre>
        </div>
      )}
    </div>
  )
}
