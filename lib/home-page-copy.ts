import { SERIES } from "@/config/series"

export type HomePageRace = {
  name: string
  date: string
  slug?: string | null
  series?: {
    slug?: string | null
    name?: string | null
    short_name?: string | null
  } | null
  circuit?: { name?: string | null } | null
}

export type HomePageCopy = {
  headline: string
  seoDescription: string
  seoShortDescription: string
  seoKeywords: string[]
}

export const FEATURED_CIRCUIT_PROFILES = [
  { id: "monaco", match: /monaco/i, preferredSeriesSlug: "f1" },
  { id: "silverstone", match: /silverstone/i, preferredSeriesSlug: "f1" },
  { id: "monza", match: /monza/i, preferredSeriesSlug: "f1" }
] as const

/** Series tab order on the home page, independent of the series seed order. */
export const HOME_SERIES_ORDER = [
  "f1",
  "motogp",
  "formula-e",
  "indycar",
  "wec",
  "nascar"
] as const

const HEADLINE_CANDIDATES: { label: string; match: RegExp }[] = [
  { label: "Monaco", match: /monaco grand prix/i },
  { label: "Le Mans", match: /le mans/i },
  { label: "The Indy 500", match: /indianapolis 500|\bindy 500\b/i },
  { label: "Silverstone", match: /british grand prix|silverstone/i },
  { label: "Monza", match: /italian grand prix|\bmonza\b/i },
  { label: "Spa", match: /belgian grand prix|\bspa\b/i }
]

const SERIES_BY_SLUG = new Map(SERIES.map(series => [series.slug, series]))

const BADGE_LABEL: Record<string, string> = {
  f1: "F1",
  motogp: "MotoGP",
  "formula-e": "Formula E",
  indycar: "IndyCar",
  wec: "WEC",
  nascar: "NASCAR"
}

/** The short series name used on home tabs and card chips. */
export function seriesBadgeLabel(slug: string): string {
  return BADGE_LABEL[slug] ?? SERIES_BY_SLUG.get(slug)?.shortName ?? slug
}

/** Title-tag order: the two endurance and stock car series come last. */
const TITLE_SERIES_ORDER = [
  "f1",
  "motogp",
  "formula-e",
  "indycar",
  "nascar",
  "wec"
]

export function homePageTitle(): string {
  const rank = (slug: string) => {
    const index = TITLE_SERIES_ORDER.indexOf(slug)
    return index === -1 ? TITLE_SERIES_ORDER.length : index
  }
  const names = SERIES.map(series => series.slug)
    .sort((a, b) => rank(a) - rank(b))
    .map(seriesBadgeLabel)
  return `Race weekend guides for ${andList(names)}`
}

const FALLBACK_SEO_KEYWORDS = [
  "F1 travel",
  "Formula 1 calendar",
  "MotoGP travel",
  "Formula E travel",
  "grandstand guides",
  "race calendar",
  "race weekend planning",
  "F1 tickets",
  "MotoGP tickets",
  "IndyCar travel",
  "NASCAR travel",
  "WEC travel",
  "race travel guides"
]

const FALLBACK_SERIES_NAMES = andListOf(
  HOME_SERIES_ORDER.map(slug => SERIES_BY_SLUG.get(slug)?.name ?? slug)
)

function andListOf(items: readonly string[]): string {
  if (items.length <= 2) return items.join(" and ")
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

export const HOME_PAGE_COPY_FALLBACK: HomePageCopy = {
  headline: "Formula 1. MotoGP. Formula E.",
  seoDescription: `Tickets and race travel guides for ${FALLBACK_SERIES_NAMES}. Where to sit, where to stay and the quickest way home after the flag.`,
  seoShortDescription: `Go like you've been before: tickets and race guides for ${FALLBACK_SERIES_NAMES}.`,
  seoKeywords: [...FALLBACK_SEO_KEYWORDS]
}

function seriesSlug(race: HomePageRace): string | null {
  const slug = race.series?.slug
  return slug ? slug : null
}

function seriesDisplayName(slug: string): string {
  return SERIES_BY_SLUG.get(slug)?.name ?? slug
}

function badgeLabel(slug: string): string {
  return BADGE_LABEL[slug] ?? SERIES_BY_SLUG.get(slug)?.shortName ?? slug
}

/**
 * The series the home page names: every series in the repository's series
 * configuration, in the hero's badge order. The list does not depend on which
 * series have a row or upcoming races in the database, so a series added to
 * the configuration is named, and counted, as soon as it ships.
 */
export function homeSeriesSlugs(): string[] {
  const ordered = HOME_SERIES_ORDER.filter(slug => SERIES_BY_SLUG.has(slug))
  const leftover = SERIES.map(series => series.slug)
    .filter(
      slug =>
        !HOME_SERIES_ORDER.includes(slug as (typeof HOME_SERIES_ORDER)[number])
    )
    .sort()
  return [...ordered, ...leftover]
}

export function andList(items: readonly string[]): string {
  if (items.length === 0) return ""
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

function raceTime(date: string): number {
  const time = new Date(date).getTime()
  return Number.isFinite(time) ? time : Number.POSITIVE_INFINITY
}

export function headlineFromRaces(races: readonly HomePageRace[]): string {
  const names: string[] = []
  for (const candidate of HEADLINE_CANDIDATES) {
    if (races.some(race => candidate.match.test(race.name))) {
      names.push(candidate.label)
    }
    if (names.length === 3) break
  }
  if (names.length < 3) {
    for (const slug of homeSeriesSlugs()) {
      const label = seriesDisplayName(slug)
      if (!names.includes(label)) names.push(label)
      if (names.length === 3) break
    }
  }
  if (names.length === 0) return HOME_PAGE_COPY_FALLBACK.headline
  return `${names.join(". ")}.`
}

function seoDescriptionFor(
  seriesNames: readonly string[],
  packagesLive: boolean
): string {
  if (seriesNames.length === 0) return HOME_PAGE_COPY_FALLBACK.seoDescription
  const packageSeries = seriesNames.filter(
    name => name === "Formula 1" || name === "MotoGP"
  )
  const otherSeries = seriesNames.filter(
    name => name !== "Formula 1" && name !== "MotoGP"
  )
  if (packagesLive && packageSeries.length > 0) {
    if (otherSeries.length > 0) {
      return `Race packages and VIP hospitality for ${andList(packageSeries)}, plus tickets and travel guides for ${andList(otherSeries)}. Where to sit, stay and get home.`
    }
    return `Race packages and VIP hospitality for ${andList(packageSeries)}, plus tickets and travel guides. Where to sit, stay and get home.`
  }
  return `Tickets and race travel guides for ${andList(seriesNames)}. Where to sit, where to stay and the quickest way home after the flag.`
}

function seoShortDescriptionFor(
  seriesNames: readonly string[],
  packagesLive: boolean
): string {
  if (seriesNames.length === 0)
    return HOME_PAGE_COPY_FALLBACK.seoShortDescription
  const packageSeries = seriesNames.filter(
    name => name === "Formula 1" || name === "MotoGP"
  )
  const otherSeries = seriesNames.filter(
    name => name !== "Formula 1" && name !== "MotoGP"
  )
  if (packagesLive && packageSeries.length > 0) {
    if (otherSeries.length > 0) {
      return `Go like you've been before: ${andList(packageSeries)} packages and VIP hospitality, plus tickets and race guides for ${andList(otherSeries)}.`
    }
    return `Go like you've been before: ${andList(packageSeries)} packages and VIP hospitality, plus tickets and race guides.`
  }
  return `Go like you've been before: tickets and race guides for ${andList(seriesNames)}.`
}

const KEYWORD_SERIES: { slug: string; pattern: RegExp }[] = [
  { slug: "formula-e", pattern: /formula e|\bFE\b/i },
  { slug: "f1", pattern: /\bF1\b|formula 1|formula one/i },
  { slug: "motogp", pattern: /motogp/i },
  { slug: "indycar", pattern: /indycar/i },
  { slug: "wec", pattern: /\bWEC\b|le mans/i },
  { slug: "nascar", pattern: /nascar/i }
]

export function keywordsForListedSeries(
  keywords: readonly string[],
  seriesSlugs: readonly string[]
): string[] {
  const listed = new Set(seriesSlugs)
  return keywords.filter(keyword => {
    const mentioned = KEYWORD_SERIES.filter(entry =>
      entry.pattern.test(keyword)
    ).map(entry => entry.slug)
    if (mentioned.length === 0) return true
    return mentioned.every(slug => listed.has(slug))
  })
}

export function buildHomePageCopy(
  races: readonly HomePageRace[],
  options: {
    packagesLive?: boolean
    seriesKeywords?: readonly string[]
  } = {}
): HomePageCopy {
  if (races.length === 0) return HOME_PAGE_COPY_FALLBACK
  const packagesLive = options.packagesLive ?? false
  const slugs = homeSeriesSlugs()
  const seriesNames = slugs.map(seriesDisplayName)
  const seoKeywords = options.seriesKeywords
    ? keywordsForListedSeries(options.seriesKeywords, slugs)
    : keywordsForListedSeries(FALLBACK_SEO_KEYWORDS, slugs)
  return {
    headline: headlineFromRaces(races),
    seoDescription: seoDescriptionFor(seriesNames, packagesLive),
    seoShortDescription: seoShortDescriptionFor(seriesNames, packagesLive),
    seoKeywords
  }
}

function circuitName(race: HomePageRace): string {
  return race.circuit?.name ?? ""
}

/**
 * The next race at a featured circuit, preferring the named series (F1 at
 * Monaco, not the earlier E-Prix) and then the earliest date.
 */
export function selectNextRaceForCircuit<T extends HomePageRace>(
  races: readonly T[],
  profile: (typeof FEATURED_CIRCUIT_PROFILES)[number]
): T | undefined {
  const atCircuit = races.filter(race => profile.match.test(circuitName(race)))
  if (atCircuit.length === 0) return undefined
  const preferred = atCircuit.filter(
    race => seriesSlug(race) === profile.preferredSeriesSlug
  )
  const pool = preferred.length > 0 ? preferred : atCircuit
  return [...pool].sort((a, b) => raceTime(a.date) - raceTime(b.date))[0]
}
