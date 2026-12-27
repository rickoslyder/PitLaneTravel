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
import { loaderFailure } from "@/lib/data-loader-error"
import { ActionState } from "@/types"
import { inArray } from "drizzle-orm"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Hard maximum unique race IDs per public coverage read. Sized for the complete six-series catalogue. */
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

function isPublicCoverageSummaryList(
  value: unknown
): value is PublicCoverageSummary[] {
  return (
    Array.isArray(value) &&
    value.every(
      row =>
        row !== null && typeof row === "object" && typeof row.raceId === "string"
    )
  )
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

/**
 * A failed read throws out of the cached function, so Next never stores it in
 * the data cache and `buildOnce` never shares it across build workers. Only a
 * summary list is ever cached.
 *
 * The key ends in "v2" because this read used to store an `{ isSuccess, data }`
 * envelope under ["public", "coverage-summaries"]. Next keeps data cache
 * entries across deployments, so the first deployment of the list shape found
 * envelopes under the old key and called `.map` on one ("b.map is not a
 * function", HTTP 500 on race pages). Change the key whenever the stored shape
 * changes. `validate` is the second line of defence for a shape nobody
 * versioned.
 */
const loadCachedPublicCoverage = cachedPublicRead(
  async (sortedIds: string[]): Promise<PublicCoverageSummary[]> => {
    const asOf = new Date()
    if (asOf.getTime() < missingTableCooldownUntil) {
      throw new Error("coverage_evidence table is unavailable")
    }
    try {
      const evidence = await db
        .select()
        .from(coverageEvidenceTable)
        .where(inArray(coverageEvidenceTable.raceId, sortedIds))
      return buildPublicCoverageSummaries(sortedIds, evidence, asOf)
    } catch (error) {
      if (isMissingCoverageTableError(error)) {
        missingTableCooldownUntil = asOf.getTime() + MISSING_TABLE_COOLDOWN_MS
      }
      console.error("[Coverage] Failed to get public coverage:", error)
      throw error
    }
  },
  ["public", "coverage-summaries", "v2"],
  {
    tags: [PUBLIC_CACHE_TAGS.coverage],
    revalidate: COVERAGE_CACHE_REVALIDATE_SECONDS,
    validate: isPublicCoverageSummaryList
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
  let summaries: PublicCoverageSummary[]
  try {
    summaries = await loadCachedPublicCoverage(sortedIds)
  } catch (error) {
    throw loaderFailure("getPublicCoverageSummariesAction", error)
  }

  const byId = new Map(summaries.map(row => [row.raceId, row]))
  return {
    isSuccess: true,
    message: "Coverage summaries retrieved successfully",
    data: ids
      .map(id => byId.get(id))
      .filter((row): row is PublicCoverageSummary => row != null)
  }
}
