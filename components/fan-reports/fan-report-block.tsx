import type { ReactNode } from "react"
import { createElement } from "react"
import { Users } from "lucide-react"
import { cn } from "@/lib/utils"

export const FAN_REPORT_LABEL = "Fan reports"
export const FAN_REPORT_NOT_OFFICIAL = "Not official guidance"
export const FAN_REPORT_NOTE =
  "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above."

const pill =
  "bg-card inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"

/** The two pills every fan report block carries. */
export function FanReportLabel({ className }: { className?: string }) {
  return (
    <p
      data-fan-report-label=""
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      <span className={cn(pill, "text-brand-text border-brand-text")}>
        <Users aria-hidden="true" className="size-3.5" />
        {FAN_REPORT_LABEL}
      </span>
      <span className={cn(pill, "text-muted-foreground")}>
        {FAN_REPORT_NOT_OFFICIAL}
      </span>
    </p>
  )
}

/**
 * A labelled block for fan tips and fan reports, kept apart from official
 * guidance: copper tint fill, dashed copper border, the "Fan reports" and
 * "Not official guidance" pills, then the caller's heading and items.
 *
 * - `heading` sits under the pills and above the standard line.
 * - `as="section"` with `labelledBy` for a block with its own heading.
 * - `compact` for a short list inside a card (thinner frame, smaller note).
 * - `note={null}` drops the standard line under the pills.
 */
export function FanReportBlock({
  as = "div",
  labelledBy,
  compact = false,
  note = FAN_REPORT_NOTE,
  heading,
  className,
  children
}: {
  heading?: ReactNode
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
        "bg-brand-tint border-copper-300 min-w-0 rounded-lg border-2 border-dashed",
        compact ? "p-3" : "p-5 sm:p-6",
        className
      )
    },
    <FanReportLabel />,
    heading ? <div className="mt-3">{heading}</div> : null,
    note ? (
      <p
        className={cn(
          "text-muted-foreground mt-2",
          compact ? "text-xs" : "text-sm"
        )}
      >
        {note}
      </p>
    ) : null,
    <div className={compact ? "mt-2" : "mt-4"}>{children}</div>
  )
}
