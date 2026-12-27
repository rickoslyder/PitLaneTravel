import { revalidatePath, revalidateTag, unstable_cache } from "next/cache"
import { buildOnce, isBuildPhase } from "@/lib/build-query-cache"
import { retryTransientPoolError } from "@/lib/transient-db-error"

export const PUBLIC_CACHE_REVALIDATE_SECONDS = 3600
export const COVERAGE_CACHE_REVALIDATE_SECONDS = 600

export const PUBLIC_CACHE_TAGS = {
  races: "races",
  raceHistory: "race-history",
  circuits: "circuits",
  hubCircuits: "hub-circuits",
  circuitTravel: "circuit-travel",
  grandstands: "grandstands",
  attractions: "attractions",
  transport: "transport",
  series: "series",
  seriesCalendar: "series-calendar",
  tickets: "tickets",
  packagesAvailability: "packages-availability",
  coverage: "coverage",
  companionLiveFeeds: "companion-live-feeds",
  sitemap: "sitemap"
} as const

export type PublicCacheTag =
  (typeof PUBLIC_CACHE_TAGS)[keyof typeof PUBLIC_CACHE_TAGS]

export const ALL_PUBLIC_CACHE_TAGS: readonly PublicCacheTag[] =
  Object.values(PUBLIC_CACHE_TAGS)

export const PUBLIC_REVALIDATE_PATHS = [
  "/",
  "/races",
  "/races/map",
  "/races/compare",
  "/circuits",
  "/circuits/grandstands",
  "/flights",
  "/hotels",
  "/transport",
  "/plan",
  "/sitemap.xml"
] as const

const DATE_TAG_KEY = "__pltDate"
const INVALID_DATE_TAG = "Invalid Date"

type EncodedDate = { [DATE_TAG_KEY]: string }

function isEncodedDate(value: unknown): value is EncodedDate {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const keys = Object.keys(value)
  return (
    keys.length === 1 &&
    keys[0] === DATE_TAG_KEY &&
    typeof (value as Record<string, unknown>)[DATE_TAG_KEY] === "string"
  )
}

function encodeDate(value: Date): EncodedDate {
  return {
    [DATE_TAG_KEY]: Number.isNaN(value.getTime())
      ? INVALID_DATE_TAG
      : value.toISOString()
  }
}

function decodeDate(value: EncodedDate): Date {
  const tagged = value[DATE_TAG_KEY]
  return tagged === INVALID_DATE_TAG ? new Date(NaN) : new Date(tagged)
}

export function encodeCachedDates(value: unknown): unknown {
  if (value instanceof Date) {
    return encodeDate(value)
  }
  if (Array.isArray(value)) {
    return value.map(encodeCachedDates)
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value)) {
      out[key] = encodeCachedDates(entry)
    }
    return out
  }
  return value
}

export function decodeCachedDates<T>(value: unknown): T {
  if (isEncodedDate(value)) {
    return decodeDate(value) as T
  }
  if (Array.isArray(value)) {
    return value.map(item => decodeCachedDates(item)) as T
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value)) {
      out[key] = decodeCachedDates(entry)
    }
    return out as T
  }
  return value as T
}

function isNextCacheStoreMissing(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  return (
    error.message.includes("incrementalCache missing") ||
    error.message.includes("static generation store missing")
  )
}

/** A read that must return rows came back with none. */
export class EmptyPublicReadError extends Error {
  constructor(keyParts: readonly string[]) {
    super(`Public read ${keyParts.join(":")} returned no rows`)
    this.name = "EmptyPublicReadError"
  }
}

function isEmptyRead(value: unknown): boolean {
  return value == null || (Array.isArray(value) && value.length === 0)
}

/**
 * Reads that are running right now in this process, by cache key and
 * arguments. The data cache does not share a refresh between requests: after a
 * deploy or when an entry goes stale, every request that arrives before the
 * first refresh finishes runs its own copy of the query. A burst of race page
 * requests then multiplies the same reads and exhausts the pooler's client
 * limit. Callers in one process share the running read instead. A read leaves
 * the map when it settles, so a failure is never kept. Request time only: a
 * build shares reads through buildOnce.
 */
const readsInFlight = new Map<string, Promise<unknown>>()

function shareRead<T>(key: string, run: () => Promise<T>): Promise<T> {
  const running = readsInFlight.get(key)
  if (running) return running as Promise<T>
  const started = run().finally(() => {
    if (readsInFlight.get(key) === started) readsInFlight.delete(key)
  })
  readsInFlight.set(key, started)
  return started
}

export function cachedPublicRead<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: {
    tags: readonly PublicCacheTag[]
    revalidate?: number
    /**
     * For a read whose pages cannot be right without rows (the stored circuit
     * list the home page checks its guides against). An empty answer is thrown
     * instead of returned, so it is never stored in the data cache, never
     * shared across build workers, and the caller sees a failure rather than a
     * list that quietly removes a section.
     */
    rejectEmpty?: boolean
    /**
     * Checks the shape of a value that came out of the data cache. Next keeps
     * stored entries across deployments, and an entry written by an older
     * build under the same key can have a different shape (a coverage read
     * once stored an `{ isSuccess, data }` envelope, now it stores the list).
     * A value that fails this check is not used: the read runs against the
     * database instead, so a stale shape never reaches the page. A database
     * failure from that read still throws.
     */
    validate?: (value: unknown) => value is TResult
  }
): (...args: TArgs) => Promise<TResult> {
  const read = options.rejectEmpty
    ? async (...args: TArgs): Promise<TResult> => {
        const result = await fn(...args)
        if (isEmptyRead(result)) throw new EmptyPublicReadError(keyParts)
        return result
      }
    : fn

  // One running read per key and arguments in this process, and a bounded
  // retry when the pooler has no room (request time only; see
  // lib/transient-db-error.ts). A failure after the retries still throws.
  // During `next build` buildOnce does the sharing, and a retry after a stalled
  // read must start a fresh query rather than join the stalled one.
  const readShared = (...args: TArgs): Promise<TResult> =>
    isBuildPhase()
      ? read(...args)
      : shareRead(JSON.stringify([keyParts, args]), () =>
          retryTransientPoolError(() => read(...args))
        )
  // Callers that skip the data cache get their own copy of the rows.
  const readCopy = async (...args: TArgs): Promise<TResult> =>
    decodeCachedDates<TResult>(encodeCachedDates(await readShared(...args)))

  // The build-time sharing sits inside unstable_cache, so every page still
  // records this read's tags and revalidate time.
  const cached = unstable_cache(
    async (...args: TArgs) =>
      encodeCachedDates(
        await buildOnce(JSON.stringify([keyParts, args]), () =>
          readShared(...args)
        )
      ),
    keyParts,
    {
      revalidate: options.revalidate ?? PUBLIC_CACHE_REVALIDATE_SECONDS,
      tags: [...options.tags]
    }
  )

  return async (...args: TArgs): Promise<TResult> => {
    try {
      const result = decodeCachedDates<TResult>(await cached(...args))
      if (options.validate && !options.validate(result)) {
        console.warn(
          `[public-cache] Ignoring a stored value with an unexpected shape for ${keyParts.join(":")}; reading from the database`
        )
        return await readCopy(...args)
      }
      return result
    } catch (error) {
      if (isNextCacheStoreMissing(error)) {
        return readCopy(...args)
      }
      throw error
    }
  }
}

export function revalidatePublicTags(...tags: PublicCacheTag[]): void {
  const unique = new Set(tags)
  for (const tag of unique) {
    try {
      revalidateTag(tag)
    } catch (error) {
      if (isNextCacheStoreMissing(error)) continue
      throw error
    }
  }
}

export function revalidatePublicPaths(...paths: string[]): void {
  const unique = new Set(paths)
  for (const pathname of unique) {
    try {
      revalidatePath(pathname)
    } catch (error) {
      if (isNextCacheStoreMissing(error)) continue
      throw error
    }
  }
}

export function revalidateAllPublicCaches(): void {
  revalidatePublicTags(...ALL_PUBLIC_CACHE_TAGS)
  revalidatePublicPaths(...PUBLIC_REVALIDATE_PATHS)
}
