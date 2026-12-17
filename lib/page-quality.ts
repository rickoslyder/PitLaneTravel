import "server-only"

import rawScorecard from "@/data/generated/page-scorecard.json"
import {
  parsePageScorecard,
  type PageScorecardResult
} from "@/lib/page-quality-schema"

/**
 * Loads the committed page scorecard. The JSON is bundled with the server
 * code (never read from disk at request time) and validated before use, so a
 * malformed file produces a failure result rather than a crashed page.
 * Callers must already be behind the admin layout gate.
 */
export function loadPageScorecard(
  source: unknown = rawScorecard
): PageScorecardResult {
  try {
    return parsePageScorecard(source)
  } catch {
    return { isSuccess: false, message: "Page scorecard could not be read" }
  }
}
