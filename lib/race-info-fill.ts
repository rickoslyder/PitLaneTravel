import { RACE_CHILD_TICKET_RULES } from "@/data/race-child-ticket-rules"
import { withMiles } from "@/lib/format-distance"
import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm,
  displayTransferTime
} from "@/lib/airport-transfer"
import { aroundTable, type CircuitCardTable } from "@/lib/circuit-card-table"
import type {
  CircuitTravelAirport,
  CircuitTravelContent
} from "@/lib/circuit-travel-content"
import {
  formatFactsWeekendLabel,
  httpsSourceUrl,
  officialSessionRows,
  poleDiffersFromFastestQualifier,
  raceFactsHasCancelledGrandPrix,
  raceFactsHasListedResults,
  type RaceFacts
} from "@/lib/race-facts"
import { raceHasFinished } from "@/lib/finished-race"
import { INDYCAR_TRACK_FACTS } from "@/data/series-track-facts"
import { lapRecordForRace } from "@/lib/lap-record"
import { guideSlugForRace } from "@/lib/race-guide-links"
import { raceDatesLabel } from "@/lib/race-key-facts"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto
} from "@/data/circuit-photos"
import {
  seriesDisplayName,
  slugify,
  type SeriesDisplayInput
} from "@/lib/series"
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
import { published2027SessionTimesNote } from "@/lib/published-2027-session-times"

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

export type RaceInfoFillCardKind =
  | "airport"
  | "city"
  | "transit"
  | "stay"
  | "length"
  | "laps"
  | "record"
  | "result"
  | "pole"
  | "lap"
  | "status"

/** At-a-glance fact card for Getting there and Where to stay. */
export type RaceInfoFillCard = {
  kind: RaceInfoFillCardKind
  label: string
  title?: string
  value?: string
  detail?: string
  /** IATA code when the card is an airport and a code is already stored. */
  code?: string
  href?: string
  external?: boolean
  /** A fare or time table that belongs after the detail. */
  table?: CircuitCardTable
  /** Text that follows the table. */
  afterTable?: string
}

export type RaceInfoFillImage = {
  src: string
  srcSet?: string
  width: number
  height: number
  alt: string
  /** Shown above the credit, for photographs that need one. */
  caption?: string
  credit?: string
  sourcePageUrl?: string
}

export type RaceInfoFillLink = {
  label: string
  href: string
  external?: boolean
}

export type RaceInfoFillSession = {
  name: string
  time: string
  status?: string | null
  sourceUrl?: string | null
}

export type RaceInfoFillSection = {
  id: RaceInfoFillSectionId
  title: string
  paragraphs: string[]
  facts: RaceInfoFillFact[]
  cards: RaceInfoFillCard[]
  image?: RaceInfoFillImage | null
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
  /**
   * Reviewed circuit travel copy, already merged with stored airport
   * distances on the server. Never loaded in the client bundle.
   */
  travelContent?: CircuitTravelContent | null
  /** True when the circuit hub page itself has a Getting there section. */
  hubHasTravel?: boolean
  /** Published official race facts for this slug, when a content file exists. */
  raceFacts?: RaceFacts | null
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
      title: "When do 2027 F1 tickets go on sale? Every race, date and seller"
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
      title: "WEC 2027 tickets: which round to book"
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
      title:
        "Your first race: F1, MotoGP, Le Mans, Formula E, Indy 500 or NASCAR?"
    }
  ],
  nascar: [
    {
      slug: "which-race-first-2027",
      title:
        "Your first race: F1, MotoGP, Le Mans, Formula E, Indy 500 or NASCAR?"
    }
  ],
  indycar: [
    {
      slug: "indianapolis-500-2027-first-timer-guide",
      title: "Indianapolis 500 2027 first-timer guide"
    },
    {
      slug: "indycar-2027-ticket-on-sale-dates",
      title: "IndyCar 2027 tickets: on-sale dates and prices for every race"
    },
    {
      slug: "indycar-race-trip-cost-2027",
      title: "How much does an IndyCar race trip cost in 2027?"
    },
    {
      slug: "which-race-first-2027",
      title:
        "Your first race: F1, MotoGP, Le Mans, Formula E, Indy 500 or NASCAR?"
    }
  ]
}

/** F1 guides added for the 2027 season only. */
const F1_2027_GUIDES: readonly { slug: string; title: string }[] = [
  {
    slug: "f1-tickets-after-you-buy-refunds-transfers-resale",
    title: "F1 tickets after you buy: refunds, transfers and resale"
  },
  {
    slug: "f1-race-trip-cost-2027",
    title:
      "F1 race trip cost 2027: what each part costs and where the numbers come from"
  },
  {
    slug: "f1-hospitality-vs-grandstand-2027",
    title: "F1 hospitality vs grandstand 2027: what you actually pay for"
  }
]

const INDYCAR_TRIP_COST_GUIDE = {
  slug: "indycar-race-trip-cost-2027",
  title: "How much does an IndyCar race trip cost in 2027?"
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
      title: "Azerbaijan Grand Prix 2027 tickets: best grandstands"
    }
  ],
  "Streets of St. Petersburg": [INDYCAR_TRIP_COST_GUIDE],
  "Phoenix Raceway": [INDYCAR_TRIP_COST_GUIDE],
  "Streets of Arlington": [INDYCAR_TRIP_COST_GUIDE],
  "Barber Motorsports Park": [INDYCAR_TRIP_COST_GUIDE],
  "Streets of Long Beach": [INDYCAR_TRIP_COST_GUIDE],
  "Kansas Speedway": [INDYCAR_TRIP_COST_GUIDE],
  "Indianapolis Motor Speedway road course": [INDYCAR_TRIP_COST_GUIDE],
  "Indianapolis Motor Speedway": [INDYCAR_TRIP_COST_GUIDE],
  "Streets of Detroit": [INDYCAR_TRIP_COST_GUIDE],
  "World Wide Technology Raceway": [INDYCAR_TRIP_COST_GUIDE],
  "Road America": [INDYCAR_TRIP_COST_GUIDE],
  "Mid-Ohio Sports Car Course": [INDYCAR_TRIP_COST_GUIDE],
  "Circuit de Barcelona-Catalunya": [INDYCAR_TRIP_COST_GUIDE],
  "Portland International Raceway": [INDYCAR_TRIP_COST_GUIDE],
  "Streets of Markham": [INDYCAR_TRIP_COST_GUIDE],
  "Milwaukee Mile": [INDYCAR_TRIP_COST_GUIDE],
  "WeatherTech Raceway Laguna Seca": [INDYCAR_TRIP_COST_GUIDE]
}

const GUIDE_TITLES: Record<string, string> = {
  "abu-dhabi-grand-prix-travel-guide":
    "Abu Dhabi Grand Prix 2027: dates, tickets and getting there"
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

/** Kilometres from a display distance such as "about 95 km" or "14 km away". */
function distanceKilometres(
  distance: string | null | undefined
): number | null {
  if (!distance) return null
  const match = /(\d+(?:\.\d+)?)\s*km\b/i.exec(distance)
  if (!match) return null
  const value = Number(match[1])
  return Number.isFinite(value) && value > 0 ? value : null
}

/**
 * Labels for airport cards. Keep editorial list order. The shortest known
 * distance is "Nearest airport". If the first listed airport is not that
 * one, it is "Main airport". When no distance is known, nobody is called
 * nearest.
 */
function airportCardLabels(
  airports: readonly { distance?: string | null }[]
): string[] {
  if (airports.length === 0) return []
  if (airports.length === 1) return ["Nearest airport"]
  const lengths = airports.map(airport =>
    distanceKilometres(airport.distance ?? null)
  )
  const known = lengths
    .map((km, index) => (km == null ? null : { index, km }))
    .filter((row): row is { index: number; km: number } => row !== null)
  const nearestIndex =
    known.length > 0
      ? known.reduce((best, row) => (row.km < best.km ? row : best)).index
      : -1
  return airports.map((_, index) => {
    if (index === nearestIndex) return "Nearest airport"
    if (index === 0) return "Main airport"
    return "Airport"
  })
}

function contentAirportCard(
  airport: CircuitTravelAirport,
  label: string
): RaceInfoFillCard {
  const airportName = clean(airport.name)
  const code = airport.code?.trim()
  return {
    kind: "airport",
    label,
    title: airportName && airportName !== label ? airportName : undefined,
    value: clean(airport.distance) ?? undefined,
    detail: clean(airport.note) ?? undefined,
    code: code && /^[A-Z]{3}$/.test(code) ? code : undefined
  }
}

function travelCardDetail(
  card: CircuitTravelContent["sections"][number]["cards"][number]
): string | null {
  const intro = clean(card.intro)
  const items = (card.items ?? [])
    .map(item => {
      const label = clean(item.label)
      const text = clean(item.text)
      if (!text) return null
      return label ? `${label}: ${text}` : text
    })
    .filter((line): line is string => Boolean(line))
  const body = clean(card.body)
  const parts: string[] = []
  if (intro) parts.push(intro)
  // A body that ends with a colon is a lead-in for the items, not a trailing stub.
  if (body?.endsWith(":")) {
    parts.push(body)
    if (items.length) parts.push(items.join(" "))
  } else {
    if (items.length) parts.push(items.join(" "))
    if (body) parts.push(body)
  }
  return clean(parts.join(" "))
}

function findTravelCard(
  content: CircuitTravelContent,
  title: string
): CircuitTravelContent["sections"][number]["cards"][number] | undefined {
  const needle = title.toLowerCase()
  const id = slugify(title)
  for (const section of content.sections) {
    const match = section.cards.find(
      card => card.title.toLowerCase() === needle || card.id === id
    )
    if (match) return match
  }
  return undefined
}

function contentTransitCards(
  content: CircuitTravelContent
): RaceInfoFillCard[] {
  return content.keyFacts.transitOptions.flatMap(option => {
    const title = clean(option)
    if (!title) return []
    const match = findTravelCard(content, title)
    const table = match?.table
    const intro = table ? aroundTable(match.intro) : null
    const detail = match
      ? travelCardDetail(intro ? { ...match, intro: intro.lead } : match)
      : undefined
    return [
      {
        kind: "transit" as const,
        label: "Transit",
        title,
        detail: detail ?? undefined,
        table,
        afterTable: intro?.rest ?? undefined
      }
    ]
  })
}

function contentStayCards(content: CircuitTravelContent): RaceInfoFillCard[] {
  return content.keyFacts.stayAreas.flatMap(area => {
    const title = clean(area.name)
    const detail = clean(area.summary)
    if (!title && !detail) return []
    return [
      {
        kind: "stay" as const,
        label: "Stay area",
        title: title || undefined,
        detail: detail || undefined
      }
    ]
  })
}

function officialSourceLinks(
  content: CircuitTravelContent
): RaceInfoFillLink[] {
  const links: RaceInfoFillLink[] = []
  const seen = new Set<string>()
  for (const href of content.sources) {
    if (!href.startsWith("https://")) continue
    let host = href
    try {
      host = new URL(href).hostname.replace(/^www\./, "").toLowerCase()
    } catch {
      /* use the raw href as the key */
    }
    if (seen.has(host)) continue
    seen.add(host)
    const label = host === href ? "Official source" : `Source: ${host}`
    links.push({ label, href, external: true })
  }
  return links
}

function airportCard(
  circuitName: string | null | undefined,
  airport: SelectCircuitLocation,
  label: string
): { card: RaceInfoFillCard; source: RaceInfoFillLink | null } {
  const meta = curatedAirportMeta(circuitName, airport.airportCode)
  const distance =
    displayDistanceKm(airport.distanceFromCircuit) ??
    displayDistanceKm(meta?.distanceKm ?? null)
  const transfer =
    displayAirportTransferTime(circuitName, airport) ??
    displayTransferTime(meta?.transferTime ?? null)
  const mode = clean(meta?.transferMode ?? null)
  const airportName = clean(airport.name)
  const detail = [transfer, mode].filter(Boolean).join(" · ") || undefined
  const code = airport.airportCode?.trim()
  const card: RaceInfoFillCard = {
    kind: "airport",
    label,
    title: airportName && airportName !== label ? airportName : undefined,
    value: distance ?? undefined,
    detail,
    code: code && /^[A-Z]{3}$/.test(code) ? code : undefined
  }
  const source = meta?.sourceUrl
    ? {
        label: `Source: ${airportName || "airport"}`,
        href: meta.sourceUrl,
        external: true
      }
    : null
  return { card, source }
}

function transportCards(
  rows: TransportInfoRow[] | null | undefined
): RaceInfoFillCard[] {
  return normalizeTransportList(rows ?? []).flatMap(item => {
    const detail =
      clean(item.summary) ||
      clean(item.details[0]?.text) ||
      clean(item.options[0])
    const title = clean(item.label)
    if (!title && !detail) return []
    return [
      {
        kind: "transit" as const,
        label: "Transit",
        title: title && title !== "Transit" ? title : undefined,
        detail: detail || undefined
      }
    ]
  })
}

function cityCard(place: string): RaceInfoFillCard {
  return { kind: "city", label: "City", value: place }
}

function stayCityCard(place: string): RaceInfoFillCard {
  return { kind: "stay", label: "City", value: place }
}

function gettingThereImage(
  circuitName: string | null
): RaceInfoFillImage | null {
  if (!circuitName) return null
  const photo = findCircuitPhoto(slugify(circuitName), "photo-getting-there")
  const licenceUrl = photo?.licenceUrl
  const sourcePageUrl = photo?.sourcePageUrl
  if (
    !photo ||
    !licenceUrl?.startsWith("https://") ||
    !sourcePageUrl?.startsWith("https://")
  ) {
    return null
  }
  const size = photo.sizes.find(entry => entry.width === 800) ?? photo.sizes[0]
  if (!size) return null
  return {
    src: circuitPhotoSrc(photo, size.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: size.width,
    height: size.height,
    alt: `Travelling to ${circuitName}`,
    ...(photo.caption?.trim() ? { caption: photo.caption.trim() } : {}),
    credit: photo.credit,
    sourcePageUrl
  }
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

  const childRule = RACE_CHILD_TICKET_RULES[race.slug ?? ""]
  if (childRule) {
    add(childRule.guideHref.replace("/guides/", ""), childRule.guideLabel)
  }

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
    if (seriesSlug === "f1" && race.season === 2027) {
      for (const guide of F1_2027_GUIDES) {
        add(guide.slug, guide.title)
      }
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
    cards: partial.cards ?? [],
    image: partial.image ?? null,
    sessions: partial.sessions ?? [],
    links: partial.links ?? []
  }
  if (
    built.paragraphs.length === 0 &&
    built.facts.length === 0 &&
    built.cards.length === 0 &&
    !built.image &&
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

function sourceLink(
  href: string | null | undefined,
  label: string
): RaceInfoFillLink | null {
  const url = httpsSourceUrl(href)
  if (!url) return null
  return { label, href: url, external: true }
}

function pushUniqueLink(
  links: RaceInfoFillLink[],
  link: RaceInfoFillLink | null
) {
  if (!link || links.some(existing => existing.href === link.href)) return
  links.push(link)
}

/** The published kilometres as given, with miles. Ovals keep their official figure. */
function publishedLengthText(km: number, miles: number | null | undefined) {
  const text = withMiles(`${km} km`)
  const official = Object.values(INDYCAR_TRACK_FACTS).find(
    fact => fact.officialMiles && Number(fact.officialMiles) === miles
  )?.officialMiles
  return official ? `${text}, officially ${official} miles` : text
}

function factsCircuitCards(facts: RaceFacts): {
  cards: RaceInfoFillCard[]
  links: RaceInfoFillLink[]
} {
  const cards: RaceInfoFillCard[] = []
  const links: RaceInfoFillLink[] = []
  if (facts.circuit.length_km != null) {
    cards.push({
      kind: "length",
      label: "Length",
      value: publishedLengthText(
        facts.circuit.length_km,
        facts.circuit.length_mi
      ),
      detail: clean(facts.circuit.note) ?? undefined
    })
  }
  if (facts.circuit.laps != null) {
    cards.push({
      kind: "laps",
      label: "Race distance",
      value: `${facts.circuit.laps} laps`
    })
  }
  const record = facts.circuit.lap_record
  if (record?.time && record.holder) {
    cards.push({
      kind: "record",
      label: "Lap record",
      title: record.holder,
      value: record.time,
      detail: record.year ? String(record.year) : undefined
    })
  }
  pushUniqueLink(
    links,
    sourceLink(facts.circuit.source_url, "Official circuit source")
  )
  return { cards, links }
}

function factsHowItWentSection(facts: RaceFacts): RaceInfoFillSection | null {
  if (!raceFactsHasListedResults(facts)) return null
  const cards: RaceInfoFillCard[] = []
  const links: RaceInfoFillLink[] = []
  if (facts.results.status === "provisional") {
    cards.push({ kind: "status", label: "Results", value: "Provisional" })
  }
  if (raceFactsHasCancelledGrandPrix(facts)) {
    cards.push({
      kind: "status",
      label: "Grand Prix",
      value: "Cancelled",
      detail: clean(facts.results.note) ?? undefined
    })
  } else if (clean(facts.results.note)) {
    cards.push({
      kind: "status",
      label: "Race note",
      detail: facts.results.note!.trim()
    })
  }
  for (const place of facts.results.podium) {
    cards.push({
      kind: "result",
      label: place.pos === 1 ? "Winner" : `P${place.pos}`,
      title: place.driver,
      value: clean(place.time_or_gap) ?? undefined,
      detail: clean(place.team) ?? undefined
    })
  }
  const pole = facts.results.pole
  if (pole?.driver) {
    const detail = [
      clean(pole.team),
      poleDiffersFromFastestQualifier(pole.note) ? pole.note!.trim() : null
    ]
      .filter(Boolean)
      .join(" · ")
    cards.push({
      kind: "pole",
      label: "Pole",
      title: pole.driver,
      value: clean(pole.time) ?? undefined,
      detail: detail || undefined
    })
    pushUniqueLink(
      links,
      sourceLink(pole.source_url, "Official qualifying source")
    )
  }
  const fastest = facts.results.fastest_lap
  if (fastest?.driver) {
    const detail = [
      clean(fastest.team),
      fastest.lap ? `Lap ${fastest.lap}` : null
    ]
      .filter(Boolean)
      .join(" · ")
    cards.push({
      kind: "lap",
      label: "Fastest lap",
      title: fastest.driver,
      value: clean(fastest.time) ?? undefined,
      detail: detail || undefined
    })
    pushUniqueLink(
      links,
      sourceLink(fastest.source_url, "Official fastest-lap source")
    )
  }
  if (facts.results.laps_completed != null) {
    cards.push({
      kind: "laps",
      label: "Laps completed",
      value: String(facts.results.laps_completed)
    })
  }
  pushUniqueLink(
    links,
    sourceLink(facts.results.classification_url, "Official classification")
  )
  pushUniqueLink(
    links,
    sourceLink(facts.results.source_url, "Official results")
  )
  pushUniqueLink(
    links,
    sourceLink(facts.results.note_source_url, "Official race note")
  )
  return section("how-it-went", "How it went", { cards, links })
}

function factsSessionRows(facts: RaceFacts): RaceInfoFillSession[] {
  return officialSessionRows(facts)
    .map(session => ({
      name: session.name,
      time: formatRaceCalendarDate(
        session.start_utc,
        {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short"
        },
        session.tz
      ),
      status: session.status === "cancelled" ? "Cancelled" : null,
      sourceUrl: httpsSourceUrl(session.source_url)
    }))
    .filter(session => session.time)
}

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
      ? {
          label: /circuit/i.test(hubName)
            ? `${hubName} guide`
            : `${hubName} circuit guide`,
          href: hub
        }
      : hub
        ? { label: "Circuit guide", href: hub }
        : null

  const publishedFacts = options.raceFacts ?? null
  const publishedCircuit = publishedFacts
    ? factsCircuitCards(publishedFacts)
    : { cards: [] as RaceInfoFillCard[], links: [] as RaceInfoFillLink[] }
  const hasPublishedLength = publishedCircuit.cards.some(
    card => card.kind === "length"
  )
  const hasPublishedRecord = publishedCircuit.cards.some(
    card => card.kind === "record"
  )
  const facts: RaceInfoFillFact[] = []
  if (place.place) facts.push({ term: "Location", text: place.place })
  if (!options.omitCircuitStats && circuit?.details) {
    const details = circuit.details
    if (!hasPublishedLength && details.length > 0) {
      facts.push({
        term: "Length",
        text: withMiles(`${details.length} km`)
      })
    }
    if (details.corners > 0) {
      facts.push({ term: "Layout", text: `${details.corners} corners` })
    }
    if (
      race.series?.slug === "f1" &&
      (race.season ?? 0) < 2026 &&
      details.drs_zones > 0
    ) {
      facts.push({ term: "DRS zones", text: String(details.drs_zones) })
    }
  }
  const record =
    !hasPublishedRecord && !options.omitCircuitStats
      ? lapRecordForRace(race)
      : null
  if (record) {
    facts.push({
      term: "Lap record",
      text: `${record.time}, ${record.driver} (${record.year})`
    })
  }
  const summaryLinks: RaceInfoFillLink[] = [...publishedCircuit.links]
  if (record?.sourceUrl) {
    pushUniqueLink(
      summaryLinks,
      sourceLink(record.sourceUrl, "Official F1 lap record")
    )
  }
  if (hubLink) pushUniqueLink(summaryLinks, hubLink)
  const summaryIntro =
    hubName && place.place
      ? `${hubName} is in ${place.place}.`
      : place.place
        ? `This race is held in ${place.place}.`
        : null
  const circuitSummary =
    summaryIntro ||
    facts.length > 0 ||
    publishedCircuit.cards.length > 0 ||
    summaryLinks.length > 0
      ? section("circuit-summary", "The circuit", {
          paragraphs: summaryIntro ? [summaryIntro] : [],
          facts: facts.filter(
            fact => fact.term !== "Location" || !summaryIntro
          ),
          cards: publishedCircuit.cards,
          links: summaryLinks
        })
      : null

  const airports = airportsForCircuit(circuit)
  const travelContent = options.travelContent ?? null
  const airportLabels = airportCardLabels(
    airports.map(airport => ({
      distance:
        displayDistanceKm(airport.distanceFromCircuit) ??
        displayDistanceKm(
          curatedAirportMeta(circuit?.name, airport.airportCode)?.distanceKm ??
            null
        )
    }))
  )
  const airportBlocks = airports.map((airport, index) =>
    airportCard(circuit?.name, airport, airportLabels[index] ?? "Airport")
  )
  const transit = transportCards(
    (circuit?.transport_info ?? []) as TransportInfoRow[]
  )
  const contentAirportLabels = travelContent
    ? airportCardLabels(travelContent.keyFacts.nearestAirports)
    : []
  const contentAirportCards = travelContent
    ? travelContent.keyFacts.nearestAirports.map((airport, index) =>
        contentAirportCard(airport, contentAirportLabels[index] ?? "Airport")
      )
    : []
  const contentTransit = travelContent ? contentTransitCards(travelContent) : []
  const contentStay = travelContent ? contentStayCards(travelContent) : []
  const usingTravelContent = travelContent !== null
  const travelAirportCards = usingTravelContent
    ? contentAirportCards
    : airportBlocks.map(block => block.card)
  const travelTransitCards = usingTravelContent ? contentTransit : transit
  const gettingSources = usingTravelContent
    ? officialSourceLinks(travelContent)
    : airportBlocks
        .map(block => block.source)
        .filter((link): link is RaceInfoFillLink => link !== null)
  const hasTravelCards =
    travelAirportCards.length > 0 || travelTransitCards.length > 0
  const hubHasTravel = Boolean(options.hubHasTravel)
  const placeName = place.place ?? place.city
  // A one-row "City" card says nothing the airports and the circuit address do
  // not: a NASCAR page with stored airports leaves it out.
  const cityIsFiller =
    race.series?.slug === "nascar" && travelAirportCards.length > 0
  const gettingCards: RaceInfoFillCard[] = [
    ...(placeName && !cityIsFiller ? [cityCard(placeName)] : []),
    ...travelAirportCards,
    ...travelTransitCards
  ]
  const gettingThere = section("getting-there", "Getting there", {
    paragraphs:
      !hasTravelCards && hubHasTravel && hubLink && hubName
        ? [`Travel notes are on the ${hubName} page.`]
        : [],
    cards: gettingCards,
    image: gettingThereImage(hubName),
    links: [...gettingSources, ...(hubHasTravel && hubLink ? [hubLink] : [])]
  })

  const stayCards =
    contentStay.length > 0
      ? contentStay
      : race.series?.slug === "nascar"
        ? [
            {
              kind: "stay" as const,
              label: "Stay area",
              title: "Official hotel partners",
              detail: "Not announced yet (checked December 15, 2026)"
            }
          ]
        : placeName
          ? [stayCityCard(placeName)]
          : []
  const whereToStay = section("where-to-stay", "Where to stay", {
    cards: stayCards,
    links: []
  })

  const factsWeekend = formatFactsWeekendLabel(
    publishedFacts?.weekend_start,
    publishedFacts?.weekend_end
  )
  const dates =
    factsWeekend ||
    (race.date
      ? raceDatesLabel({
          date: typeof race.date === "string" ? race.date : String(race.date),
          weekend_start: race.weekend_start ? String(race.weekend_start) : null,
          weekend_end: race.weekend_end ? String(race.weekend_end) : null,
          circuit: { timezone_id: circuit?.timezone_id }
        })
      : "")
  const factSessions = publishedFacts ? factsSessionRows(publishedFacts) : []
  const knownSessions =
    factSessions.length > 0
      ? factSessions
      : (options.sessions ?? supportingSeriesSessions(race))
          .filter(sessionHasRealTime)
          .map(session => ({
            name: sessionLabel(session),
            time: sessionTimeText(session, circuit?.timezone_id)
          }))
          .filter(session => session.time)
  const weekendIsSpan = factsWeekend
    ? publishedFacts?.weekend_start !== publishedFacts?.weekend_end
    : Boolean(race.weekend_start && race.weekend_end)
  const weekendLead = dates
    ? weekendIsSpan
      ? `The race weekend is ${dates}.`
      : `The race is on ${dates}.`
    : ""
  const sessionsNote = clean(publishedFacts?.sessions_note)
  const weekendParagraphs = weekendLead
    ? sessionsNote
      ? [`${weekendLead} ${sessionsNote}`]
      : knownSessions.length > 0
        ? [`${weekendLead} Session times are listed below.`]
        : [
            `${weekendLead} ${
              published2027SessionTimesNote(race.slug) ??
              "Session times are not listed yet."
            }`
          ]
    : []
  const weekend = section("weekend", "The race weekend", {
    paragraphs: weekendParagraphs,
    sessions: knownSessions
  })

  const howItWent = publishedFacts
    ? factsHowItWentSection(publishedFacts)
    : raceHasFinished(race, new Date()) && options.result?.winner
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
    if (series.slug === "nascar") {
      guideLinks.push({
        label: "Every 2027 NASCAR venue and race day on one page",
        href: "/series/nascar#nascar-hub-venues"
      })
    }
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
