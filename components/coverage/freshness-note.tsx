import React from "react"
import {
  formatCoverageUtc,
  hasCurrentChainFreshness,
  type PublicCoverageSummary,
  type SettledCoverageSummary
} from "@/lib/public-coverage"

export function FreshnessNote({
  summary
}: {
  /** A settled summary has had its freshness checked by the server. */
  summary: PublicCoverageSummary | SettledCoverageSummary
}) {
  if (
    "derivedAt" in summary &&
    !hasCurrentChainFreshness(summary.freshUntil, summary.derivedAt)
  ) {
    return null
  }
  const formatted = formatCoverageUtc(summary.freshUntil)
  if (!formatted) return null

  return (
    <p className="text-muted-foreground text-sm" data-freshness-note="">
      Coverage current until {formatted}
    </p>
  )
}
