/*
<ai_context>
Gate 7 — confidence must be high. A "high" item has an official primary source,
plus a second source for cancellations and moves, and no conflicting sources.
Anything below high is held, not sent.
</ai_context>
*/

import {
  gateFail,
  gatePass,
  type GateResult,
  type NewsletterItemInput
} from "./types"

export const GATE_CONFIDENCE = "g7_confidence"

const REQUIRES_SECONDARY = new Set(["date-moved", "cancelled"])

export function checkConfidence(item: NewsletterItemInput): GateResult {
  const confidence = (item.confidence ?? "").trim().toLowerCase()
  if (confidence !== "high") {
    return gateFail(
      GATE_CONFIDENCE,
      { confidence: item.confidence },
      `confidence is ${item.confidence || "missing"}, not high`
    )
  }

  if (!(item.officialSourceUrl ?? "").trim()) {
    return gateFail(
      GATE_CONFIDENCE,
      { reason: "missing official_source_url" },
      "a high-confidence item must have an official primary source"
    )
  }

  if (
    REQUIRES_SECONDARY.has(item.changeType ?? "") &&
    !(item.secondarySourceUrl ?? "").trim()
  ) {
    return gateFail(
      GATE_CONFIDENCE,
      { changeType: item.changeType },
      "a move or cancellation needs a second source to be high confidence"
    )
  }

  return gatePass(GATE_CONFIDENCE, { confidence: item.confidence })
}
