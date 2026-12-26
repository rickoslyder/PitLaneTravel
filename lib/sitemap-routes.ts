import { circuitHubPath } from "@/lib/circuit-hubs"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import { isSlugForm } from "@/lib/slug-form"

export { SITE_ORIGIN }

/**
 * Indexable static paths. /races/compare (an empty tool until races are
 * picked) is noindexed and left out. Cancelled races, noindexed stub
 * circuit hubs, and auth-gated routes stay out of the sitemap elsewhere.
 * Past race pages stay in.
 */
export const SITEMAP_STATIC_PATHS = [
  "/",
  "/races",
  "/races/map",
  "/f1-support-races",
  "/f1-support-races/2026",
  "/circuits",
  "/circuits/grandstands",
  "/plan",
  "/packages",
  "/flights",
  "/hotels",
  "/transport",
  "/about",
  "/faq",
  "/contact",
  "/help",
  "/cancellation",
  "/privacy",
  "/terms",
  "/image-credits",
  "/llms.txt"
] as const

export type SitemapStaticPath = (typeof SITEMAP_STATIC_PATHS)[number]

type StaticRouteMeta = {
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly"
  priority: number
}

export const SITEMAP_STATIC_ROUTE_META: Record<
  SitemapStaticPath,
  StaticRouteMeta
> = {
  "/": { changeFrequency: "daily", priority: 1 },
  "/races": { changeFrequency: "daily", priority: 1 },
  "/races/map": { changeFrequency: "weekly", priority: 0.9 },
  "/f1-support-races": { changeFrequency: "monthly", priority: 0.7 },
  "/f1-support-races/2026": { changeFrequency: "yearly", priority: 0.5 },
  "/circuits": { changeFrequency: "weekly", priority: 0.9 },
  "/circuits/grandstands": { changeFrequency: "weekly", priority: 0.9 },
  "/plan": { changeFrequency: "monthly", priority: 0.7 },
  "/packages": { changeFrequency: "weekly", priority: 0.7 },
  "/flights": { changeFrequency: "weekly", priority: 0.7 },
  "/hotels": { changeFrequency: "weekly", priority: 0.7 },
  "/transport": { changeFrequency: "weekly", priority: 0.7 },
  "/about": { changeFrequency: "monthly", priority: 0.6 },
  "/faq": { changeFrequency: "monthly", priority: 0.6 },
  "/contact": { changeFrequency: "monthly", priority: 0.5 },
  "/help": { changeFrequency: "monthly", priority: 0.5 },
  "/cancellation": { changeFrequency: "yearly", priority: 0.3 },
  "/privacy": { changeFrequency: "yearly", priority: 0.3 },
  "/terms": { changeFrequency: "yearly", priority: 0.3 },
  "/image-credits": { changeFrequency: "yearly", priority: 0.3 },
  "/llms.txt": { changeFrequency: "weekly", priority: 0.4 }
}

export function staticSitemapUrl(path: SitemapStaticPath): string {
  return path === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${path}`
}

export type SitemapChangeFrequency = "daily" | "weekly" | "monthly" | "yearly"

export type SitemapLink = {
  url: string
  lastModified?: Date
  changeFrequency: SitemapChangeFrequency
  priority: number
}

export type SitemapRaceRow = {
  slug: string | null
  status?: string | null
  updatedAt?: Date | string | null
}

/**
 * A race detail or history URL belongs in the sitemap when the race has a
 * slug. Past weekends stay listed beside upcoming races, and cancelled races
 * stay listed too: their pages are still published (HTTP 200, self-canonical,
 * no robots noindex), so leaving them out made the sitemap disagree with the
 * page. The race page does not noindex them.
 */
export function isSitemapIndexableRace(race: {
  slug: string | null
  status?: string | null
}): boolean {
  return race.slug != null
}

/** Production canonical: www origin, path only, no query or hash. */
export function isCanonicalSitemapUrl(url: string): boolean {
  if (url === SITE_ORIGIN) return true
  if (!url.startsWith(`${SITE_ORIGIN}/`)) return false
  const path = url.slice(SITE_ORIGIN.length)
  if (path.includes("?") || path.includes("#") || path.includes("//")) {
    return false
  }
  return !path.endsWith("/")
}

function modifiedAt(value: Date | string | null | undefined): Date | undefined {
  if (value == null) return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function putLink(links: Map<string, SitemapLink>, link: SitemapLink) {
  const existing = links.get(link.url)
  if (!existing) {
    links.set(link.url, link)
    return
  }
  const next = link.lastModified?.getTime() ?? -1
  const prev = existing.lastModified?.getTime() ?? -1
  if (next > prev) existing.lastModified = link.lastModified
}

/** One canonical race URL per slug, including races that have already finished. */
export function sitemapRaceDetailEntries(
  races: readonly SitemapRaceRow[]
): SitemapLink[] {
  const links = new Map<string, SitemapLink>()
  for (const race of races) {
    if (!isSitemapIndexableRace(race) || !race.slug) continue
    const lastModified = modifiedAt(race.updatedAt)
    putLink(links, {
      url: `${SITE_ORIGIN}/races/${race.slug}`,
      changeFrequency: "weekly",
      priority: 0.9,
      ...(lastModified ? { lastModified } : {})
    })
  }
  return [...links.values()]
}

/**
 * History pages exist only when a history row does. Past races are included.
 * Cancelled races with a history row stay in, matching the race detail rule.
 */
export function sitemapRaceHistoryEntries(
  races: readonly SitemapRaceRow[]
): SitemapLink[] {
  const links = new Map<string, SitemapLink>()
  for (const race of races) {
    // A race id in the slug position is not a URL: /races/<uuid>/history 404s.
    if (!isSitemapIndexableRace(race) || !isSlugForm(race.slug)) continue
    const lastModified = modifiedAt(race.updatedAt)
    putLink(links, {
      url: `${SITE_ORIGIN}/races/${race.slug}/history`,
      changeFrequency: "monthly",
      priority: 0.6,
      ...(lastModified ? { lastModified } : {})
    })
  }
  return [...links.values()]
}

/**
 * Circuit hub URLs for hubs the circuit page would index. Callers pass hubs
 * that already have a race, after dropping noindexed stubs.
 */
export function sitemapCircuitHubEntries(
  hubs: readonly { name: string; updatedAt?: Date | string | null }[]
): SitemapLink[] {
  return hubs.map(hub => {
    const lastModified = modifiedAt(hub.updatedAt)
    return {
      url: `${SITE_ORIGIN}${circuitHubPath(hub.name)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(lastModified ? { lastModified } : {})
    }
  })
}
