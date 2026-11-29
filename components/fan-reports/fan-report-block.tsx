import type { ReactNode } from "react"
import { createElement } from "react"
import { MessagesSquare } from "lucide-react"
import { cn } from "@/lib/utils"

export const FAN_REPORT_LABEL = "Fan reports"
export const FAN_REPORT_NOTE = "From fans who went. Not official information."

/** The visible label every fan report carries. */
export function FanReportLabel({ className }: { className?: string }) {
  return (
    <p
      data-fan-report-label=""
      className={cn(
        "bg-brand-tint text-foreground inline-flex items-center gap-1.5 rounded-full border border-[color:var(--brand)] px-2.5 py-0.5 text-xs font-semibold",
        className
      )}
    >
      <MessagesSquare aria-hidden="true" className="text-brand size-3.5" />
      {FAN_REPORT_LABEL}
    </p>
  )
}

/**
 * A labelled block for fan tips and fan reports, so they never read as
 * official facts. The label and the note are always visible.
 *
 * - `as="section"` with `labelledBy` for a block with its own heading.
 * - `compact` for a short list inside a card (no frame, smaller note).
 */
export function FanReportBlock({
  as = "div",
  labelledBy,
  compact = false,
  note = FAN_REPORT_NOTE,
  className,
  children
}: {
  as?: "div" | "section" | "aside"
  labelledBy?: string
  compact?: boolean
  note?: string | null
  className?: string
  children?: ReactNode
}) {
  return createElement(
    as,
    {
      "data-fan-report-block": "",
      "aria-labelledby": labelledBy,
      className: cn(
        "min-w-0",
        compact
          ? "border-t pt-4"
          : "bg-card rounded-lg border border-l-4 border-l-[color:var(--brand)] p-5 sm:p-6",
        className
      )
    },
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <FanReportLabel />
      {note ? (
        <p
          className={cn(
            "text-muted-foreground",
            compact ? "text-xs" : "text-sm"
          )}
        >
          {note}
        </p>
      ) : null}
    </div>,
    <div className={compact ? "mt-2" : "mt-4"}>{children}</div>
  )
}
