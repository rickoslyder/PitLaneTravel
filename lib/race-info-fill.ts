import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm,
  displayTransferTime
} from "@/lib/airport-transfer"
import { circuitHubHasGettingThere } from "@/lib/circuit-hub-data"
import { raceHasFinished } from "@/lib/finished-race"
import { lapRecordForRace } from "@/lib/lap-record"
import { guideSlugForRace } from "@/lib/race-guide-links"
import { raceDatesLabel } from "@/lib/race-key-facts"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { seriesDisplayName, type SeriesDisplayInput } from "@/lib/series"
import {
  sessionHasRealTime,
  type RaceScheduleSession
} from "@/components/races/tabs/race-tab-visibility"
import {
  normalizeTransportList,
  type TransportInfoRow
} from "@/lib/transport-info"
import type { RaceWithDetails } from "@/types/race"
import type { SelectCircuitLocation } from "@/db/schema"

export const RACE_INFO_FILL_SECTION_IDS = [
  "circuit-summary",
  "getting-there",
  "where-to-stay",
  "weekend",
  "how-it-went",
  "guides"
] as const

export type RaceInfoFillSectionId = (typeof RACE_INFO_FILL_SECTION_IDS)[number]

export type RaceInfoFillFact = {
  term: string
  text: string
}

export type RaceInfoFillLink = {
  label: string
  href: string
  external?: boolean
}

export type RaceInfoFillSession = {
  name: string
  time: string
}

export type RaceInfoFillSection = {
  id: RaceInfoFillSectionId
  title: string
  paragraphs: string[]
  facts: RaceInfoFillFact[]
  sessions: RaceInfoFillSession[]
  links: RaceInfoFillLink[]
}

export type RaceInfoFill = {
  sections: RaceInfoFillSection[]
}

/** A finishing result that can be attributed to this race, not invented. */
export type RaceInfoFillResult = {
  winner: string
  team?: string | null
  notes?: string | null
}

export type RaceInfoFillSessionInput = RaceScheduleSession & {
  name?: string | null
  sessionType?: string | null
  session_type?: string | null
  type?: string | null
}

export type RaceInfoFillOptions = {
  /**
   * When the page already shows length, corners or the lap record, omit
   * those facts from the summary so they are not repeated.
   */
  omitCircuitStats?: boolean
  /** Official session times for this race, when known. */
  sessions?: readonly RaceInfoFillSessionInput[] | null
  /** A result for this race only. Omitted when the result is unknown. */
  result?: RaceInfoFillResult | null
}

const SERIES_GUIDES: Record<
  string,
  readonly { slug: string; title: string }[]
> = {
  f1: [
    {
      slug: "where-to-stay-f1-race-weekend",
      title: "Where to stay for an F1 weekend: choose your base and book safely"
    },
    {
      slug: "f1-which-day-to-go",
      title: "Which day to go to an F1 race: Sunday only or the 3-day ticket?"
    },
    {
      slug: "f1-2027-ticket-on-sale-dates",
      title: "When Do 2027 F1 Tickets Go on Sale? Every Race, Date and Seller"
    }
  ],
  motogp: [
    {
      slug: "motogp-2027-first-timer-guide",
      title: "MotoGP 2027 first-timer guide: which round, tickets and new rules"
    },
    {
      slug: "2027-ticket-on-sale-dates-motogp-wec-formula-e",
      title: "2027 ticket on-sale dates: MotoGP, WEC and Formula E"
    }
  ],
  wec: [
    {
      slug: "wec-2027-launch-week",
      title: "WEC 2027 Tickets: Which Round to Book"
    },
    {
      slug: "2027-ticket-on-sale-dates-motogp-wec-formula-e",
      title: "2027 ticket on-sale dates: MotoGP, WEC and Formula E"
    }
  ],
  "formula-e": [
    {
      slug: "2027-ticket-on-sale-dates-motogp-wec-formula-e",
      title: "2027 ticket on-sale dates: MotoGP, WEC and Formula E"
    },
    {
      slug: "which-race-first-2027",
      title: "Your First Race: F1, MotoGP, Le Mans, Formula E or Indy 500?"
    }
  ],
  indycar: [
    {
      slug: "which-race-first-2027",
      title: "Your First Race: F1, MotoGP, Le Mans, Formula E or Indy 500?"
    }
  ]
}

const CIRCUIT_GUIDES: Record<
  string,
  readonly { slug: string; title: string }[]
> = {
  "Circuit de la Sarthe": [
    {
      slug: "24-hours-of-le-mans-2027-first-timer-guide",
      title:
        "Le Mans 24 Hours 2027 first-timer guide: tickets, camping, getting there"
    }
  ],
  "Baku City Circuit": [
    {
      slug: "azerbaijan-grand-prix-2027-tickets-travel",
      title: "Azerbaijan Grand Prix 2027 Tickets: Best Grandstands"
    }
  ]
}

const GUIDE_TITLES: Record<string, string> = {
  "abu-dhabi-grand-prix-travel-guide":
    "Abu Dhabi Grand Prix 2026: Dates, Hotels & Getting There"
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function circuitPlace(circuit: {
  name?: string | null
  location?: string | null
  country?: string | null
}): { city: string | null; country: string | null; place: string | null } {
  const name = clean(circuit.name)
  const cityRaw = clean(circuit.location)
  const city =
    cityRaw && name && cityRaw.toLowerCase() === name.toLowerCase()
      ? null
      : cityRaw
  const country = clean(circuit.country)
  const place = [city, country].filter(Boolean).join(", ") || null
  return { city, country, place }
}

function hubHref(race: RaceWithDetails): string | null {
  const path = clean(race.circuit_hub_path)
  return path
}

function seriesLabel(series: SeriesDisplayInput | null | undefined): string {
  return seriesDisplayName(series) ?? clean(series?.name) ?? "motorsport"
}

function seriesCalendarHref(
  series: SeriesDisplayInput | null | undefined
): string {
  return series?.slug ? `/series/${series.slug}` : "/races"
}

function airportFact(
  circuitName: string | null | undefined,
  airport: SelectCircuitLocation
): {
  paragraphs: string[]
  facts: RaceInfoFillFact[]
  source: RaceInfoFillLink | null
} {
  const meta = curatedAirportMeta(circuitName, airport.airportCode)
  const distance =
    displayDistanceKm(airport.distanceFromCircuit) ??
    displayDistanceKm(meta?.distanceKm ?? null)
  const transfer =
    displayAirportTransferTime(circuitName, airport) ??
    displayTransferTime(meta?.transferTime ?? null)
  const mode = clean(meta?.transferMode ?? null)
  const facts: RaceInfoFillFact[] = []
  const airportName = clean(airport.name)
  const term = airportName || "Nearest airport"
  const text = distance
    ? `${distance} from the circuit`
    : airportName && term !== airportName
      ? airportName
      : clean(airport.airportCode) || "Nearest airport"
  facts.push({ term, text })
  if (transfer) facts.push({ term: "Transfer time", text: transfer })
  if (mode) facts.push({ term: "How to get there", text: mode })
  const source = meta?.sourceUrl
    ? { label: `Source: ${airport.name}`, href: meta.sourceUrl, external: true }
    : null
  return { paragraphs: [], facts, source }
}

function transportNotes(
  rows: TransportInfoRow[] | null | undefined
): RaceInfoFillFact[] {
  const items = normalizeTransportList(rows ?? [])
  return items.flatMap(item => {
    const parts = [
      item.summary,
      ...item.details.map(detail => `${detail.label}: ${detail.text}`),
      ...item.options
    ].filter((part): part is string => Boolean(part && part.trim()))
    if (parts.length === 0) return []
    return [{ term: item.label, text: parts.join(" ") }]
  })
}

function sessionLabel(session: RaceInfoFillSessionInput): string {
  const record = session
  const raw =
    clean(record.name) ||
    clean(record.sessionType) ||
    clean(record.session_type) ||
    clean(record.type) ||
    "Session"
  return raw.replace(/[_-]+/g, " ")
}

function sessionTimeText(
  session: RaceScheduleSession,
  timeZoneId?: string | null
): string {
  const value =
    session.startTime ??
    session.start_time ??
    session.time ??
    session.session_time
  if (value instanceof Date) {
    return formatRaceCalendarDate(
      value.toISOString(),
      {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      },
      timeZoneId
    )
  }
  if (typeof value === "string" && sessionHasRealTime(session)) {
    const parsed = Date.parse(value)
    if (!Number.isNaN(parsed)) {
      return formatRaceCalendarDate(
        value,
        {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit"
        },
        timeZoneId
      )
    }
    return value.trim()
  }
  return ""
}

function supportingSeriesSessions(
  race: RaceWithDetails
): RaceScheduleSession[] {
  return (race.supporting_series ?? []).map(entry => ({
    name: entry.series,
    startTime: entry.start_time,
    start_time: entry.start_time,
    time: entry.start_time
  }))
}

function relevantGuides(race: RaceWithDetails): RaceInfoFillLink[] {
  const links: RaceInfoFillLink[] = []
  const seen = new Set<string>()
  const add = (slug: string, title: string) => {
    const href = `/guides/${slug}`
    if (seen.has(href)) return
    seen.add(href)
    links.push({ label: title, href })
  }

  const mapped = guideSlugForRace({
    slug: race.slug,
    circuitName: race.circuit?.name,
    season: race.season,
    seriesSlug: race.series?.slug
  })
  if (mapped) add(mapped, GUIDE_TITLES[mapped] ?? "Race travel guide")

  const circuitName = clean(race.circuit?.name)
  if (circuitName) {
    for (const guide of CIRCUIT_GUIDES[circuitName] ?? []) {
      add(guide.slug, guide.title)
    }
  }

  const seriesSlug = race.series?.slug?.trim().toLowerCase()
  if (seriesSlug) {
    for (const guide of SERIES_GUIDES[seriesSlug] ?? []) {
      add(guide.slug, guide.title)
    }
  }

  return links
}

function section(
  id: RaceInfoFillSectionId,
  title: string,
  partial: Partial<Omit<RaceInfoFillSection, "id" | "title">>
): RaceInfoFillSection | null {
  const built: RaceInfoFillSection = {
    id,
    title,
    paragraphs: partial.paragraphs ?? [],
    facts: partial.facts ?? [],
    sessions: partial.sessions ?? [],
    links: partial.links ?? []
  }
  if (
    built.paragraphs.length === 0 &&
    built.facts.length === 0 &&
    built.sessions.length === 0 &&
    built.links.length === 0
  ) {
    return null
  }
  return built
}

/**
 * Information-tab sections drawn only from stored race, circuit, hub and
 * guide data. Fields with no data are left out. Nothing is invented.
 */
export function buildRaceInfoFill(
  race: RaceWithDetails,
  options: RaceInfoFillOptions = {}
): RaceInfoFill {
  const circuit = race.circuit
  const place = circuit
    ? circuitPlace(circuit)
    : { city: null, country: null, place: null }
  const hub = circuit ? hubHref(race) : null
  const hubName = clean(circuit?.name)
  const hubLink: RaceInfoFillLink | null =
    hub && hubName
      ? { label: `${hubName} circuit guide`, href: hub }
      : hub
        ? { label: "Circuit guide", href: hub }
        : null

  const facts: RaceInfoFillFact[] = []
  if (place.place) facts.push({ term: "Location", text: place.place })
  if (!options.omitCircuitStats && circuit?.details) {
    const details = circuit.details
    if (details.length > 0) {
      facts.push({ term: "Length", text: `${details.length} km` })
    }
    if (details.corners > 0) {
      facts.push({ term: "Layout", text: `${details.corners} corners` })
    }
    if (details.drs_zones > 0) {
      facts.push({ term: "DRS zones", text: String(details.drs_zones) })
    }
  }
  const record = !options.omitCircuitStats ? lapRecordForRace(race) : null
  if (record) {
    facts.push({
      term: "Lap record",
      text: `${record.time}, ${record.driver} (${record.year})`
    })
  }
  const summaryLinks: RaceInfoFillLink[] = []
  if (record?.sourceUrl) {
    summaryLinks.push({
      label: "Official F1 lap record",
      href: record.sourceUrl,
      external: true
    })
  }
  if (hubLink) summaryLinks.push(hubLink)
  const summaryIntro =
    hubName && place.place
      ? `${hubName} is in ${place.place}.`
      : place.place
        ? `This race is held in ${place.place}.`
        : null
  const circuitSummary =
    summaryIntro || facts.length > 0 || summaryLinks.length > 0
      ? section("circuit-summary", "The circuit", {
          paragraphs: summaryIntro ? [summaryIntro] : [],
          facts: facts.filter(
            fact => fact.term !== "Location" || !summaryIntro
          ),
          links: summaryLinks
        })
      : null

  const airports = airportsForCircuit(circuit)
  const transportFacts = transportNotes(
    (circuit?.transport_info ?? []) as TransportInfoRow[]
  )
  const airportBlocks = airports.map(airport =>
    airportFact(circuit?.name, airport)
  )
  const gettingFacts = [
    ...airportBlocks.flatMap(block => block.facts),
    ...transportFacts
  ]
  const gettingSources = airportBlocks
    .map(block => block.source)
    .filter((link): link is RaceInfoFillLink => link !== null)
  const hasGettingNotes = gettingFacts.length > 0
  const hubHasTravel = Boolean(
    circuit?.id &&
      circuit.name &&
      circuitHubHasGettingThere({
        circuit: { id: circuit.id, name: circuit.name },
        locations: circuit.locations ?? [],
        transport: (circuit.transport_info ?? []) as TransportInfoRow[],
        series: race.series?.slug ? [{ slug: race.series.slug }] : []
      })
  )
  const cityLine =
    place.city || place.place
      ? `This race is in ${place.place ?? place.city}.`
      : null
  const gettingFallback = !hasGettingNotes
    ? [
        cityLine,
        hubHasTravel && hubLink && hubName
          ? `Travel notes are on the ${hubName} page.`
          : null
      ].filter((line): line is string => Boolean(line))
    : []
  const gettingThere = section("getting-there", "Getting there", {
    paragraphs: hasGettingNotes ? [] : gettingFallback,
    facts: gettingFacts,
    links: [
      ...gettingSources,
      ...(!hasGettingNotes && hubHasTravel && hubLink ? [hubLink] : [])
    ]
  })

  const whereToStay = section("where-to-stay", "Where to stay", {
    paragraphs: cityLine ? [cityLine] : [],
    links: []
  })

  const dates = race.date
    ? raceDatesLabel({
        date: typeof race.date === "string" ? race.date : String(race.date),
        weekend_start: race.weekend_start ? String(race.weekend_start) : null,
        weekend_end: race.weekend_end ? String(race.weekend_end) : null,
        circuit: { timezone_id: circuit?.timezone_id }
      })
    : ""
  const knownSessions = (options.sessions ?? supportingSeriesSessions(race))
    .filter(sessionHasRealTime)
    .map(session => ({
      name: sessionLabel(session),
      time: sessionTimeText(session, circuit?.timezone_id)
    }))
    .filter(session => session.time)
  const weekendLead = dates
    ? race.weekend_start && race.weekend_end
      ? `The race weekend is ${dates}.`
      : `The race is on ${dates}.`
    : ""
  const weekendParagraphs = weekendLead
    ? knownSessions.length > 0
      ? [`${weekendLead} Session times are listed below.`]
      : [`${weekendLead} Session times are not listed yet.`]
    : []
  const weekend = section("weekend", "The race weekend", {
    paragraphs: weekendParagraphs,
    sessions: knownSessions
  })

  const howItWent =
    raceHasFinished(race, new Date()) && options.result?.winner
      ? section("how-it-went", "How it went", {
          paragraphs: [
            options.result.team
              ? `${options.result.winner} won this race for ${options.result.team}.`
              : `${options.result.winner} won this race.`,
            options.result.notes ? options.result.notes : null
          ].filter((line): line is string => Boolean(line))
        })
      : null

  const guideLinks = relevantGuides(race)
  if (hubLink && !guideLinks.some(link => link.href === hubLink.href)) {
    guideLinks.unshift(hubLink)
  }
  const series = race.series
  if (series?.slug) {
    guideLinks.push({
      label: `Upcoming ${seriesLabel(series)} races`,
      href: seriesCalendarHref(series)
    })
  }
  const guides = section("guides", "Guides", { links: guideLinks })

  const sections = [
    circuitSummary,
    gettingThere,
    whereToStay,
    weekend,
    howItWent,
    guides
  ].filter((entry): entry is RaceInfoFillSection => entry !== null)

  return { sections }
}

export function raceInfoFillHasData(
  fill: RaceInfoFill | null | undefined
): boolean {
  return (fill?.sections.length ?? 0) > 0
}

export function raceInfoFillSectionIds(
  fill: RaceInfoFill | null | undefined
): string[] {
  return fill?.sections.map(section => section.id) ?? []
}
