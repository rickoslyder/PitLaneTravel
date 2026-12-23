/**
 * Checks that a public read returned the rows it asked for.
 *
 * A query can come back well formed and still hold another query's rows (the
 * driver maps columns by position, so the wrong rows still decode into the
 * right shape). On the first production build of PR #392 the grandstand join
 * answered with the plain circuit list, which decoded into 72 circuits holding
 * one empty "grandstand" each, and the sitemap's history read answered with
 * rows whose slug was a circuit id. Nothing threw, the values were cached for
 * an hour, and the sitemap and the grandstand index published them.
 *
 * These checks run inside the loaders, before the value reaches the data
 * cache, and on a stored value read back from it. A failed check throws (the
 * read failed: nothing is cached, `next build` stops, an ISR refresh keeps the
 * last good page) instead of publishing guesses.
 */
import { DataLoaderError } from "@/lib/data-loader-error"
import { isSlugForm, isUuid } from "@/lib/slug-form"

/** A read returned rows that do not belong to its query. */
export class MisdeliveredReadError extends DataLoaderError {
  constructor(loader: string, detail: string) {
    super(loader, { cause: new Error(`Unexpected rows: ${detail}`) })
    this.name = "MisdeliveredReadError"
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/**
 * Why a circuits-with-grandstands list is wrong, or null when it holds. Every
 * circuit has a uuid and at least one stand, and every stand has its own uuid
 * and points back at that circuit.
 */
export function circuitsWithGrandstandsProblem(value: unknown): string | null {
  if (!Array.isArray(value)) return "not a list"
  for (const circuit of value) {
    if (!isRecord(circuit) || !isUuid(circuit.id)) {
      return "a circuit has no id"
    }
    if (typeof circuit.name !== "string" || circuit.name === "") {
      return "a circuit has no name"
    }
    const stands = circuit.grandstands
    if (!Array.isArray(stands) || stands.length === 0) {
      return `circuit ${circuit.id} has no grandstands`
    }
    for (const stand of stands) {
      if (!isRecord(stand) || !isUuid(stand.id)) {
        return `circuit ${circuit.id} has a grandstand without an id`
      }
      if (stand.circuitId !== circuit.id) {
        return `grandstand ${stand.id} does not belong to circuit ${circuit.id}`
      }
      if (typeof stand.name !== "string" || stand.name === "") {
        return `grandstand ${stand.id} has no name`
      }
    }
  }
  return null
}

export function isCircuitsWithGrandstands<T>(value: unknown): value is T[] {
  return circuitsWithGrandstandsProblem(value) === null
}

const RACE_STATUSES: readonly string[] = [
  "in_progress",
  "upcoming",
  "completed",
  "cancelled"
]

/**
 * Why the sitemap's stored read is wrong, or null when it holds. History rows
 * must carry a slug (never an id), a real race status and a timestamp, which a
 * circuit row or any other read's row does not.
 */
export function sitemapEntriesProblem(value: unknown): string | null {
  if (!isRecord(value)) return "not an object"
  const { series, races, racesWithHistory } = value
  if (!Array.isArray(series) || !Array.isArray(races)) return "missing lists"
  if (!Array.isArray(racesWithHistory)) return "missing history list"
  for (const row of series) {
    if (
      !isRecord(row) ||
      typeof row.slug !== "string" ||
      typeof row.isActive !== "boolean"
    ) {
      return "a series row has the wrong shape"
    }
  }
  for (const row of races) {
    if (
      !isRecord(row) ||
      typeof row.slug !== "string" ||
      !RACE_STATUSES.includes(row.status as string)
    ) {
      return "a race row has the wrong shape"
    }
  }
  for (const row of racesWithHistory) {
    if (!isRecord(row)) return "a history row is not an object"
    if (!isSlugForm(row.slug)) {
      return `a history row has ${row.slug ? "an id" : "no slug"} as its slug`
    }
    if (!RACE_STATUSES.includes(row.status as string)) {
      return "a history row has no race status"
    }
    if (!(row.updatedAt instanceof Date)) {
      return "a history row has no update time"
    }
  }
  return null
}

export function isSitemapEntries<T>(value: unknown): value is T {
  return sitemapEntriesProblem(value) === null
}

/**
 * Runs a read and checks what came back. A value that fails the check is read
 * once more, because a misdelivered answer is a one-off. A second failure
 * throws, so the bad value is never returned, cached or shared.
 */
export async function readConsistent<T>(
  loader: string,
  run: () => Promise<T>,
  problem: (value: T) => string | null
): Promise<T> {
  let detail: string | null = null
  for (let attempt = 1; attempt <= 2; attempt++) {
    const value = await run()
    detail = problem(value)
    if (detail === null) return value
    console.warn(
      `[read-integrity] ${loader} returned unexpected rows (${detail}); attempt ${attempt} of 2`
    )
  }
  throw new MisdeliveredReadError(loader, detail ?? "unknown")
}
