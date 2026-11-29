import { brand } from "@/config/brand"
import {
  fanTipsForRace,
  visibleFanTipSlots,
  type FanTipSlot,
  type FanTipSlotId,
  type FanTipsBox
} from "@/content/fan-tips"
import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { grandstandAnchorId } from "@/data/circuit-seating-maps/match"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import type {
  SelectCircuit,
  SelectCircuitLocation,
  SelectGrandstand
} from "@/db/schema"
import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm
} from "@/lib/airport-transfer"
import { circuitsCrumb, homeCrumb, type Crumb } from "@/lib/breadcrumbs"
import { circuitHubPath, FORMULA_ONE_SLUG } from "@/lib/circuit-hubs"
import { racePagePath } from "@/lib/circuit-race-links"
import { raceHasFinished } from "@/lib/finished-race"
import {
  formatBestFor,
  formatCoverSun,
  formatPriceTier,
  formatViewRating,
  grandstandComparedPhrase
} from "@/lib/grandstand-copy"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { guideSlugForRace } from "@/lib/race-guide-links"
import { raceDatesLabel, ticketKeyFact } from "@/lib/race-key-facts"
import { resolveRaceImage, type RaceImageCredit } from "@/lib/race-series-image"
import { slugify } from "@/lib/series"
import { canonicalUrl } from "@/lib/site-metadata"
import {
  normalizeTransportList,
  type NormalizedTransportInfo,
  type TransportInfoDetail,
  type TransportInfoRow
} from "@/lib/transport-info"

/** Public hashes. These ids are linked from elsewhere and must stay stable. */
export type CircuitHubSectionId =
  | "key-facts"
  | "races"
  | "tickets"
  | "seating"
  | "getting-there"
  | "getting-around"
  | "fan-tips"
  | "know-before-you-go"
  | "faq"
  | "sources"

export type CircuitHubSubsectionId =
  | "grandstands"
  | "airports"
  | "transfers"
  | "long-distance"
  | "shuttles"
  | "public-transport"
  | "parking"
  | "taxis-rideshare"
  | "walking"
  | "leaving"
  | "what-to-bring"

export const CIRCUIT_HUB_SECTION_LABELS: Record<CircuitHubSectionId, string> = {
  "key-facts": "Key facts",
  races: "Races at this circuit",
  tickets: "Tickets",
  seating: "Where to sit",
  "getting-there": "Getting there",
  "getting-around": "Getting around",
  "fan-tips": "Fan tips",
  "know-before-you-go": "Know before you go",
  faq: "FAQ",
  sources: "Sources"
}

export const CIRCUIT_HUB_SUBSECTION_LABELS: Record<
  CircuitHubSubsectionId,
  string
> = {
  grandstands: "Grandstands",
  airports: "Airports",
  transfers: "Transfers",
  "long-distance": "Long-distance travel",
  shuttles: "Official shuttles",
  "public-transport": "Public transport",
  parking: "Parking",
  "taxis-rideshare": "Taxis and rideshare",
  walking: "Walking",
  leaving: "Leaving after the race",
  "what-to-bring": "What to bring"
}

/** The core questions a hub answers when it holds the data. */
export const CIRCUIT_HUB_FAQ_QUESTIONS = {
  carFree: "How do I get to the circuit without a car?",
  leaving: "How long does it take to leave after the race?",
  tickets: "Are tickets on sale, and where is the official seller?",
  bag: "What size bag can I bring, and can I bring water?",
  parking: "Is parking free, and do I need to book it?",
  taxi: "Can I rely on a taxi or rideshare after the race?"
} as const

export const CIRCUIT_HUB_FAQ_LIMIT = 8

export interface HubRaceInput {
  id: string
  name: string
  slug: string | null
  season: number
  date: string
  weekend_start?: string | null
  weekend_end?: string | null
  status: "in_progress" | "upcoming" | "completed" | "cancelled"
  is_sprint_weekend: boolean
  series?: { slug: string; name: string } | null
}

export interface CircuitHubInput {
  circuit: SelectCircuit
  races: readonly HubRaceInput[]
  grandstands: readonly SelectGrandstand[]
  locations: readonly SelectCircuitLocation[]
  transport: readonly TransportInfoRow[]
  now: Date
}

export interface CircuitHubRace {
  id: string
  title: string
  seriesName: string | null
  dates: string
  href: string
  sprint: boolean
  state: "upcoming" | "live" | "finished"
}

export interface CircuitHubLink {
  label: string
  href: string
  external: boolean
}

export interface CircuitHubFact {
  term: string
  text: string | null
  link: CircuitHubLink | null
}

export interface CircuitHubTicket {
  raceTitle: string
  seriesName: string | null
  raceHref: string
  statusLabel: string
  checkedOnLabel: string
  sellerName: string
  sellerUrl: string
}

export interface CircuitHubStand {
  id: string
  name: string
  href: string
  view: string | null
  cover: string
  priceBand: string | null
  bestFor: string | null
  photo: CircuitHubPhoto | null
}

export interface CircuitHubAirport {
  key: string
  name: string
  distance: string | null
  transferTime: string | null
  transferMode: string | null
  sourceUrl: string | null
}

export interface CircuitHubTransportItem {
  id: string
  mode: string
  label: string
  summary: string | null
  details: TransportInfoDetail[]
  options: string[]
}

export interface CircuitHubTransportGroup {
  id: CircuitHubSubsectionId
  items: CircuitHubTransportItem[]
}

export interface CircuitHubFaq {
  question: string
  answer: string
  /** Longer section on this page, when one is rendered. */
  sectionId: CircuitHubSectionId | CircuitHubSubsectionId
}

export interface CircuitHubSource {
  label: string
  url: string
  checkedOn: string | null
}

export interface CircuitHubSection {
  id: CircuitHubSectionId
  label: string
}

/** A licensed photograph. `creditHtml` is shown wherever the photograph is. */
export interface CircuitHubPhoto {
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  author: string
  sourcePageUrl: string
  credit: string
  creditHtml: string
  licence: string
  licenceUrl: string
}

export type CircuitHubHeroImage =
  | ({ kind: "licensed" } & CircuitHubPhoto)
  | { kind: "stored"; src: string; alt: string; credit: RaceImageCredit }

export interface CircuitHub {
  name: string
  slug: string
  path: string
  crumbs: readonly Crumb[]
  place: string
  hero: {
    image: CircuitHubHeroImage | null
    nextRaces: CircuitHubRace[]
    guideHref: string | null
    websiteUrl: string | null
  }
  keyFacts: CircuitHubFact[]
  overviewPhoto: CircuitHubPhoto | null
  gettingTherePhoto: CircuitHubPhoto | null
  upcomingRaces: CircuitHubRace[]
  finishedRaces: CircuitHubRace[]
  tickets: CircuitHubTicket[]
  seating: {
    summary: string
    guideHref: string
    stands: CircuitHubStand[]
    formulaOneNote: boolean
    showPriceLegend: boolean
  } | null
  airports: CircuitHubAirport[]
  longDistance: CircuitHubTransportItem[]
  transportGroups: CircuitHubTransportGroup[]
  otherTransport: CircuitHubTransportItem[]
  leaving: FanTipSlot | null
  whatToBring: FanTipSlot | null
  fanTips: { box: FanTipsBox; slots: FanTipSlot[] } | null
  faqs: CircuitHubFaq[]
  sources: CircuitHubSource[]
  /** Every licensed photograph the page shows, in page order. */
  photoCredits: CircuitHubPhoto[]
  sections: CircuitHubSection[]
  geo: { latitude: number; longitude: number } | null
}

const PUBLIC_MODES = new Set([
  "public",
  "public_transport",
  "bus",
  "train",
  "rail",
  "metro",
  "mrt",
  "tram",
  "monorail",
  "ferry",
  "boat",
  "water_taxi"
])

const SUBSECTION_BY_MODE: Record<string, CircuitHubSubsectionId> = {
  shuttle: "shuttles",
  shuttle_bus: "shuttles",
  parking: "parking",
  taxi: "taxis-rideshare",
  rideshare: "taxis-rideshare",
  walking: "walking",
  walk: "walking"
}

const AROUND_ORDER: readonly CircuitHubSubsectionId[] = [
  "shuttles",
  "public-transport",
  "parking",
  "taxis-rideshare",
  "walking"
]

/** Slots shown under their own subsection, so the tips box does not repeat them. */
const SLOTS_SHOWN_ELSEWHERE: ReadonlySet<FanTipSlotId> = new Set([
  "getting-out",
  "what-you-can-bring"
])

const CITATION_MARK = /\s*\[L?\d+\]/g
/** Stored transport rows carry no check date, so quoted prices are left out. */
const QUOTED_PRICE =
  /[£$€¥]\s?\d|\b(?:AED|AUD|BHD|CAD|CHF|EUR|GBP|HUF|JPY|MXN|QAR|SAR|SGD|USD)\s?\d|\d\s?(?:AED|EUR|GBP|USD|QAR|euros?|pounds?|dollars?)\b/i
const DURATION =
  /\b\d+(?:\.\d+)?(?:[–-]\d+)?\s*(?:minutes?|mins?|hours?)\b|\ban hour\b/i

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function httpsOnly(url: string | null | undefined): string | null {
  const value = clean(url)
  return value && /^https:\/\/\S+$/i.test(value) ? value : null
}

/** Stored transport text that is safe to print: not raw JSON, no undated price. */
function plainText(value: string | null | undefined): string | null {
  const trimmed = clean(value)
  if (!trimmed || /^[[{]/.test(trimmed)) return null
  return QUOTED_PRICE.test(trimmed) ? null : trimmed
}

function sentence(value: string): string {
  const trimmed = value.trim()
  return /[.!?]["'’”)]?$/.test(trimmed) ? trimmed : `${trimmed}.`
}

function raceTitle(race: HubRaceInput): string {
  const season = String(race.season)
  return race.name.includes(season) ? race.name : `${race.name} ${season}`
}

function startTime(race: HubRaceInput): number {
  return new Date(race.weekend_start ?? race.date).getTime()
}

function isFormulaOne(race: HubRaceInput): boolean {
  return race.series?.slug === FORMULA_ONE_SLUG
}

function toHubRace(
  race: HubRaceInput,
  timeZoneId: string | null,
  now: Date
): CircuitHubRace | null {
  const href = racePagePath(race)
  if (!href) return null
  const finished = raceHasFinished(race, now)
  return {
    id: race.id,
    title: raceTitle(race),
    seriesName: clean(race.series?.name),
    dates: raceDatesLabel({ ...race, circuit: { timezone_id: timeZoneId } }),
    href,
    sprint: race.is_sprint_weekend,
    state: finished
      ? "finished"
      : race.status === "in_progress"
        ? "live"
        : "upcoming"
  }
}

/** Stand photographs use the stand name as alt text, except Club Corner,
 *  where one photograph covers sections B and C and is captioned plainly. */
function standPhotoAlt(
  standSlug: string,
  standName: string,
  circuitName: string
): string {
  if (standSlug === "club-corner-b-c") {
    return `Club Corner at ${circuitName}`
  }
  return `${standName} at ${circuitName}`
}

/** The licensed file for a slot, with `src` at the preferred width. */
function hubPhoto(
  circuitSlug: string,
  slot: CircuitPhotoSlot,
  alt: string,
  preferredWidth: number
): CircuitHubPhoto | null {
  const photo = findCircuitPhoto(circuitSlug, slot)
  const licenceUrl = httpsOnly(photo?.licenceUrl)
  const sourcePageUrl = httpsOnly(photo?.sourcePageUrl)
  if (!photo || !licenceUrl || !sourcePageUrl) return null
  const size =
    photo.sizes.find(entry => entry.width === preferredWidth) ?? photo.sizes[0]
  return {
    src: circuitPhotoSrc(photo, size.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: size.width,
    height: size.height,
    alt,
    author: photo.author,
    sourcePageUrl,
    credit: photo.credit,
    creditHtml: photo.creditHtml,
    licence: photo.licence,
    licenceUrl
  }
}

function heroImage(
  circuit: SelectCircuit,
  slug: string
): CircuitHubHeroImage | null {
  const licensed = hubPhoto(slug, "photo-hero", circuit.name, 1200)
  if (licensed) return { kind: "licensed", ...licensed }
  const src = resolveRaceImage({
    series: { slug: FORMULA_ONE_SLUG },
    circuit: { name: circuit.name, image_url: circuit.imageUrl }
  })
  if (!src) return null
  // A photograph is shown only when its credit is on record.
  const photo = RACE_CARD_PHOTOS.find(entry => entry.src === src)
  if (!photo) return null
  return {
    kind: "stored",
    src,
    alt: photo.alt,
    credit: {
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.commonsUrl
    }
  }
}

function buildAirports(
  circuit: SelectCircuit,
  locations: readonly SelectCircuitLocation[]
): CircuitHubAirport[] {
  const rows = airportsForCircuit({
    id: circuit.id,
    name: circuit.name,
    locations: [...locations]
  })
  const withDistance = rows.every(
    row => displayDistanceKm(row.distanceFromCircuit) !== null
  )
  const ordered = withDistance
    ? [...rows].sort(
        (a, b) => Number(a.distanceFromCircuit) - Number(b.distanceFromCircuit)
      )
    : rows
  return ordered.map(row => {
    const code = clean(row.airportCode)
    const meta = curatedAirportMeta(circuit.name, code)
    return {
      key: row.id,
      name: code ? `${row.name} (${code})` : row.name,
      distance: displayDistanceKm(row.distanceFromCircuit),
      transferTime: displayAirportTransferTime(circuit.name, row),
      transferMode: clean(meta?.transferMode),
      sourceUrl: httpsOnly(meta?.sourceUrl)
    }
  })
}

function toTransportItem(
  row: NormalizedTransportInfo
): CircuitHubTransportItem | null {
  const item = {
    id: row.id,
    mode: row.mode.replace(/[\s-]+/g, "_"),
    label: row.label,
    summary: plainText(row.summary),
    details: row.details.filter(detail => plainText(detail.text)),
    options: row.options.filter(option => plainText(option))
  }
  if (!item.summary && !item.details.length && !item.options.length) return null
  return item
}

function transportText(item: CircuitHubTransportItem): string {
  const parts = item.summary
    ? [item.summary]
    : item.options.length > 0
      ? item.options
      : item.details.map(detail => `${detail.label}: ${detail.text}`)
  return parts.map(sentence).join(" ")
}

function isLongDistance(row: NormalizedTransportInfo): boolean {
  return /long[\s_-]distance|intercity/i.test(`${row.mode} ${row.label}`)
}

function transportSubsection(mode: string): CircuitHubSubsectionId | null {
  if (PUBLIC_MODES.has(mode)) return "public-transport"
  return SUBSECTION_BY_MODE[mode] ?? null
}

function withoutCitations(slot: FanTipSlot): FanTipSlot {
  return {
    ...slot,
    bullets: slot.bullets
      .map(bullet => bullet.replace(CITATION_MARK, "").trim())
      .filter(Boolean)
  }
}

function airportSummary(airport: CircuitHubAirport): string | null {
  const parts = [airport.transferTime, airport.transferMode]
    .filter((part): part is string => part !== null)
    .map(sentence)
  return parts.length > 0 ? `From ${airport.name}: ${parts.join(" ")}` : null
}

function buildFaqs(input: {
  airports: CircuitHubAirport[]
  groups: CircuitHubTransportGroup[]
  tickets: CircuitHubTicket[]
  leaving: FanTipSlot | null
  whatToBring: FanTipSlot | null
}): CircuitHubFaq[] {
  const faqs: CircuitHubFaq[] = []
  const group = (id: CircuitHubSubsectionId) =>
    input.groups.find(entry => entry.id === id)?.items ?? []
  const describe = (item: CircuitHubTransportItem) =>
    `${item.label}: ${transportText(item)}`

  const carFree = [
    ...group("public-transport").slice(0, 1),
    ...group("shuttles").slice(0, 1)
  ]
  const railAirport = input.airports.find(airport =>
    /metro|train|rail|cercan|bus|tram|ferry/i.test(airport.transferMode ?? "")
  )
  if (carFree.length > 0) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.carFree,
      answer: carFree.map(describe).join(" "),
      sectionId: group("public-transport").length
        ? "public-transport"
        : "shuttles"
    })
  } else if (railAirport) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.carFree,
      answer: airportSummary(railAirport)!,
      sectionId: "transfers"
    })
  }

  const exitReport = input.leaving?.bullets.find(
    bullet => DURATION.test(bullet) && /after|queue|shuttle|bus/i.test(bullet)
  )
  if (exitReport) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.leaving,
      answer: `Fan reports, not an official estimate. ${exitReport}`,
      sectionId: "leaving"
    })
  }

  const ticket = input.tickets[0]
  if (ticket) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.tickets,
      answer: `Ticket status for the ${ticket.raceTitle}, ${ticket.checkedOnLabel}: ${sentence(ticket.statusLabel)} The seller is the ${ticket.sellerName}. ${brand.name} does not sell tickets.`,
      sectionId: "tickets"
    })
  }

  const bag = input.whatToBring?.bullets.find(bullet =>
    /\bbags?\b|backpacks?/i.test(bullet)
  )
  const water = input.whatToBring?.bullets.find(bullet => /water/i.test(bullet))
  if (input.whatToBring && bag && water) {
    const edition = input.whatToBring.edition?.replace(/^\(|\)$/g, "")
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.bag,
      answer: [
        edition ? `Source: ${sentence(edition)}` : null,
        ...new Set([bag, water])
      ]
        .filter(Boolean)
        .join(" "),
      sectionId: "what-to-bring"
    })
  }

  const parking = group("parking").find(item =>
    /\bfree\b|\bbook|reserv|pre-?pa(?:y|id)|permit|\bpass\b/i.test(
      transportText(item)
    )
  )
  if (parking) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.parking,
      answer: describe(parking),
      sectionId: "parking"
    })
  }

  const taxi = group("taxis-rideshare").find(item =>
    /after|queue|surge|wait|scarce|limited|availab/i.test(transportText(item))
  )
  if (taxi) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.taxi,
      answer: describe(taxi),
      sectionId: "taxis-rideshare"
    })
  }

  return faqs.slice(0, CIRCUIT_HUB_FAQ_LIMIT)
}

function buildSources(input: {
  tickets: CircuitHubTicket[]
  airports: CircuitHubAirport[]
  fanTips: FanTipsBox | null
  websiteUrl: string | null
  name: string
}): CircuitHubSource[] {
  const sources: CircuitHubSource[] = []
  const add = (
    label: string,
    url: string | null | undefined,
    checkedOn: string | null = null
  ) => {
    const href = httpsOnly(url)
    if (!href || sources.some(source => source.url === href)) return
    sources.push({ label, url: href, checkedOn })
  }

  for (const ticket of input.tickets) {
    add(
      `${ticket.sellerName}: ${ticket.raceTitle}`,
      ticket.sellerUrl,
      ticket.checkedOnLabel.replace(/^checked /, "")
    )
  }
  for (const airport of input.airports) {
    add(`Getting to the circuit from ${airport.name}`, airport.sourceUrl)
  }
  for (const source of input.fanTips?.sources ?? []) {
    add(source.label, source.href)
  }
  add(`${input.name} website`, input.websiteUrl)
  return sources
}

/**
 * Everything a circuit hub shows, from supplied rows and repository content.
 * A field with no data is left out, and so is the section that would hold it.
 */
export function buildCircuitHub(input: CircuitHubInput): CircuitHub {
  const { circuit, now } = input
  const name = circuit.name
  const slug = slugify(name)
  const path = circuitHubPath(name)
  const timeZoneId = circuit.timezoneId

  const scheduled = input.races
    .filter(race => race.status !== "cancelled")
    .sort((a, b) => startTime(a) - startTime(b))
  const open = scheduled.filter(race => !raceHasFinished(race, now))
  const toRaces = (races: readonly HubRaceInput[]) =>
    races
      .map(race => toHubRace(race, timeZoneId, now))
      .filter((race): race is CircuitHubRace => race !== null)
  const upcomingRaces = toRaces(open)
  const finishedRaces = toRaces(
    scheduled
      .filter(
        race =>
          raceHasFinished(race, now) && race.season >= now.getUTCFullYear()
      )
      .reverse()
  )

  const nextFormulaOne = open.find(isFormulaOne)
  const nextRaces = toRaces(
    [...new Set([open[0], nextFormulaOne])].filter(
      (race): race is HubRaceInput => race !== undefined
    )
  )

  const tickets = open.flatMap<CircuitHubTicket>(race => {
    const fact = ticketKeyFact(race.slug)
    const raceHref = racePagePath(race)
    const sellerUrl = httpsOnly(fact?.sellerUrl)
    if (!fact || !raceHref || !sellerUrl) return []
    return [
      {
        raceTitle: raceTitle(race),
        seriesName: clean(race.series?.name),
        raceHref,
        statusLabel: fact.label,
        checkedOnLabel: fact.checkedOnLabel,
        sellerName: fact.sellerName,
        sellerUrl
      }
    ]
  })

  const stands = [...input.grandstands]
    .sort((a, b) => (b.viewRating ?? 0) - (a.viewRating ?? 0))
    .map<CircuitHubStand>(stand => ({
      id: stand.id,
      name: stand.name,
      href: `${path}/grandstands#${grandstandAnchorId(stand.slug)}`,
      view: formatViewRating(stand.viewRating) || null,
      cover: formatCoverSun(stand.covered, stand.sunExposure),
      priceBand: formatPriceTier(stand.priceTier) || null,
      bestFor: formatBestFor(stand.bestFor) || null,
      photo: hubPhoto(
        slug,
        `photo-stand-${stand.slug}`,
        standPhotoAlt(stand.slug, stand.name, name),
        800
      )
    }))
  const seating =
    stands.length > 0
      ? {
          summary: `${stands.length} ${grandstandComparedPhrase(stands.length)} on view, cover, sun and price band.`,
          guideHref: `${path}/grandstands`,
          stands,
          formulaOneNote: scheduled.some(race => !isFormulaOne(race)),
          showPriceLegend: stands.some(stand => stand.priceBand !== null)
        }
      : null

  const airports = buildAirports(circuit, input.locations)

  const normalized = normalizeTransportList([...input.transport])
  const longDistance: CircuitHubTransportItem[] = []
  const grouped = new Map<CircuitHubSubsectionId, CircuitHubTransportItem[]>()
  const otherTransport: CircuitHubTransportItem[] = []
  for (const row of normalized) {
    const item = toTransportItem(row)
    if (!item) continue
    if (isLongDistance(row)) {
      longDistance.push(item)
      continue
    }
    const subsection = transportSubsection(item.mode)
    if (!subsection) {
      otherTransport.push(item)
      continue
    }
    grouped.set(subsection, [...(grouped.get(subsection) ?? []), item])
  }
  const transportGroups = AROUND_ORDER.flatMap(id => {
    const items = grouped.get(id)
    return items ? [{ id, items }] : []
  })

  const box = fanTipsForRace({
    circuitName: name,
    seriesSlug: FORMULA_ONE_SLUG,
    slug: nextFormulaOne?.slug
  })
  const slots = visibleFanTipSlots(box?.slots ?? [])
    .map(withoutCitations)
    .filter(slot => slot.bullets.length > 0)
  const slot = (id: FanTipSlotId) =>
    slots.find(entry => entry.id === id) ?? null
  const leaving = slot("getting-out")
  const whatToBring = slot("what-you-can-bring")
  const remaining = slots.filter(entry => !SLOTS_SHOWN_ELSEWHERE.has(entry.id))
  const fanTips = box && remaining.length ? { box, slots: remaining } : null

  const keyFacts: CircuitHubFact[] = []
  const next = upcomingRaces[0]
  if (next) {
    keyFacts.push({
      term: "Next race",
      text: next.dates,
      link: { label: next.title, href: next.href, external: false }
    })
  }
  const ticket = tickets[0]
  if (ticket) {
    keyFacts.push({
      term: "Tickets",
      text: `${ticket.statusLabel} (${ticket.checkedOnLabel}) for the ${ticket.raceTitle}`,
      link: null
    })
    keyFacts.push({
      term: "Official seller",
      text: null,
      link: {
        label: ticket.sellerName,
        href: ticket.sellerUrl,
        external: true
      }
    })
  }
  const airport = airports[0]
  if (airport) {
    const nearestKnown =
      airports.length === 1 || airports.every(entry => entry.distance !== null)
    keyFacts.push({
      term: nearestKnown ? "Nearest airport" : "Airport",
      text: airport.distance
        ? `${airport.name}, ${airport.distance} from the circuit`
        : airport.name,
      link: null
    })
  }
  const publicItem = transportGroups.find(
    entry => entry.id === "public-transport" || entry.id === "shuttles"
  )?.items[0]
  const gettingThere =
    (airport ? airportSummary(airport) : null) ??
    (publicItem ? `${publicItem.label}: ${transportText(publicItem)}` : null)
  if (gettingThere) {
    keyFacts.push({ term: "Getting there", text: gettingThere, link: null })
  }

  const websiteUrl = httpsOnly(circuit.websiteUrl)
  const faqs = buildFaqs({
    airports,
    groups: transportGroups,
    tickets,
    leaving,
    whatToBring
  })
  const sources = buildSources({
    tickets,
    airports,
    fanTips: box && slots.length ? box : null,
    websiteUrl,
    name
  })

  const image = heroImage(circuit, slug)
  const overviewPhoto = hubPhoto(
    slug,
    "photo-overview",
    `${name} overview`,
    800
  )
  const hasGettingThere = airports.length + longDistance.length > 0
  const gettingTherePhoto = hasGettingThere
    ? hubPhoto(slug, "photo-getting-there", `Travelling to ${name}`, 800)
    : null
  const photoCredits = [
    image?.kind === "licensed" ? image : null,
    overviewPhoto,
    ...stands.map(stand => stand.photo),
    gettingTherePhoto
  ].filter((photo): photo is CircuitHubPhoto => photo !== null)

  const present: Record<CircuitHubSectionId, boolean> = {
    "key-facts": keyFacts.length > 0,
    races: upcomingRaces.length + finishedRaces.length > 0,
    tickets: tickets.length > 0,
    seating: seating !== null,
    "getting-there": hasGettingThere,
    "getting-around":
      transportGroups.length + otherTransport.length > 0 || leaving !== null,
    "fan-tips": fanTips !== null,
    "know-before-you-go": whatToBring !== null,
    faq: faqs.length > 0,
    sources: sources.length + photoCredits.length > 0
  }
  const sections = (Object.keys(present) as CircuitHubSectionId[])
    .filter(id => present[id])
    .map(id => ({ id, label: CIRCUIT_HUB_SECTION_LABELS[id] }))

  const guideRace = nextFormulaOne ?? scheduled.filter(isFormulaOne).at(-1)
  const guide = guideRace
    ? guideSlugForRace({
        circuitName: name,
        season: guideRace.season,
        seriesSlug: FORMULA_ONE_SLUG
      })
    : null

  const latitude = Number(circuit.latitude)
  const longitude = Number(circuit.longitude)
  const location = clean(circuit.location)
  const place = [
    location && location.toLowerCase() !== name.toLowerCase() ? location : null,
    clean(circuit.country)
  ]
    .filter(Boolean)
    .join(", ")

  return {
    name,
    slug,
    path,
    crumbs: [homeCrumb, circuitsCrumb, { name, path }],
    place,
    hero: {
      image,
      nextRaces,
      guideHref: guide ? `/guides/${guide}` : null,
      websiteUrl
    },
    keyFacts,
    overviewPhoto,
    gettingTherePhoto,
    upcomingRaces,
    finishedRaces,
    tickets,
    seating,
    airports,
    longDistance,
    transportGroups,
    otherTransport,
    leaving,
    whatToBring,
    fanTips,
    faqs,
    sources,
    photoCredits,
    sections,
    geo:
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      (latitude !== 0 || longitude !== 0)
        ? { latitude, longitude }
        : null
  }
}

/**
 * Structured data for the hub, in page order. BreadcrumbList comes from the
 * shared breadcrumb. FAQ strings come from the same array as the visible text.
 */
export function buildCircuitHubJsonLd(
  hub: CircuitHub
): Array<Record<string, unknown>> {
  const url = canonicalUrl(hub.path)
  const output: Array<Record<string, unknown>> = [
    {
      "@context": "https://schema.org",
      "@type": "Place",
      "@id": `${url}#hero`,
      name: hub.name,
      url,
      ...(hub.place
        ? {
            address: {
              "@type": "PostalAddress",
              ...addressParts(hub.place)
            }
          }
        : {}),
      ...(hub.geo ? { geo: { "@type": "GeoCoordinates", ...hub.geo } } : {}),
      ...(hub.hero.image
        ? {
            image: hub.hero.image.src.startsWith("/")
              ? canonicalUrl(hub.hero.image.src)
              : hub.hero.image.src
          }
        : {}),
      ...(hub.hero.websiteUrl ? { sameAs: hub.hero.websiteUrl } : {})
    }
  ]

  const list = (
    id: CircuitHubSectionId,
    items: Array<{ name: string; href: string }>
  ) => {
    if (items.length === 0) return
    output.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${url}#${id}`,
      name: CIRCUIT_HUB_SECTION_LABELS[id],
      itemListElement: items.map((item, index) => {
        const [pathname, hash] = item.href.split("#")
        return {
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          url: `${canonicalUrl(pathname)}${hash ? `#${hash}` : ""}`
        }
      })
    })
  }
  list(
    "races",
    hub.upcomingRaces.map(race => ({ name: race.title, href: race.href }))
  )
  list("seating", hub.seating?.stands ?? [])

  if (hub.faqs.length > 0) {
    output.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: hub.faqs.map(faq => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer }
      }))
    })
  }

  return output
}

function addressParts(place: string): Record<string, string> {
  const parts = place.split(", ")
  const country = parts.pop()!
  return {
    ...(parts.length ? { addressLocality: parts.join(", ") } : {}),
    addressCountry: country
  }
}

function listPhrase(items: string[]): string {
  if (items.length < 2) return items.join("")
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}

/** Title and description naming only what the page holds. */
export function circuitHubSeo(hub: CircuitHub): {
  title: string
  description: string
} {
  const has = (id: CircuitHubSectionId) =>
    hub.sections.some(section => section.id === id)
  const topics = [
    has("races") ? "race dates" : null,
    has("tickets") ? "ticket status" : null,
    has("seating") ? "where to sit" : null,
    has("getting-there") ? "getting there" : null,
    has("getting-around") ? "getting around" : null,
    has("fan-tips") ? "fan tips" : null
  ].filter((topic): topic is string => topic !== null)

  const headline = topics.slice(0, 3)
  const next = hub.upcomingRaces[0]
  const where = hub.place ? ` in ${hub.place}` : ""
  const intro = topics.length
    ? `${listPhrase(topics)} for ${hub.name}${where}.`
    : `${hub.name}${where}.`
  const dates = next ? ` Next: ${next.title}, ${next.dates}.` : ""

  return {
    title: `${hub.name}${headline.length ? `: ${listPhrase(headline)}` : ""} | ${brand.name}`,
    description: `${intro.charAt(0).toUpperCase()}${intro.slice(1)}${dates}`
  }
}
