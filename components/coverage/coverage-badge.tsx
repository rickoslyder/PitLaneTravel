import React from "react"
import {
  coverageDepthLabel,
  offerAvailabilityLabel,
  type SettledCoverageSummary
} from "@/lib/public-coverage"
import { cn } from "@/lib/utils"

/** True when the badge has a positive fact to show on a detail page. */
export function coverageBadgeHasPositive(
  summary: SettledCoverageSummary
): boolean {
  return summary.tier != null || summary.liveOfferState === "current"
}

export function CoverageBadge({
  summary,
  compact = false,
  positiveOnly = false
}: {
  summary: SettledCoverageSummary
  compact?: boolean
  /** Show only a real coverage tier or current offers, never an empty state. */
  positiveOnly?: boolean
}) {
  const showDepth = !positiveOnly || summary.tier != null
  const showOffer = !positiveOnly || summary.liveOfferState === "current"
  if (!showDepth && !showOffer) return null

  const depth = coverageDepthLabel(summary.tier)
  const offer = offerAvailabilityLabel(summary.liveOfferState)
  const restrained = summary.tier == null || summary.tier === 0

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        compact ? "text-xs leading-tight" : "text-xs"
      )}
      data-coverage-badge=""
      data-coverage-tier={summary.tier == null ? "none" : String(summary.tier)}
      data-coverage-tone={restrained ? "muted" : "emphasis"}
    >
      {showDepth ? (
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2 py-0.5 font-medium",
            restrained
              ? "border-muted-foreground/20 bg-muted/40 text-muted-foreground"
              : "bg-secondary text-secondary-foreground border-transparent"
          )}
        >
          {depth}
        </span>
      ) : null}
      {showOffer ? (
        <span className="text-muted-foreground inline-flex items-center rounded-full border border-dashed px-2 py-0.5 font-medium">
          {offer}
        </span>
      ) : null}
    </div>
  )
}
