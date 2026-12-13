/*
<ai_context>
Public coverage read model. Queries only the requested race IDs, derives summaries
against one asOf instant, and returns a safe projection. Admin matrix stays admin-only.
</ai_context>
*/

import { db } from "@/db/db"
import { coverageEvidenceTable } from "@/db/schema"
import {
  cachedPublicRead,
  COVERAGE_CACHE_REVALIDATE_SECONDS,
  PUBLIC_CACHE_TAGS
} from "@/lib/public-cache"
import {
  buildPublicCoverageSummaries,
  type PublicCoverageSummary
} from "@/lib/public-coverage"
import { ActionState } from "@/types"
import { inArray } from "drizzle-orm"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Hard maximum unique race IDs per public coverage read. Sized for the complete five-series catalogue. */
export const PUBLIC_COVERAGE_RACE_ID_MAX = 500

const MISSING_TABLE_COOLDOWN_MS = COVERAGE_CACHE_REVALIDATE_SECONDS * 1000
let missingTableCooldownUntil = 0

function isMissingCoverageTableError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const record = error as { code?: unknown; message?: unknown; cause?: unknown }
  if (record.code === "42P01") return true
  if (
    typeof record.message === "string" &&
    /relation ["']?coverage_evidence["']? does not exist/i.test(record.message)
  ) {
    return true
  }
  return record.cause ? isMissingCoverageTableError(record.cause) : false
}

function uniqueValidRaceIds(raceIds: readonly unknown[]): string[] {
  const seen = new Set<string>()
  const ids: string[] = []
  for (const value of raceIds) {
    if (typeof value !== "string" || !UUID_RE.test(value)) continue
    if (seen.has(value)) continue
    seen.add(value)
    ids.push(value)
  }
  return ids
}

const loadCachedPublicCoverage = cachedPublicRead(
  async (
    sortedIds: string[]
  ): Promise<ActionState<PublicCoverageSummary[]>> => {
    const asOf = new Date()
    if (asOf.getTime() < missingTableCooldownUntil) {
      return { isSuccess: false, message: "Failed to load coverage" }
    }

    try {
      const evidence = await db
        .select()
        .from(coverageEvidenceTable)
        .where(inArray(coverageEvidenceTable.raceId, sortedIds))

      return {
        isSuccess: true,
        message: "Coverage summaries retrieved successfully",
        data: buildPublicCoverageSummaries(sortedIds, evidence, asOf)
      }
    } catch (error) {
      if (isMissingCoverageTableError(error)) {
        missingTableCooldownUntil = asOf.getTime() + MISSING_TABLE_COOLDOWN_MS
      }
      console.error("[Coverage] Failed to get public coverage:", error)
      return { isSuccess: false, message: "Failed to load coverage" }
    }
  },
  ["public", "coverage-summaries"],
  {
    tags: [PUBLIC_CACHE_TAGS.coverage],
    revalidate: COVERAGE_CACHE_REVALIDATE_SECONDS
  }
)

export async function getPublicCoverageSummariesAction(
  raceIds: readonly unknown[]
): Promise<ActionState<PublicCoverageSummary[]>> {
  "use server"

  const ids = uniqueValidRaceIds(Array.isArray(raceIds) ? raceIds : [])
  if (ids.length > PUBLIC_COVERAGE_RACE_ID_MAX) {
    return { isSuccess: false, message: "Too many race IDs" }
  }
  if (ids.length === 0) {
    return {
      isSuccess: true,
      message: "Coverage summaries retrieved successfully",
      data: []
    }
  }

  const sortedIds = [...ids].sort()
  const result = await loadCachedPublicCoverage(sortedIds)
  if (!result.isSuccess) return result

  const byId = new Map(result.data.map(row => [row.raceId, row]))
  return {
    ...result,
    data: ids
      .map(id => byId.get(id))
      .filter((row): row is PublicCoverageSummary => row != null)
  }
}
