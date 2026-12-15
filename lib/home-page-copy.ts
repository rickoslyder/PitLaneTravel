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
  seriesBadge: string
  heroSubline: string
  calendarStat: string
  upcomingIntro: string
  ctaIntro: string
  whyChooseTitle: string
  whyChooseDescription: string
  championshipsAnswer: string
  seoDescription: string
  seoShortDescription: string
  seoKeywords: string[]
}

export const FEATURED_CIRCUIT_PROFILES = [
  { id: "monaco", match: /monaco/i, preferredSeriesSlug: "f1" },
  { id: "silverstone", match: /silverstone/i, preferredSeriesSlug: "f1" },
  { id: "monza", match: /monza/i, preferredSeriesSlug: "f1" }
] as const

/** Badge order used on the home hero, independent of the series seed order. */
const HOME_SERIES_ORDER = [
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
  seriesBadge: HOME_SERIES_ORDER.map(slug => BADGE_LABEL[slug]).join(" · "),
  heroSubline: `Tickets and race guides for ${FALLBACK_SERIES_NAMES}. The seat, the hotel and the way home, already worked out.`,
  calendarStat: `${FALLBACK_SERIES_NAMES}, this season and next.`,
  upcomingIntro: "Upcoming events from the race calendar.",
  ctaIntro: `Open the ${FALLBACK_SERIES_NAMES} calendar and start from a real event.`,
  whyChooseTitle: "Six series, one place",
  whyChooseDescription: `${HOME_SERIES_ORDER.map(slug => BADGE_LABEL[slug])
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1")} on one calendar.`,
  championshipsAnswer: `The calendar currently has ${FALLBACK_SERIES_NAMES}, this season and next, with seat guides, tickets and travel on each race page.`,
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

function yearOf(date: string): number | null {
  const time = new Date(date).getTime()
  if (!Number.isFinite(time)) return null
  return new Date(time).getUTCFullYear()
}

function formatThroughDate(iso: string): string | null {
  const time = new Date(iso).getTime()
  if (!Number.isFinite(time)) return null
  const date = new Date(time)
  const day = date.getUTCDate()
  const month = date.toLocaleString("en-US", { month: "long", timeZone: "UTC" })
  const year = date.getUTCFullYear()
  return `${month} ${day}, ${year}`
}

function headlineFromRaces(races: readonly HomePageRace[]): string {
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

function heroSublineFor(
  seriesNames: readonly string[],
  packagesLive: boolean
): string {
  if (seriesNames.length === 0) return HOME_PAGE_COPY_FALLBACK.heroSubline
  const packageSeries = seriesNames.filter(
    name => name === "Formula 1" || name === "MotoGP"
  )
  const otherSeries = seriesNames.filter(
    name => name !== "Formula 1" && name !== "MotoGP"
  )
  if (packagesLive && packageSeries.length > 0) {
    if (otherSeries.length > 0) {
      return `Race packages and VIP hospitality for ${andList(packageSeries)}, plus tickets and race guides for ${andList(otherSeries)}. The seat, the hotel and the way home, already worked out.`
    }
    return `Race packages and VIP hospitality for ${andList(packageSeries)}, plus tickets and race guides. The seat, the hotel and the way home, already worked out.`
  }
  return `Tickets and race guides for ${andList(seriesNames)}. The seat, the hotel and the way home, already worked out.`
}

function calendarStatFor(
  seriesNames: readonly string[],
  races: readonly HomePageRace[],
  asOf: Date
): string {
  if (seriesNames.length === 0) return HOME_PAGE_COPY_FALLBACK.calendarStat
  const years = new Set(
    races
      .map(race => yearOf(race.date))
      .filter((year): year is number => year != null)
  )
  const thisYear = asOf.getUTCFullYear()
  const hasThis = years.has(thisYear)
  const hasNext = years.has(thisYear + 1)
  let when = ""
  if (hasThis && hasNext) when = ", this season and next"
  else if (hasNext) when = ", next season"
  else if (hasThis) when = ", this season"
  return `${andList(seriesNames)}${when}.`
}

function upcomingIntroFor(
  seriesNames: readonly string[],
  races: readonly HomePageRace[]
): string {
  if (races.length === 0) return HOME_PAGE_COPY_FALLBACK.upcomingIntro
  const count = races.length
  const noun = count === 1 ? "race" : "races"
  const last = [...races]
    .sort((a, b) => raceTime(a.date) - raceTime(b.date))
    .at(-1)
  const through = last ? formatThroughDate(last.date) : null
  const across = seriesNames.length > 0 ? ` across ${andList(seriesNames)}` : ""
  const until = through ? `, through ${through}` : ""
  return `${count} upcoming ${noun}${across}${until}.`
}

const SERIES_COUNT_WORDS = [
  "No series",
  "One series",
  "Two series",
  "Three series",
  "Four series",
  "Five series",
  "Six series"
]

function seriesCountLabel(count: number): string {
  return SERIES_COUNT_WORDS[count] ?? `${count} series`
}

function seasonClause(races: readonly HomePageRace[], asOf: Date): string {
  const years = new Set(
    races
      .map(race => yearOf(race.date))
      .filter((year): year is number => year != null)
  )
  const thisYear = asOf.getUTCFullYear()
  const hasThis = years.has(thisYear)
  const hasNext = years.has(thisYear + 1)
  if (hasThis && hasNext) return ", this season and next"
  if (hasNext) return ", next season"
  if (hasThis) return ", this season"
  return ""
}

function ctaIntroFor(seriesNames: readonly string[]): string {
  if (seriesNames.length === 0) {
    return "Open the race calendar and start from a real event."
  }
  return `Open the ${andList(seriesNames)} calendar and start from a real event.`
}

function championshipsAnswerFor(
  seriesNames: readonly string[],
  races: readonly HomePageRace[],
  asOf: Date,
  packagesLive: boolean
): string {
  const names =
    seriesNames.length > 0
      ? andList(seriesNames)
      : "Formula 1, MotoGP and Formula E"
  const when =
    seriesNames.length > 0
      ? seasonClause(races, asOf)
      : ", this season and next"
  const base = `The calendar currently has ${names}${when}, with seat guides, tickets and travel on each race page.`
  if (packagesLive) {
    return `${base} Race packages and VIP hospitality are for F1 and MotoGP.`
  }
  return base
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
    asOf?: Date
    seriesKeywords?: readonly string[]
  } = {}
): HomePageCopy {
  if (races.length === 0) return HOME_PAGE_COPY_FALLBACK
  const packagesLive = options.packagesLive ?? false
  const asOf = options.asOf ?? new Date()
  const slugs = homeSeriesSlugs()
  const seriesNames = slugs.map(seriesDisplayName)
  const badgeNames = slugs.map(badgeLabel)
  const seoKeywords = options.seriesKeywords
    ? keywordsForListedSeries(options.seriesKeywords, slugs)
    : keywordsForListedSeries(FALLBACK_SEO_KEYWORDS, slugs)
  return {
    headline: headlineFromRaces(races),
    seriesBadge: slugs.map(badgeLabel).join(" · "),
    heroSubline: heroSublineFor(seriesNames, packagesLive),
    calendarStat: calendarStatFor(seriesNames, races, asOf),
    upcomingIntro: upcomingIntroFor(seriesNames, races),
    ctaIntro: ctaIntroFor(seriesNames),
    whyChooseTitle: `${seriesCountLabel(seriesNames.length)}, one place`,
    whyChooseDescription:
      badgeNames.length > 0
        ? `${andList(badgeNames)} on one calendar.`
        : HOME_PAGE_COPY_FALLBACK.whyChooseDescription,
    championshipsAnswer: championshipsAnswerFor(
      seriesNames,
      races,
      asOf,
      packagesLive
    ),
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

export function selectFeaturedCircuitRaces<T extends HomePageRace>(
  races: readonly T[]
): T[] {
  return FEATURED_CIRCUIT_PROFILES.map(profile =>
    selectNextRaceForCircuit(races, profile)
  ).filter((race): race is T => race != null)
}
