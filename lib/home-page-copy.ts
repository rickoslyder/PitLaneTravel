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
  "wec"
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
  wec: "WEC"
}

export const HOME_PAGE_COPY_FALLBACK: HomePageCopy = {
  headline: "Formula 1. MotoGP. Formula E.",
  seriesBadge: "F1 · MotoGP · Formula E",
  heroSubline:
    "Tickets and race guides for Formula 1, MotoGP and Formula E. The seat, the hotel and the way home, already worked out.",
  calendarStat: "Formula 1, MotoGP and Formula E, this season and next.",
  upcomingIntro: "Upcoming events from the race calendar."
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

function uniqueSeriesSlugs(races: readonly HomePageRace[]): string[] {
  const present = new Set(
    races.map(seriesSlug).filter((slug): slug is string => Boolean(slug))
  )
  const ordered = HOME_SERIES_ORDER.filter(slug => present.has(slug))
  const leftover = [...present].filter(
    slug =>
      !HOME_SERIES_ORDER.includes(slug as (typeof HOME_SERIES_ORDER)[number])
  )
  leftover.sort()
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
  const month = date.toLocaleString("en-GB", { month: "long", timeZone: "UTC" })
  const year = date.getUTCFullYear()
  return `${day} ${month} ${year}`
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
    for (const slug of uniqueSeriesSlugs(races)) {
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

export function buildHomePageCopy(
  races: readonly HomePageRace[],
  options: { packagesLive?: boolean; asOf?: Date } = {}
): HomePageCopy {
  if (races.length === 0) return HOME_PAGE_COPY_FALLBACK
  const packagesLive = options.packagesLive ?? false
  const asOf = options.asOf ?? new Date()
  const slugs = uniqueSeriesSlugs(races)
  const seriesNames = slugs.map(seriesDisplayName)
  return {
    headline: headlineFromRaces(races),
    seriesBadge: slugs.map(badgeLabel).join(" · "),
    heroSubline: heroSublineFor(seriesNames, packagesLive),
    calendarStat: calendarStatFor(seriesNames, races, asOf),
    upcomingIntro: upcomingIntroFor(seriesNames, races)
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
