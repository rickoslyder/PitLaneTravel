import { normalizeCountryCode } from "@/lib/companion/country-normaliser"
import { getCompanionDataset } from "@/lib/companion/loader"
import type { RaceCalendarEntry } from "@/lib/companion/schemas"
import { CIRCUIT_TOPIC_CATALOG } from "@/lib/newsletter/circuit-catalog"

/**
 * Read-only index over the companion calendar for the MCP tools: series
 * names, circuit names and fuzzy matching of what a person types ("Spa",
 * "Belgian Grand Prix", "COTA") to race slugs. It reads only the shared
 * companion records; it never reaches a database.
 */

export const SERIES_SLUGS = [
  "f1",
  "motogp",
  "wec",
  "indycar",
  "nascar",
  "formula-e"
] as const

export type SeriesSlug = (typeof SERIES_SLUGS)[number]

export const SERIES_NAMES: Record<SeriesSlug, string> = {
  f1: "Formula 1",
  motogp: "MotoGP",
  wec: "FIA World Endurance Championship",
  indycar: "IndyCar",
  nascar: "NASCAR Cup Series",
  "formula-e": "Formula E"
}

const SERIES_ALIASES: Record<SeriesSlug, string[]> = {
  f1: ["f1", "formula 1", "formula one", "formula1", "grand prix racing"],
  motogp: ["motogp", "moto gp", "moto-gp", "motorcycle grand prix"],
  wec: [
    "wec",
    "world endurance",
    "world endurance championship",
    "fia wec",
    "endurance",
    "fia world endurance championship"
  ],
  indycar: ["indycar", "indy car", "indy", "indycar series"],
  nascar: ["nascar", "nascar cup", "nascar cup series", "cup series"],
  "formula-e": ["formula e", "formula-e", "fe", "e-prix", "eprix"]
}

/** A series from any common spelling, or null. Never guesses. */
export function normalizeSeries(input: string): SeriesSlug | null {
  const key = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
  if ((SERIES_SLUGS as readonly string[]).includes(key)) {
    return key as SeriesSlug
  }
  for (const slug of SERIES_SLUGS) {
    if (SERIES_ALIASES[slug].includes(key)) return slug
  }
  return null
}

/** Words that name a series, so "Formula 1 Monza" matches F1 races only. */
const SERIES_TOKENS: Record<SeriesSlug, string[]> = {
  f1: ["f1", "formula", "1", "one"],
  motogp: ["motogp", "moto"],
  wec: ["wec", "endurance", "world"],
  indycar: ["indycar", "indy"],
  nascar: ["nascar", "cup"],
  "formula-e": ["formula", "e", "fe", "eprix"]
}

/** Nicknames for venues that no circuit name contains. */
const CIRCUIT_NICKNAMES: Record<string, string> = {
  cota: "circuit-of-the-americas",
  interlagos: "autodromo-jose-carlos-pace",
  "indy 500": "indianapolis-motor-speedway",
  brickyard: "indianapolis-motor-speedway",
  "le mans": "circuit-de-la-sarthe",
  montmelo: "circuit-de-barcelona-catalunya"
}

const NAME_BY_SLUG = new Map(
  CIRCUIT_TOPIC_CATALOG.map(entry => [entry.slug, entry.name])
)

/** Names the slug alone cannot give (capitals inside a word). */
const NAME_OVERRIDES: Record<string, string> = {
  "echopark-speedway": "EchoPark Speedway"
}

const LOWER_WORDS = new Set(["de", "del", "di", "of", "the", "and", "la", "le"])

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((word, index) =>
      index > 0 && LOWER_WORDS.has(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ")
}

/** The circuit's display name: the site's own name where it has one. */
export function circuitName(slug: string): string {
  return NAME_OVERRIDES[slug] ?? NAME_BY_SLUG.get(slug) ?? titleFromSlug(slug)
}

export function countryName(code: string): string {
  return (
    getCompanionDataset().countries.find(c => c.code === code)?.name ?? code
  )
}

/** Every dated race weekend, soonest first. */
export function allRaces(): RaceCalendarEntry[] {
  return [...getCompanionDataset().race_calendar].sort(
    (a, b) =>
      a.start.localeCompare(b.start) || a.race_slug.localeCompare(b.race_slug)
  )
}

export function raceBySlug(slug: string): RaceCalendarEntry | null {
  return (
    getCompanionDataset().race_calendar.find(r => r.race_slug === slug) ?? null
  )
}

export function racesAtCircuit(circuitSlug: string): RaceCalendarEntry[] {
  return allRaces().filter(r => r.circuit_slug === circuitSlug)
}

/** The circuits the companion layer knows: every one with a climate profile. */
export function knownCircuitSlugs(): string[] {
  const dataset = getCompanionDataset()
  return [...new Set(dataset.circuit_climates.map(c => c.circuit_slug))].sort()
}

/** `April 9–11, 2027`, `April 9, 2027`, `April 30 – May 2, 2027`. */
export function formatWeekend(start: string, end: string): string {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ]
  const [sy, sm, sd] = start.split("-").map(Number)
  const [ey, em, ed] = end.split("-").map(Number)
  if (start === end) return `${months[sm - 1]} ${sd}, ${sy}`
  if (sy === ey && sm === em) return `${months[sm - 1]} ${sd}–${ed}, ${sy}`
  if (sy === ey) {
    return `${months[sm - 1]} ${sd} – ${months[em - 1]} ${ed}, ${sy}`
  }
  return `${months[sm - 1]} ${sd}, ${sy} – ${months[em - 1]} ${ed}, ${ey}`
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

const QUERY_STOP_WORDS = new Set(["the", "of", "at", "in", "a", "race"])

function foldText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bgp\b/g, "grand prix")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

function tokens(value: string): string[] {
  return foldText(value)
    .split(" ")
    .filter(token => token.length > 0)
}

type RaceIndexEntry = {
  race: RaceCalendarEntry
  circuitName: string
  eventKey: string
  tokenSet: Set<string>
}

let raceIndex: RaceIndexEntry[] | undefined

function getRaceIndex(): RaceIndexEntry[] {
  if (raceIndex) return raceIndex
  const dataset = getCompanionDataset()
  const countries = new Map(dataset.countries.map(c => [c.code, c]))
  raceIndex = allRaces().map(race => {
    const country = countries.get(race.country_code)
    const name = circuitName(race.circuit_slug)
    const words = new Set<string>([
      ...tokens(race.event),
      ...tokens(name),
      ...tokens(race.circuit_slug),
      ...tokens(race.race_slug),
      ...SERIES_TOKENS[race.series],
      ...tokens(country?.name ?? ""),
      ...(country?.aliases ?? []).flatMap(alias => tokens(alias))
    ])
    return {
      race,
      circuitName: name,
      eventKey: foldText(race.event),
      tokenSet: words
    }
  })
  return raceIndex
}

/** A query word matches a token exactly, or as a prefix of 4+ letters. */
function wordMatches(word: string, tokenSet: Set<string>): boolean {
  if (tokenSet.has(word)) return true
  if (word.length < 4) return false
  for (const token of tokenSet) {
    if (token.startsWith(word)) return true
  }
  return false
}

function queryWords(query: string): string[] {
  return tokens(query).filter(word => !QUERY_STOP_WORDS.has(word))
}

/** Races whose event, circuit, country or series names cover every query word. */
export function matchRaces(
  query: string,
  series?: SeriesSlug | null
): RaceCalendarEntry[] {
  const trimmed = query.trim()
  if (!trimmed) return []
  const pool = getRaceIndex().filter(
    entry => !series || entry.race.series === series
  )
  const slugHit = pool.find(entry => entry.race.race_slug === trimmed)
  if (slugHit) return [slugHit.race]

  const nickname = CIRCUIT_NICKNAMES[foldText(trimmed)]
  if (nickname) {
    return pool
      .filter(entry => entry.race.circuit_slug === nickname)
      .map(entry => entry.race)
  }
  const circuitSlugHit = pool.filter(
    entry => entry.race.circuit_slug === trimmed
  )
  if (circuitSlugHit.length > 0) return circuitSlugHit.map(e => e.race)

  const exactEvent = pool.filter(entry => entry.eventKey === foldText(trimmed))
  if (exactEvent.length > 0) return exactEvent.map(entry => entry.race)

  const words = queryWords(trimmed)
  if (words.length === 0) return []
  return pool
    .filter(entry => words.every(word => wordMatches(word, entry.tokenSet)))
    .map(entry => entry.race)
}

export type CircuitHit = {
  slug: string
  name: string
  races: RaceCalendarEntry[]
}

/** Circuits with no dated race that still have a climate profile. */
function matchCatalogCircuits(query: string): string[] {
  const words = queryWords(query)
  if (words.length === 0) return []
  return knownCircuitSlugs().filter(slug => {
    const set = new Set([...tokens(circuitName(slug)), ...tokens(slug)])
    return words.every(word => wordMatches(word, set))
  })
}

/** Distinct circuits behind a query, from the calendar first, then the catalog. */
export function matchCircuits(
  query: string,
  series?: SeriesSlug | null
): CircuitHit[] {
  const trimmed = query.trim()
  const bySlug = new Map<string, RaceCalendarEntry[]>()
  for (const race of matchRaces(trimmed, series)) {
    bySlug.set(race.circuit_slug, [
      ...(bySlug.get(race.circuit_slug) ?? []),
      race
    ])
  }
  if (bySlug.size === 0 && !series) {
    const known = new Set(knownCircuitSlugs())
    const slugs = known.has(trimmed) ? [trimmed] : matchCatalogCircuits(trimmed)
    for (const slug of slugs) bySlug.set(slug, racesAtCircuit(slug))
  }
  return [...bySlug.entries()].map(([slug, races]) => ({
    slug,
    name: circuitName(slug),
    races
  }))
}

/** ISO-2 code for a country name or code, or null. */
export function resolveCountryCode(query: string): string | null {
  return normalizeCountryCode(query)
}
