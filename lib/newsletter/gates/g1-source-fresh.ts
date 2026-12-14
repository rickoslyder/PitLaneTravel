/*
<ai_context>
Gate 1 — official source re-checked just before sending. Fetches the item's
official source (and the secondary source for moves and cancellations) and
confirms the claim is still present. Fails when the source can't be fetched,
the claim is gone or changed, or source_checked_at is more than 24 hours old at
send time. Pure: fetch and the clock are injected, so tests need no network.
</ai_context>
*/

import { factClaimFragments } from "./claim"
import {
  errorMessage,
  gateFail,
  gatePass,
  type FetchLike,
  type GateResult,
  type NewsletterItemInput
} from "./types"

export const GATE_SOURCE_FRESH = "g1_source_fresh"
export const SOURCE_MAX_AGE_HOURS = 24

const REQUIRES_SECONDARY = new Set(["date-moved", "cancelled"])

export interface SourceFreshDeps {
  fetch: FetchLike
  now?: () => Date
  maxAgeHours?: number
  /** Whether the fetched source text still carries the item's claim. */
  claimPresent?: (sourceText: string, item: NewsletterItemInput) => boolean
}

function defaultClaimPresent(
  sourceText: string,
  item: NewsletterItemInput
): boolean {
  const fragments = factClaimFragments(item)
  if (fragments.length === 0) return sourceText.trim().length > 0
  const lower = sourceText.toLowerCase()
  // Every claimed value must be present — a source that only mentions the
  // field name, or only one value of a multi-value claim, does not confirm it.
  return fragments.every(fragment => lower.includes(fragment.toLowerCase()))
}

async function fetchSource(
  fetchFn: FetchLike,
  url: string,
  label: string
): Promise<{ ok: true; text: string } | { ok: false; reason: string }> {
  try {
    const res = await fetchFn(url)
    if (!res.ok) {
      return { ok: false, reason: `${label} returned HTTP ${res.status}` }
    }
    return { ok: true, text: await res.text() }
  } catch (err) {
    return {
      ok: false,
      reason: `${label} fetch failed: ${errorMessage(err)}`
    }
  }
}

export async function checkSourceFresh(
  item: NewsletterItemInput,
  deps: SourceFreshDeps
): Promise<GateResult> {
  const now = (deps.now ?? (() => new Date()))()
  const maxAgeHours = deps.maxAgeHours ?? SOURCE_MAX_AGE_HOURS
  const claimPresent = deps.claimPresent ?? defaultClaimPresent

  if (!item.sourceCheckedAt) {
    return gateFail(
      GATE_SOURCE_FRESH,
      { reason: "missing source_checked_at" },
      "no source_checked_at recorded for the item"
    )
  }
  const checkedAt = new Date(item.sourceCheckedAt)
  if (Number.isNaN(checkedAt.getTime())) {
    return gateFail(
      GATE_SOURCE_FRESH,
      {
        reason: "invalid source_checked_at",
        sourceCheckedAt: item.sourceCheckedAt
      },
      "source_checked_at is not a valid date"
    )
  }
  const ageHours = (now.getTime() - checkedAt.getTime()) / 3_600_000
  if (ageHours > maxAgeHours) {
    return gateFail(
      GATE_SOURCE_FRESH,
      { sourceCheckedAt: checkedAt.toISOString(), ageHours, maxAgeHours },
      `official source was last checked ${ageHours.toFixed(1)} hours ago (limit ${maxAgeHours}h)`
    )
  }

  if (!item.officialSourceUrl) {
    return gateFail(
      GATE_SOURCE_FRESH,
      { reason: "missing official_source_url" },
      "no official source URL on the item"
    )
  }

  const official = await fetchSource(
    deps.fetch,
    item.officialSourceUrl,
    "official source"
  )
  if (!official.ok) {
    return gateFail(
      GATE_SOURCE_FRESH,
      { url: item.officialSourceUrl, reason: official.reason },
      official.reason
    )
  }
  if (!claimPresent(official.text, item)) {
    return gateFail(
      GATE_SOURCE_FRESH,
      { url: item.officialSourceUrl },
      "the claim is gone or changed in the official source"
    )
  }

  const needsSecondary = REQUIRES_SECONDARY.has(item.changeType ?? "")
  if (needsSecondary) {
    if (!item.secondarySourceUrl) {
      return gateFail(
        GATE_SOURCE_FRESH,
        { changeType: item.changeType },
        "a move or cancellation needs a secondary source"
      )
    }
    const secondary = await fetchSource(
      deps.fetch,
      item.secondarySourceUrl,
      "secondary source"
    )
    if (!secondary.ok) {
      return gateFail(
        GATE_SOURCE_FRESH,
        { url: item.secondarySourceUrl, reason: secondary.reason },
        secondary.reason
      )
    }
    if (!claimPresent(secondary.text, item)) {
      return gateFail(
        GATE_SOURCE_FRESH,
        { url: item.secondarySourceUrl },
        "the claim is not confirmed by the secondary source"
      )
    }
  }

  return gatePass(GATE_SOURCE_FRESH, {
    sourceCheckedAt: checkedAt.toISOString(),
    ageHours,
    secondaryChecked: needsSecondary
  })
}
