import { revalidatePath, revalidateTag, unstable_cache } from "next/cache"
import { buildOnce } from "@/lib/build-query-cache"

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

export function cachedPublicRead<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: {
    tags: readonly PublicCacheTag[]
    revalidate?: number
  }
): (...args: TArgs) => Promise<TResult> {
  // The build-time sharing sits inside unstable_cache, so every page still
  // records this read's tags and revalidate time.
  const cached = unstable_cache(
    async (...args: TArgs) =>
      encodeCachedDates(
        await buildOnce(JSON.stringify([keyParts, args]), () => fn(...args))
      ),
    keyParts,
    {
      revalidate: options.revalidate ?? PUBLIC_CACHE_REVALIDATE_SECONDS,
      tags: [...options.tags]
    }
  )

  return async (...args: TArgs): Promise<TResult> => {
    try {
      const result = await cached(...args)
      return decodeCachedDates<TResult>(result)
    } catch (error) {
      if (isNextCacheStoreMissing(error)) {
        return fn(...args)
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
