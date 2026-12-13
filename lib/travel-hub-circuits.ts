import { existsSync } from "node:fs"
import path from "node:path"
import {
  getCircuitTravelContent,
  listCircuitTravelContentSlugs,
  type CircuitTravelAirport,
  type CircuitTravelContent,
  type CircuitTravelStayArea
} from "@/lib/circuit-travel-content"
import {
  airportHrefFor,
  officialTravelLabel,
  officialTravelLinks
} from "@/lib/official-airport-urls"
import {
  regionForCountry,
  regionFromLocation,
  type TravelHubRegion
} from "@/lib/region-for-country"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import {
  parseTravelHubTable,
  type TravelHubAirportCell,
  type TravelHubLink,
  type TravelHubTableRow
} from "@/lib/travel-hub-rows"
import {
  parseHubSeriesList,
  type TravelHubSeriesRef
} from "@/lib/travel-hub-series"
import {
  findTravelCardPhoto,
  type LicensedHubPhoto
} from "@/lib/travel-hub-photos"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { seasonChipLabel, type SeasonChip } from "@/lib/travel-hub-season"

export { seasonChipLabel, type SeasonChip }

export type TravelHubAirportFact = {
  name: string
  code: string | null
  distance: string | null
  transferTime: string | null
  href: string | null
  note: string | null
}

export type TravelHubStayFact = {
  name: string
  summary: string | null
  href: string | null
}

export type TravelHubTransportFact = {
  label: string
  href: string | null
}

export type TravelHubCircuitRecord = {
  slug: string
  name: string
  where: string
  region: TravelHubRegion | null
  series: TravelHubSeriesRef[]
  seriesLabel: string
  hasNotes: boolean
  seasonChip: SeasonChip | null
  photo: LicensedHubPhoto | null
  latitude: number | null
  longitude: number | null
  officialLinks: TravelHubLink[]
  guideHref: string
  sectionHref: string
  airports: TravelHubAirportFact[]
  stayAreas: TravelHubStayFact[]
  transport: TravelHubTransportFact | null
  transitOptions: string[]
  journeyNotes: string[]
  writerSeeGuide: boolean
  writerNotes: string[]
  writerAirports: TravelHubAirportFact[]
  locatorSrc: string | null
  officialTravelPending: boolean
  pendingReason: string | null
}

export type TravelHubCircuitInput = {
  slug: string
  name: string
  location: string
  country: string
  latitude?: string | number | null
  longitude?: string | number | null
  imageUrl?: string | null
}

export type TravelHubRaceInput = {
  circuitSlug: string
  season: number
  status?: string | null
  date?: string | Date | null
  slug: string
  series: { slug: string; name: string }
  imageUrl?: string | null
}

const FLY_IN_CODES = new Set(["LME"])

function nameFromSlug(slug: string): string {
  return slug
    .split("-")
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

function asNumber(value: string | number | null | undefined): number | null {
  if (value == null || value === "") return null
  const numeric = typeof value === "number" ? value : Number(value)
  return Number.isFinite(numeric) ? numeric : null
}

function officialDistance(
  value: string | null | undefined,
  code?: string | null
): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (code === "GRU" && /\b30\s*km\b/i.test(trimmed)) return null
  if (code === "AUH" && /\b30\s*min/i.test(trimmed)) return null
  return trimmed
}

function officialTransferNote(
  value: string | null | undefined,
  code?: string | null
): string | null {
  const trimmed = officialDistance(value, code)
  if (!trimmed) return null
  if (trimmed.length > 60) return null
  if (
    /^(about|around)?\s*\d/i.test(trimmed) &&
    /\b(min|mins|minute|minutes|hour|hours|h)\b/i.test(trimmed)
  ) {
    return trimmed
  }
  return null
}

function codeFromName(name: string, code: string | null): string | null {
  if (code) return code
  const match = /\(([A-Z]{3})\)/.exec(name)
  return match?.[1] ?? null
}

function shouldOmitAirport(code: string | null, name: string): boolean {
  if (code && FLY_IN_CODES.has(code)) return true
  return /arnage/i.test(name)
}

function airportsFromContent(
  travel: CircuitTravelContent | null
): TravelHubAirportFact[] {
  if (!travel) return []
  return travel.keyFacts.nearestAirports
    .filter(airport => !shouldOmitAirport(airport.code ?? null, airport.name))
    .map((airport: CircuitTravelAirport) => {
      const code = codeFromName(airport.name, airport.code ?? null)
      return {
        name: airport.name,
        code,
        distance: officialDistance(airport.distance, code),
        transferTime: officialTransferNote(airport.note ?? null, code),
        href: airportHrefFor(code),
        note: airport.note ?? null
      }
    })
}

function airportsFromRow(
  row: TravelHubTableRow | undefined
): TravelHubAirportFact[] {
  if (!row) return []
  return row.airports
    .filter(airport => !shouldOmitAirport(airport.code, airport.name))
    .map((airport: TravelHubAirportCell) => ({
      name: airport.name,
      code: airport.code,
      distance: null,
      transferTime: null,
      href: airportHrefFor(airport.code, airport.href),
      note: airport.note
    }))
}

function mergeAirports(
  fromContent: TravelHubAirportFact[],
  fromRow: TravelHubAirportFact[]
): TravelHubAirportFact[] {
  if (fromContent.length === 0) return fromRow
  const byKey = new Map<string, TravelHubAirportFact>()
  const keyOf = (airport: TravelHubAirportFact) =>
    (airport.code ?? airport.name).toLowerCase()
  for (const airport of fromContent) {
    byKey.set(keyOf(airport), airport)
  }
  for (const airport of fromRow) {
    const key = keyOf(airport)
    const existing = byKey.get(key)
    if (!existing) {
      byKey.set(key, airport)
      continue
    }
    byKey.set(key, {
      ...existing,
      href: existing.href ?? airport.href,
      name: existing.name || airport.name
    })
  }
  return [...byKey.values()]
}

function stayFromContent(
  travel: CircuitTravelContent | null
): TravelHubStayFact[] {
  if (!travel) return []
  return travel.keyFacts.stayAreas.map((area: CircuitTravelStayArea) => ({
    name: area.name,
    summary: area.summary || null,
    href: null
  }))
}

function officialTravelFor(
  row: TravelHubTableRow | undefined,
  travel: CircuitTravelContent | null
): TravelHubLink[] {
  const fromRow = officialTravelLinks(row?.officialLinks ?? [])
  if (fromRow.length > 0) return fromRow
  const fromSources = officialTravelLinks(
    (travel?.sources ?? [])
      .filter(href => href.startsWith("https://"))
      .map(href => ({ href, label: officialTravelLabel(href) }))
  )
  return fromSources
}

function locatorSrcFor(slug: string): string | null {
  const rel = `images/maps/locators/${slug}.svg`
  return existsSync(path.join(process.cwd(), "public", rel)) ? `/${rel}` : null
}

function withCountry(where: string, country: string | null): string {
  if (!where) return country ?? ""
  if (!country) return where
  if (where.toLowerCase().includes(country.toLowerCase())) return where
  return `${where}, ${country}`
}

function countryFor(
  slug: string,
  country: string | null | undefined
): string | null {
  if (country && country.trim()) return country
  if (slug === "kansas-speedway") return "United States"
  return null
}

export function seasonChipForRaces(
  races: readonly {
    season: number
    status?: string | null
    date?: string | Date | null
  }[]
): SeasonChip | null {
  const relevant = races.filter(race => race.season >= 2026)
  if (relevant.length === 0) return null
  const hasFutureSeason = relevant.some(race => race.season >= 2027)
  const has2026 = relevant.some(race => race.season === 2026)
  if (!has2026 || hasFutureSeason) return null

  const racedIn2026 = relevant.every(race => {
    if (race.season !== 2026) return true
    if (race.status === "completed" || race.status === "finished") return true
    if (race.status === "upcoming" || race.status === "scheduled") return false
    if (race.date) {
      const date = race.date instanceof Date ? race.date : new Date(race.date)
      if (!Number.isNaN(date.getTime()) && date.getTime() > Date.now()) {
        return false
      }
    }
    return true
  })
  return racedIn2026 ? "raced-in-2026" : null
}

function sectionHrefFor(slug: string, kind: TravelHubSlug): string {
  if (kind === "flights") return `/circuits/${slug}#getting-there`
  if (kind === "hotels") return `/circuits/${slug}#where-to-stay`
  return `/circuits/${slug}#getting-around-on-race-weekend`
}

function hasPublishedSection(
  travel: CircuitTravelContent | null,
  kind: TravelHubSlug
): boolean {
  if (!travel) return false
  if (kind === "flights") {
    return travel.sections.some(section => section.id === "getting-there")
  }
  if (kind === "hotels") {
    return travel.sections.some(section => section.id === "where-to-stay")
  }
  return travel.sections.some(
    section => section.id === "getting-around-on-race-weekend"
  )
}

function hasStructuredNotes(
  kind: TravelHubSlug,
  record: {
    airports: TravelHubAirportFact[]
    stayAreas: TravelHubStayFact[]
    transport: TravelHubTransportFact | null
    officialLinks: TravelHubLink[]
  },
  travel: CircuitTravelContent | null
): boolean {
  if (hasPublishedSection(travel, kind)) return true
  if (kind === "flights") return record.airports.length > 0
  if (kind === "hotels") {
    return record.stayAreas.length > 0 || record.officialLinks.length > 0
  }
  return record.transport != null || record.officialLinks.length > 0
}

function pendingCopy(kind: TravelHubSlug, hasNotes: boolean): string | null {
  if (hasNotes) return null
  if (kind === "flights") return TRAVEL_HUB_UI.airportNotesPending
  if (kind === "hotels") return TRAVEL_HUB_UI.stayNotesPending
  return TRAVEL_HUB_UI.transportNotesPending
}

export function buildTravelHubCircuits(
  kind: TravelHubSlug,
  circuits: readonly TravelHubCircuitInput[],
  races: readonly TravelHubRaceInput[]
): TravelHubCircuitRecord[] {
  const rows = parseTravelHubTable(kind)
  const rowBySlug = new Map(rows.map(row => [row.slug, row]))
  const circuitBySlug = new Map(
    circuits.map(circuit => [circuit.slug, circuit])
  )
  const racesBySlug = new Map<string, TravelHubRaceInput[]>()
  for (const race of races) {
    const list = racesBySlug.get(race.circuitSlug) ?? []
    list.push(race)
    racesBySlug.set(race.circuitSlug, list)
  }

  const slugs = new Set<string>([
    ...rows.map(row => row.slug),
    ...listCircuitTravelContentSlugs(),
    ...circuits.map(circuit => circuit.slug)
  ])

  const records: TravelHubCircuitRecord[] = []
  for (const slug of slugs) {
    const row = rowBySlug.get(slug)
    const circuit = circuitBySlug.get(slug)
    const travel = getCircuitTravelContent(slug)
    if (!row && !circuit && !travel) continue

    const name = row?.name ?? circuit?.name ?? nameFromSlug(slug)
    const country = countryFor(slug, circuit?.country)
    const where = withCountry(row?.where ?? circuit?.location ?? "", country)
    const region =
      regionForCountry(country) ?? regionFromLocation(where) ?? null
    const series = parseHubSeriesList(row?.seriesLabel ?? "")
    const seriesLabel =
      row?.seriesLabel ||
      series.map(item => item.label).join(" · ") ||
      TRAVEL_HUB_UI.seriesNotListed
    const fromContent = airportsFromContent(travel)
    const fromRow = airportsFromRow(row)
    const airports = mergeAirports(fromContent, fromRow)
    const stayAreas =
      stayFromContent(travel).length > 0
        ? stayFromContent(travel).map(area => ({
            ...area,
            href: area.href ?? row?.stayHref ?? null
          }))
        : row?.stayLabel
          ? [{ name: row.stayLabel, summary: null, href: row.stayHref }]
          : []

    const transport: TravelHubTransportFact | null = row?.transportLabel
      ? { label: row.transportLabel, href: row.transportHref }
      : travel?.keyFacts.transitOptions[0]
        ? { label: travel.keyFacts.transitOptions[0], href: null }
        : null

    const officialLinks = officialTravelFor(row, travel)
    const circuitRaces = racesBySlug.get(slug) ?? []
    const photo = findTravelCardPhoto(
      slug,
      name,
      circuitRaces.map(race => ({
        slug: race.slug,
        series: race.series,
        circuit: circuit
          ? { name: circuit.name, image_url: circuit.imageUrl ?? null }
          : { name, image_url: null }
      }))
    )

    const base = {
      airports,
      stayAreas,
      transport,
      officialLinks
    }
    const hasNotes = hasStructuredNotes(kind, base, travel)

    records.push({
      slug,
      name,
      where: where || (country ?? ""),
      region,
      series,
      seriesLabel,
      hasNotes,
      seasonChip: seasonChipForRaces(circuitRaces),
      photo,
      latitude: asNumber(circuit?.latitude),
      longitude: asNumber(circuit?.longitude),
      officialLinks,
      guideHref: `/circuits/${slug}`,
      sectionHref: sectionHrefFor(slug, kind),
      airports,
      stayAreas,
      transport,
      transitOptions: travel?.keyFacts.transitOptions ?? [],
      journeyNotes: row?.notes ?? [],
      writerSeeGuide: row?.seeGuide ?? false,
      writerNotes: row?.notes ?? [],
      writerAirports: fromRow,
      locatorSrc: locatorSrcFor(slug),
      officialTravelPending: officialLinks.length === 0,
      pendingReason: pendingCopy(kind, hasNotes)
    })
  }

  return records.sort((a, b) => compareTravelHubCircuitNames(a.name, b.name))
}

/** A–Z order that ignores case and accents, used by the cards and the table. */
export function compareTravelHubCircuitNames(a: string, b: string): number {
  return a.localeCompare(b, "en", { sensitivity: "base" })
}

export function travelHubStats(
  kind: TravelHubSlug,
  circuits: readonly TravelHubCircuitRecord[]
): { label: string; value: string }[] {
  const series = new Set(
    circuits.flatMap(circuit => circuit.series.map(item => item.slug))
  )
  const withNotes = circuits.filter(circuit => circuit.hasNotes).length
  const notesLabel =
    kind === "flights"
      ? "With airport notes"
      : kind === "hotels"
        ? "With stay notes"
        : "With transport notes"
  return [
    { label: "Circuits", value: String(circuits.length) },
    { label: "Series", value: String(series.size) },
    { label: notesLabel, value: String(withNotes) }
  ]
}
