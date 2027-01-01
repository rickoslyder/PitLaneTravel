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
  nightHeroPhoto,
  type NightHeroPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { withGrandstandOverrides } from "@/content/grandstand-card-overrides"
import { grandstandAnchorId } from "@/data/circuit-seating-maps/match"
import { seatViewForStand, type SeatView } from "@/data/seat-views"
import { circuitHubExtras } from "@/data/circuit-hub-extras"
import {
  grandstandDiagram,
  type GrandstandDiagram
} from "@/data/grandstand-diagrams"
import {
  INDYCAR_VENUE_PHOTOS,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import { NASCAR_VENUE_PHOTOS } from "@/data/nascar/venue-photos"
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
import {
  circuitHubTrackFacts,
  type CircuitHubTrackFact
} from "@/lib/circuit-hub-track-facts"
import {
  circuitHubPath,
  FORMULA_ONE_SLUG,
  isHubRace,
  listPhrase,
  type HubCircuit,
  type HubSeries
} from "@/lib/circuit-hubs"
import { racePagePath } from "@/lib/circuit-race-links"
import { raceHasFinished } from "@/lib/finished-race"
import { roundWasReplaced } from "@/lib/replaced-rounds"
import {
  formatBestFor,
  formatCoverSun,
  formatPriceTier,
  formatViewRating,
  grandstandComparedPhrase
} from "@/lib/grandstand-copy"
import { roofStatus } from "@/lib/grandstand-flags"
import { compareGrandstandsByView } from "@/lib/grandstand-order"
import {
  formatCalendarDayRange,
  formatRaceCalendarDate
} from "@/lib/race-datetime"
import { seriesCalendarLinks } from "@/lib/series-calendars"
import { circuitExtraEvents } from "@/data/circuit-extra-events"
import { circuitSourceName } from "@/data/circuit-source-names"
import { guideSlugForRace } from "@/lib/race-guide-links"
import { raceDatesLabel, ticketKeyFact } from "@/lib/race-key-facts"
import {
  creditNotesCrop,
  raceCardPhotoCredit,
  resolveRaceImage,
  type RaceImageCredit
} from "@/lib/race-series-image"
import { slugify } from "@/lib/series"
import {
  applyStoredAirports,
  capitalizePhrase,
  getCircuitTravelContent,
  getCircuitTravelSection,
  type CircuitTravelContent,
  type StoredAirportInput
} from "@/lib/circuit-travel-content"
import { canonicalUrl } from "@/lib/site-metadata"
import { withCheckedWeekend } from "@/lib/race-page-overrides"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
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
  | "where-to-stay"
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
  "getting-around": "Getting around on race weekend",
  "where-to-stay": "Where to stay",
  "fan-tips": "Formula 1 fan tips",
  "know-before-you-go": "Know before you go",
  faq: "FAQ",
  sources: "Sources"
}

/** DOM id for a section heading. The heading keeps #getting-around; #getting-around-on-race-weekend is an alias. */
export function circuitHubSectionHeadingId(id: CircuitHubSectionId): string {
  return id === "getting-around" ? "getting-around-on-race-weekend" : id
}

export const CIRCUIT_HUB_TRAVEL_SECTION_IDS = [
  "getting-there",
  "getting-around",
  "where-to-stay"
] as const

export type CircuitHubTravelSectionId =
  (typeof CIRCUIT_HUB_TRAVEL_SECTION_IDS)[number]

export const CIRCUIT_HUB_SUBSECTION_LABELS: Record<
  CircuitHubSubsectionId,
  string
> = {
  grandstands: "Formula 1 grandstands",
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
  leaving: "How long does it take to leave after the Formula 1 race?",
  tickets: "Are tickets on sale, and where is the official seller?",
  bag: "What size bag can I bring to the Formula 1 weekend, and can I bring water?",
  parking: "Is parking free, and do I need to book it?",
  taxi: "Can I rely on a taxi or rideshare after the race?"
} as const

export const CIRCUIT_HUB_FAQ_LIMIT = 8

/** Printed beside transport notes where more than one series races. */
export const CIRCUIT_HUB_TRANSPORT_NOTE =
  "Shuttle, parking and access arrangements can differ between race weekends. Check with the organiser of your event."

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
  circuit: HubCircuit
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
  state: "upcoming" | "live" | "finished" | "cancelled"
  /** One line on the weekend, for races that have no page of their own. */
  detail?: string
  /** The link leaves the site, for races that have no page of their own. */
  external?: boolean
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
  diagram: GrandstandDiagram | null
  /** A correction or seating statement from the checked card override. */
  note: string | null
  seatView: SeatView | null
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
  /** Set for a night photograph, which the hero shows behind the title. */
  night?: NightHeroPhoto
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  /** A short caption, where the photograph needs one above its credit. */
  caption?: string
  author: string
  sourcePageUrl: string
  credit: string
  creditHtml: string
  licence: string
  licenceUrl: string
}

export type CircuitHubHeroImage =
  | ({
      kind: "licensed"
      /** An upright crop of the same photograph for phones. */
      mobile?: { src: string; width: number; height: number }
    } & CircuitHubPhoto)
  | {
      kind: "indycar"
      src: string
      alt: string
      photo: IndyCarPhotoImage
      /** A 4:5 crop of the same photograph for phones. */
      mobileSrc: string | null
    }
  | { kind: "stored"; src: string; alt: string; credit: RaceImageCredit }

export interface CircuitHub {
  name: string
  slug: string
  path: string
  crumbs: readonly Crumb[]
  place: string
  /** Series racing here from the first hub season, in display order. */
  series: string[]
  hero: {
    image: CircuitHubHeroImage | null
    nextRaces: CircuitHubRace[]
    /** Series that race here without a race page on the site, such as NASCAR. */
    otherSeries: string[]
    /** The official calendars to point to while no race here has dates. */
    calendars: CircuitHubLink[]
    guideHref: string | null
    websiteUrl: string | null
  }
  keyFacts: CircuitHubFact[]
  /** Published track figures for the next race of each series held here. */
  trackFacts: CircuitHubTrackFact[]
  overviewPhoto: CircuitHubPhoto | null
  /** A narrow-viewport replacement for the overview, when the file needs one. */
  overviewPhotoMobile: CircuitHubPhoto | null
  gettingTherePhoto: CircuitHubPhoto | null
  upcomingRaces: CircuitHubRace[]
  finishedRaces: CircuitHubRace[]
  tickets: CircuitHubTicket[]
  /** Formula 1 seating. Null where Formula 1 does not race. */
  seating: {
    note: string
    summary: string
    guideHref: string
    stands: CircuitHubStand[]
    showPriceLegend: boolean
  } | null
  airports: CircuitHubAirport[]
  longDistance: CircuitHubTransportItem[]
  transportGroups: CircuitHubTransportGroup[]
  otherTransport: CircuitHubTransportItem[]
  transportNote: string | null
  leaving: FanTipSlot | null
  whatToBring: FanTipSlot | null
  fanTips: { box: FanTipsBox; slots: FanTipSlot[] } | null
  faqs: CircuitHubFaq[]
  sources: CircuitHubSource[]
  /** Every licensed photograph the page shows, in page order. */
  photoCredits: CircuitHubPhoto[]
  sections: CircuitHubSection[]
  geo: { latitude: number; longitude: number } | null
  /** Structured travel copy, when a published content file exists. */
  travel: CircuitTravelContent | null
  /**
   * Subsection ids from the stored layout that travel copy still has to
   * keep as alias anchors, plus airports when the travel card is shown.
   */
  anchorAliases: readonly CircuitHubSubsectionId[]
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
const NAMES_FORMULA_ONE = /\bF1\b|\bformula[\s-]?(?:1|one)\b/i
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
      ? roundWasReplaced(race.slug)
        ? "cancelled"
        : "finished"
      : race.status === "in_progress"
        ? "live"
        : "upcoming"
  }
}

const DAY_MS = 86_400_000

interface DatedRace {
  race: CircuitHubRace
  /** Start of the weekend, in milliseconds. */
  start: number
}

function isoCalendarDay(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return { year, month, day }
}

/**
 * The dated race weekends of series that have no race page here, for the
 * circuit's signpost, series line and races list. They link to the organiser.
 */
function extraEventRaces(slug: string, now: Date): DatedRace[] {
  return circuitExtraEvents(slug).flatMap(event => {
    const first = isoCalendarDay(event.weekendStart)
    const last = isoCalendarDay(event.weekendEnd)
    const start = Date.UTC(first.year, first.month - 1, first.day)
    const end = Date.UTC(last.year, last.month - 1, last.day) + DAY_MS
    if (!Number.isFinite(start) || !Number.isFinite(end)) return []
    const nowMs = now.getTime()
    return [
      {
        start,
        race: {
          id: event.id,
          title: event.title,
          seriesName: event.seriesName,
          dates: formatCalendarDayRange(first, last),
          href: event.href,
          sprint: false,
          state:
            end <= nowMs ? "finished" : start <= nowMs ? "live" : "upcoming",
          detail: event.detail,
          external: true
        } satisfies CircuitHubRace
      }
    ]
  })
}

function datedRaces(
  races: readonly HubRaceInput[],
  timeZoneId: string | null,
  now: Date
): DatedRace[] {
  return races.flatMap(race => {
    const hubRace = toHubRace(race, timeZoneId, now)
    return hubRace ? [{ race: hubRace, start: startTime(race) }] : []
  })
}

function inDateOrder(items: readonly DatedRace[], newestFirst = false) {
  return [...items]
    .sort((a, b) => (newestFirst ? b.start - a.start : a.start - b.start))
    .map(item => item.race)
}

/** The earliest weekend of each series, so a circuit shows one per series. */
function firstPerSeries(items: readonly DatedRace[]): DatedRace[] {
  const seen = new Set<string>()
  return [...items]
    .sort((a, b) => a.start - b.start)
    .filter(item => {
      const key = item.race.seriesName ?? item.race.id
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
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
  const night = nightHeroPhoto(photo)
  return {
    ...(night ? { night } : {}),
    src: circuitPhotoSrc(photo, size.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: size.width,
    height: size.height,
    alt: photo.alt?.trim() || alt,
    ...(photo.caption?.trim() ? { caption: photo.caption.trim() } : {}),
    author: photo.author,
    sourcePageUrl,
    credit: photo.credit,
    creditHtml: houseCreditHtml(photo.creditHtml),
    licence: photo.licence,
    licenceUrl
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/** A credited NASCAR venue photograph, as a licensed hub photograph. */
function nascarHubPhoto(slug: string): CircuitHubPhoto | null {
  const photo = NASCAR_VENUE_PHOTOS[slug]
  if (!photo) return null
  const link = (href: string, text: string) =>
    `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`
  const cropped = creditNotesCrop(photo) ? " (cropped)" : ""
  return {
    src: photo.src,
    srcSet: photo.srcSet!,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
    caption: photo.caption,
    author: photo.author,
    sourcePageUrl: photo.commonsUrl,
    credit: `Photo: ${photo.author}, ${photo.licence}${cropped}, via Wikimedia Commons`,
    creditHtml: `Photo: ${link(photo.commonsUrl, photo.author)}, ${link(photo.licenceUrl, photo.licence)}${cropped}, via ${link(photo.commonsUrl, "Wikimedia Commons")}`,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl
  }
}

/**
 * The licensed hero photograph when one is on file, then the venue's IndyCar
 * hero, then its NASCAR venue photograph. Otherwise a credited stored photograph: where Formula 1 races, only its own photographs are used;
 * elsewhere, only one filed against a race held here.
 */
function heroImage(
  circuit: HubCircuit,
  slug: string,
  races: readonly HubRaceInput[],
  formulaOne: boolean
): CircuitHubHeroImage | null {
  const licensed = hubPhoto(slug, "photo-hero", circuit.name, 1200)
  if (licensed) {
    // A night photograph carries its own phone crop.
    const crop = licensed.night
      ? undefined
      : findCircuitPhoto(slug, "photo-hero")?.mobile
    const mobile = crop
      ? {
          src: `/images/circuits/${slug}/${crop.file}`,
          width: crop.width,
          height: crop.height
        }
      : undefined
    return { kind: "licensed", ...licensed, ...(mobile ? { mobile } : {}) }
  }
  const venuePhotos = INDYCAR_VENUE_PHOTOS[slug]
  const hero = venuePhotos?.hero
  if (hero) {
    const mobile = venuePhotos["hero-mobile"]
    return {
      kind: "indycar",
      src: hero.src,
      alt: hero.alt,
      photo: hero,
      // Only a crop of this photograph, so its caption and credit still apply.
      mobileSrc: mobile?.commonsUrl === hero.commonsUrl ? mobile.src : null
    }
  }
  const nascar = nascarHubPhoto(slug)
  if (nascar) return { kind: "licensed", ...nascar }
  for (const race of races) {
    if (formulaOne && !isFormulaOne(race)) continue
    const src = resolveRaceImage({
      slug: race.slug,
      series: race.series,
      circuit: { name: circuit.name, image_url: circuit.imageUrl }
    })
    // A photograph is shown only when its credit is on record.
    const photo = RACE_CARD_PHOTOS.find(
      entry =>
        (entry.src === src || entry.circuitImageUrl === src) &&
        !entry.anyVenue &&
        !entry.raceAction
    )
    if (!photo) continue
    return {
      kind: "stored",
      src: photo.src,
      alt: photo.alt,
      credit: raceCardPhotoCredit(photo)
    }
  }
  return null
}

function buildAirports(
  circuit: Pick<SelectCircuit, "id" | "name">,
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
      distance: displayDistanceKm(row.distanceFromCircuit, {
        id: row.id,
        airportCode: code
      }),
      transferTime: displayAirportTransferTime(circuit.name, row),
      transferMode: clean(meta?.transferMode),
      sourceUrl: httpsOnly(meta?.sourceUrl)
    }
  })
}

/** A note naming Formula 1 is left out where Formula 1 does not race. */
function toTransportItem(
  row: NormalizedTransportInfo,
  formulaOne: boolean
): CircuitHubTransportItem | null {
  const usable = (text: string | null) => {
    const plain = plainText(text)
    return plain && (formulaOne || !NAMES_FORMULA_ONE.test(plain))
      ? plain
      : null
  }
  if (!formulaOne && NAMES_FORMULA_ONE.test(row.label)) return null
  const item = {
    id: row.id,
    mode: row.mode.replace(/[\s-]+/g, "_"),
    label: row.label,
    summary: usable(row.summary),
    details: row.details.filter(detail => usable(detail.text)),
    options: row.options.filter(option => usable(option))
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

/** Kilometres from a display distance such as "about 95 km" or "14 km away". */
function distanceKilometres(distance: string | null): number | null {
  if (!distance) return null
  const match = /(\d+(?:\.\d+)?)\s*km\b/i.exec(distance)
  if (!match) return null
  const value = Number(match[1])
  return Number.isFinite(value) && value > 0 ? value : null
}

/**
 * Airport named in the key facts. List order is the display order, which
 * published copy may not sort by distance. The shortest known distance is
 * named "Nearest airport". If no distance is known, the first listed row
 * is labelled "Airport".
 */
function airportDistancePhrase(distance: string): string {
  if (/from the circuit\b/i.test(distance)) return distance
  if (/\bminutes?\b|\baccording to\b/i.test(distance)) return distance
  return `${distance} from the circuit`
}

function nearestListedAirport(airports: readonly CircuitHubAirport[]): {
  airport: CircuitHubAirport
  known: boolean
} | null {
  const first = airports[0]
  if (!first) return null
  if (airports.length === 1) return { airport: first, known: true }
  const lengths = airports.map(airport => distanceKilometres(airport.distance))
  const measured = lengths.flatMap((length, index) =>
    length == null ? [] : [index]
  )
  if (measured.length === 0) return { airport: first, known: false }
  let best = measured[0]!
  for (const index of measured) {
    if (lengths[index]! < lengths[best]!) best = index
  }
  // When the first listed airport has no kilometre figure, don't call
  // another row the nearest: an unmeasured airport may be closer.
  if (measured.length < airports.length && lengths[0] == null) {
    return { airport: first, known: false }
  }
  return { airport: airports[best]!, known: true }
}

/**
 * Subsection ids from the stored layout. The travel layout renders the
 * parent section instead, so a FAQ link uses that when the subsection is absent.
 */
const FAQ_SECTION_FALLBACK: Partial<
  Record<CircuitHubSectionId | CircuitHubSubsectionId, CircuitHubSectionId>
> = {
  airports: "getting-there",
  transfers: "getting-there",
  "long-distance": "getting-there",
  shuttles: "getting-around",
  "public-transport": "getting-around",
  parking: "getting-around",
  "taxis-rideshare": "getting-around",
  walking: "getting-around",
  leaving: "getting-around",
  "what-to-bring": "know-before-you-go"
}

function faqSectionId(
  preferred: CircuitHubSectionId | CircuitHubSubsectionId,
  anchors: ReadonlySet<string>
): CircuitHubSectionId | CircuitHubSubsectionId {
  if (anchors.has(preferred)) return preferred
  const fallback = FAQ_SECTION_FALLBACK[preferred]
  if (fallback && anchors.has(fallback)) return fallback
  return preferred
}

/** Ids the hub page actually renders, so FAQ links are not dead. */
function renderedAnchorIds(input: {
  travel: CircuitTravelContent | null
  airports: readonly CircuitHubAirport[]
  longDistance: readonly CircuitHubTransportItem[]
  transportGroups: readonly CircuitHubTransportGroup[]
  otherTransport: readonly CircuitHubTransportItem[]
  leaving: FanTipSlot | null
  whatToBring: FanTipSlot | null
  hasKeyFacts: boolean
  hasRaces: boolean
  hasTickets: boolean
  hasSeating: boolean
  hasFanTips: boolean
  anchorAliases?: readonly CircuitHubSubsectionId[]
}): Set<string> {
  const ids = new Set<string>()
  if (input.hasKeyFacts) ids.add("key-facts")
  if (input.hasRaces) ids.add("races")
  if (input.hasTickets) ids.add("tickets")
  if (input.hasSeating) {
    ids.add("seating")
    ids.add("grandstands")
  }
  if (input.hasFanTips) ids.add("fan-tips")
  if (input.whatToBring) {
    ids.add("know-before-you-go")
    ids.add("what-to-bring")
  }

  if (input.travel) {
    for (const section of input.travel.sections) {
      const id =
        section.id === "getting-around-on-race-weekend"
          ? "getting-around"
          : section.id
      ids.add(id)
      if (id === "getting-around") ids.add("getting-around-on-race-weekend")
    }
    if (input.airports.length > 0) ids.add("airports")
    for (const id of input.anchorAliases ?? []) ids.add(id)
    if (input.leaving) ids.add("leaving")
    return ids
  }

  const hasGettingThere = input.airports.length + input.longDistance.length > 0
  const hasGettingAround =
    input.transportGroups.length + input.otherTransport.length > 0 ||
    input.leaving !== null
  if (hasGettingThere) {
    ids.add("getting-there")
    if (input.airports.length > 0) ids.add("airports")
    if (
      input.airports.some(
        airport => airport.transferTime || airport.transferMode
      )
    ) {
      ids.add("transfers")
    }
    if (input.longDistance.length > 0) ids.add("long-distance")
  }
  if (hasGettingAround) {
    ids.add("getting-around")
    ids.add("getting-around-on-race-weekend")
    for (const group of input.transportGroups) ids.add(group.id)
    if (input.leaving) ids.add("leaving")
  }
  return ids
}

/**
 * Short public label for an official source URL: its host, as in
 * gplb.com or silverstone.co.uk. The full URL stays in Sources.
 */
function officialSourceLabel(url: string): string {
  return /^https:\/\/(?:www\.)?([^/?#]+)/i.exec(url)?.[1] ?? url
}

/**
 * The transfer note as a sentence. Notes written to follow the airport
 * card's distance figure repeat it, so that lead-in is dropped.
 */
function airportTransferSentence(mode: string | null): string | null {
  const trimmed = clean(mode)
  if (!trimmed) return null
  const withoutDistanceLead = trimmed
    .replace(
      /^\(\s*\d+(?:\.\d+)?\s*(?:km|mi|mile|miles)\s*\)\s*from the circuit\.\s*/i,
      ""
    )
    .replace(/^away[.,]\s*/i, "")
    .trim()
  const text = withoutDistanceLead || trimmed
  return capitalizePhrase(sentence(text))
}

/**
 * The car-free answer when the hub has no public-transport or shuttle
 * note of its own: the transfer row for the first airport with a rail,
 * metro, tram, bus or ferry link, its journey time and an official
 * source.
 */
function airportTransferAnswer(
  airport: CircuitHubAirport,
  fallbackSourceUrl: string | null
): string {
  const note = airportTransferSentence(airport.transferMode)
  const time = clean(airport.transferTime)
  const sourceUrl = httpsOnly(airport.sourceUrl ?? fallbackSourceUrl)
  return [
    note ? `${airport.name} to the circuit: ${note}` : airport.name,
    time
      ? `Journey time: ${sentence(
          `${time.charAt(0).toLocaleLowerCase()}${time.slice(1)}`
        )}`
      : null,
    sourceUrl ? `Source: ${officialSourceLabel(sourceUrl)}.` : null
  ]
    .filter(part => part !== null)
    .join(" ")
}

function buildFaqs(input: {
  series: readonly HubSeries[]
  airports: CircuitHubAirport[]
  groups: CircuitHubTransportGroup[]
  tickets: CircuitHubTicket[]
  leaving: FanTipSlot | null
  whatToBring: FanTipSlot | null
  anchors: ReadonlySet<string>
  /** Official source for the airport-transfer answer when the hub has one. */
  transferSourceUrl: string | null
  /** The event the transfer notes are about, when the hub says so. */
  scopeLabel?: string | null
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
      sectionId: faqSectionId(
        group("public-transport").length ? "public-transport" : "shuttles",
        input.anchors
      )
    })
  } else if (railAirport) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.carFree,
      answer: [
        input.scopeLabel ? sentence(input.scopeLabel) : null,
        airportTransferAnswer(railAirport, input.transferSourceUrl)
      ]
        .filter(Boolean)
        .join(" "),
      sectionId: faqSectionId("transfers", input.anchors)
    })
  }

  const exitReport = input.leaving?.bullets.find(
    bullet => DURATION.test(bullet) && /after|queue|shuttle|bus/i.test(bullet)
  )
  if (exitReport) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.leaving,
      answer: `Formula 1 fan reports, not an official estimate. ${exitReport}`,
      sectionId: faqSectionId("leaving", input.anchors)
    })
  }

  // The soonest weekend with a dated status in each series, in series order.
  const tickets = input.series.flatMap(
    series =>
      input.tickets.find(ticket => ticket.seriesName === series.name) ?? []
  )
  if (tickets.length > 0) {
    const statuses = tickets.map(
      ticket =>
        `Ticket status for the ${ticket.raceTitle} (${ticket.seriesName}), ${ticket.checkedOnLabel}: ${sentence(ticket.statusLabel)} The seller is the ${ticket.sellerName}.`
    )
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.tickets,
      answer: `${statuses.join(" ")} ${brand.name} does not sell tickets.`,
      sectionId: faqSectionId("tickets", input.anchors)
    })
  }

  const bag = input.whatToBring?.bullets.find(bullet =>
    /\bbags?\b|backpacks?/i.test(bullet)
  )
  const water = input.whatToBring?.bullets.find(bullet => /water/i.test(bullet))
  if (input.whatToBring && bag && water) {
    const source = input.whatToBring.source
    const edition = source
      ? [source.label, source.detail].filter(Boolean).join(". ")
      : null
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.bag,
      answer: [
        "For the Formula 1 weekend.",
        edition ? `Source: ${sentence(edition)}` : null,
        ...new Set([bag, water])
      ]
        .filter(Boolean)
        .join(" "),
      sectionId: faqSectionId("what-to-bring", input.anchors)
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
      sectionId: faqSectionId("parking", input.anchors)
    })
  }

  const taxi = group("taxis-rideshare").find(item =>
    /after|queue|surge|wait|scarce|limited|availab/i.test(transportText(item))
  )
  if (taxi) {
    faqs.push({
      question: CIRCUIT_HUB_FAQ_QUESTIONS.taxi,
      answer: describe(taxi),
      sectionId: faqSectionId("taxis-rideshare", input.anchors)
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
  officialSources?: readonly string[]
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
  for (const href of input.officialSources ?? []) {
    add(circuitSourceName(href), href)
  }
  return sources
}

/** Inputs needed to tell whether a hub has a Getting there section. */
export type CircuitHubTravelInput = {
  circuit: Pick<SelectCircuit, "id" | "name">
  locations: readonly SelectCircuitLocation[]
  transport: readonly TransportInfoRow[]
  series?: readonly { slug: string }[]
}

/**
 * True when the hub would render Getting there: at least one airport
 * (from stored locations or the curated airport list) or one usable
 * long-distance transport note. The same rule drives the on-page section.
 */
function storedGettingThere(input: CircuitHubTravelInput): boolean {
  const formulaOne = (input.series ?? []).some(
    entry => entry.slug === FORMULA_ONE_SLUG
  )
  if (buildAirports(input.circuit, input.locations).length > 0) return true
  for (const row of normalizeTransportList([...input.transport])) {
    if (isLongDistance(row) && toTransportItem(row, formulaOne)) return true
  }
  return false
}

function storedGettingAround(input: CircuitHubTravelInput): boolean {
  const formulaOne = (input.series ?? []).some(
    entry => entry.slug === FORMULA_ONE_SLUG
  )
  for (const row of normalizeTransportList([...input.transport])) {
    if (isLongDistance(row)) continue
    if (toTransportItem(row, formulaOne)) return true
  }
  return false
}

/**
 * True when the hub would render Getting there: published travel content,
 * at least one airport (stored or curated), or a usable long-distance note.
 * The same rule drives the on-page section, indexes and the sitemap.
 */
export function circuitHubHasGettingThere(
  input: CircuitHubTravelInput
): boolean {
  const slug = slugify(input.circuit.name)
  if (getCircuitTravelSection(slug, "getting-there")) return true
  return storedGettingThere(input)
}

/**
 * True when the hub page renders a given travel section. Used by travel-hub
 * rows so they only link to an anchor that actually exists.
 */
export function circuitHubHasTravelSection(
  input: CircuitHubTravelInput,
  section: CircuitHubTravelSectionId
): boolean {
  const slug = slugify(input.circuit.name)
  if (section === "getting-there") return circuitHubHasGettingThere(input)
  if (section === "getting-around") {
    return (
      getCircuitTravelSection(slug, "getting-around-on-race-weekend") != null ||
      storedGettingAround(input)
    )
  }
  return getCircuitTravelSection(slug, "where-to-stay") != null
}

/** A hub with no Getting there section. Not a hard-coded slug list. */
export function isCircuitHubStub(input: CircuitHubTravelInput): boolean {
  return !circuitHubHasGettingThere(input)
}

/**
 * Everything a circuit hub shows, from supplied rows and repository content.
 * A field with no data is left out, and so is the section that would hold it.
 */

function storedAirportsFromHub(
  airports: readonly CircuitHubAirport[]
): StoredAirportInput[] {
  return airports.map(airport => {
    const code = /\(([A-Z]{3})\)\s*$/.exec(airport.name)?.[1] ?? null
    return {
      name: airport.name.replace(/\s*\([A-Z]{3}\)\s*$/, ""),
      code,
      distance: airport.distance
    }
  })
}

function airportsFromTravelContent(
  travel: CircuitTravelContent
): CircuitHubAirport[] {
  return travel.keyFacts.nearestAirports.map((airport, index) => ({
    key: airport.code ?? `travel-airport-${index + 1}`,
    name: airport.code ? `${airport.name} (${airport.code})` : airport.name,
    distance: airport.distance,
    transferTime: null,
    transferMode: airport.note ?? null,
    sourceUrl: null
  }))
}

export function buildCircuitHub(input: CircuitHubInput): CircuitHub {
  const { circuit, now } = input
  const name = circuit.name
  const slug = slugify(name)
  const path = circuitHubPath(name)
  const timeZoneId = circuit.timezoneId

  const scheduled = input.races
    .map(race => withCheckedWeekend(race))
    .filter(race => race.status !== "cancelled")
    .sort((a, b) => startTime(a) - startTime(b))
  const open = scheduled.filter(race => !raceHasFinished(race, now))
  const series = circuit.series
  const formulaOne = series.some(entry => entry.slug === FORMULA_ONE_SLUG)
  const extraRaces = extraEventRaces(slug, now)
  const extraOpen = extraRaces.filter(item => item.race.state !== "finished")
  const upcomingRaces = inDateOrder([
    ...datedRaces(open, timeZoneId, now),
    ...extraOpen
  ])
  const finishedRaces = inDateOrder(
    [
      ...datedRaces(
        scheduled.filter(
          race =>
            raceHasFinished(race, now) &&
            race.season >= now.getUTCFullYear() - 1
        ),
        timeZoneId,
        now
      ),
      ...extraRaces.filter(
        item =>
          item.race.state === "finished" &&
          new Date(item.start).getUTCFullYear() >= now.getUTCFullYear() - 1
      )
    ],
    true
  )

  const nextFormulaOne = open.find(isFormulaOne)
  const nextBySeries = series.flatMap(entry => {
    const race = open.find(
      candidate =>
        candidate.series?.slug === entry.slug && racePagePath(candidate)
    )
    return race ? [{ series: entry, race }] : []
  })
  const nextRaces = inDateOrder([
    ...datedRaces(
      nextBySeries.map(entry => entry.race),
      timeZoneId,
      now
    ),
    ...firstPerSeries(extraOpen)
  ])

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

  const stands = withGrandstandOverrides(slug, input.grandstands)
    .sort(compareGrandstandsByView)
    .map<CircuitHubStand>(stand => ({
      id: stand.id,
      name: stand.name,
      href: `${path}/grandstands#${grandstandAnchorId(stand.slug)}`,
      view: formatViewRating(stand.viewRating) || null,
      cover: formatCoverSun(roofStatus(stand), stand.sunExposure),
      priceBand: formatPriceTier(stand.priceTier) || null,
      bestFor: formatBestFor(stand.bestFor) || null,
      photo: hubPhoto(
        slug,
        `photo-stand-${stand.slug}`,
        standPhotoAlt(stand.slug, stand.name, name),
        800
      ),
      diagram: grandstandDiagram(slug, stand.slug),
      note: stand.note ?? null,
      seatView: seatViewForStand(slug, stand.slug)
    }))
  const otherSeries = series
    .filter(entry => entry.slug !== FORMULA_ONE_SLUG)
    .map(entry => entry.name)
  const seating =
    formulaOne && stands.length > 0
      ? {
          note: [
            "These grandstand notes describe Formula 1 seating.",
            otherSeries.length > 0
              ? `They are not a seating guide for other series racing here (${otherSeries.join(", ")}).`
              : null
          ]
            .filter(Boolean)
            .join(" "),
          summary: `${stands.length} Formula 1 ${grandstandComparedPhrase(stands.length)} on view, cover, sun and price band.`,
          guideHref: `${path}/grandstands`,
          stands,
          showPriceLegend: stands.some(stand => stand.priceBand !== null)
        }
      : null

  let airports = buildAirports(circuit, input.locations)

  const normalized = normalizeTransportList([...input.transport])
  let longDistance: CircuitHubTransportItem[] = []
  const grouped = new Map<CircuitHubSubsectionId, CircuitHubTransportItem[]>()
  let otherTransport: CircuitHubTransportItem[] = []
  for (const row of normalized) {
    const item = toTransportItem(row, formulaOne)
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
  let transportGroups = AROUND_ORDER.flatMap(id => {
    const items = grouped.get(id)
    return items ? [{ id, items }] : []
  })

  const publishedTravel = getCircuitTravelContent(slug)
  const travel = publishedTravel
    ? applyStoredAirports(publishedTravel, storedAirportsFromHub(airports))
    : null
  const storedAliases: CircuitHubSubsectionId[] = []
  if (airports.length > 0) storedAliases.push("airports")
  if (airports.some(airport => airport.transferTime || airport.transferMode)) {
    storedAliases.push("transfers")
  }
  if (longDistance.length > 0) storedAliases.push("long-distance")
  for (const group of transportGroups) storedAliases.push(group.id)
  // Editorial copy replaces stored/curated airport and transport notes so
  // dropped text and old distances cannot appear beside the published figures.
  if (travel) {
    airports = airportsFromTravelContent(travel)
    longDistance = []
    transportGroups = []
    otherTransport = []
  }

  const box = formulaOne
    ? fanTipsForRace({
        circuitName: name,
        seriesSlug: FORMULA_ONE_SLUG,
        slug: nextFormulaOne?.slug
      })
    : null
  const slots = visibleFanTipSlots(box?.slots ?? [])
    .map(withoutCitations)
    .filter(slot => slot.bullets.length > 0)
  const slot = (id: FanTipSlotId) =>
    slots.find(entry => entry.id === id) ?? null
  const leaving = slot("getting-out")
  const whatToBring = slot("what-you-can-bring")
  const remaining = slots.filter(entry => !SLOTS_SHOWN_ELSEWHERE.has(entry.id))
  const fanTips = box && remaining.length ? { box, slots: remaining } : null
  const anchorAliases: CircuitHubSubsectionId[] = travel
    ? [
        ...new Set([
          ...storedAliases,
          ...(airports.length > 0 ? (["airports"] as const) : []),
          ...(leaving ? (["leaving"] as const) : [])
        ])
      ]
    : []

  const keyFacts: CircuitHubFact[] = []
  for (const { series: entry, race } of nextBySeries) {
    const href = racePagePath(race)!
    keyFacts.push({
      term: `Next ${entry.name} race`,
      text: raceDatesLabel({ ...race, circuit: { timezone_id: timeZoneId } }),
      link: { label: raceTitle(race), href, external: false }
    })
    const ticket = tickets.find(item => item.raceHref === href)
    if (!ticket) continue
    keyFacts.push({
      term: `${entry.name} tickets`,
      text: `${ticket.statusLabel} (${ticket.checkedOnLabel}) for the ${ticket.raceTitle}`,
      link: null
    })
    keyFacts.push({
      term: `${entry.name} official seller`,
      text: null,
      link: {
        label: ticket.sellerName,
        href: ticket.sellerUrl,
        external: true
      }
    })
  }
  const extras = circuitHubExtras(slug)
  for (const fact of extras?.facts ?? []) {
    keyFacts.push({ term: fact.term, text: fact.text, link: null })
  }
  const nearest = nearestListedAirport(airports)
  if (nearest) {
    const { airport, known } = nearest
    keyFacts.push({
      term: known ? "Nearest airport" : "Airport",
      text: airport.distance
        ? `${airport.name}, ${airportDistancePhrase(airport.distance)}`
        : airport.name,
      link: null
    })
  }
  const publicItem = transportGroups.find(
    entry => entry.id === "public-transport" || entry.id === "shuttles"
  )?.items[0]
  // Airport transfer notes already appear on the nearest-airports card
  // and in Getting there. Only add a key fact when it carries a distinct
  // public-transport or shuttle line.
  const gettingThere = publicItem
    ? `${publicItem.label}: ${transportText(publicItem)}`
    : null
  if (gettingThere) {
    keyFacts.push({ term: "Getting there", text: gettingThere, link: null })
  }

  const trackFacts = circuitHubTrackFacts({
    circuitName: name,
    races: nextBySeries.map(({ series: entry, race }) => ({
      seriesSlug: entry.slug,
      seriesName: entry.name,
      raceName: race.name,
      season: race.season
    }))
  })

  const websiteUrl = httpsOnly(circuit.websiteUrl)
  const faqs = buildFaqs({
    series,
    airports,
    groups: transportGroups,
    tickets,
    leaving,
    whatToBring,
    transferSourceUrl: travel?.sources[0] ?? null,
    scopeLabel: travel?.scope?.label ?? null,
    anchors: renderedAnchorIds({
      travel,
      airports,
      longDistance,
      transportGroups,
      otherTransport,
      leaving,
      whatToBring,
      hasKeyFacts: keyFacts.length > 0,
      hasRaces: upcomingRaces.length + finishedRaces.length > 0,
      hasTickets: tickets.length > 0,
      hasSeating: seating !== null || extras !== null,
      hasFanTips: fanTips !== null,
      anchorAliases
    })
  })
  const sources = buildSources({
    tickets,
    airports,
    fanTips: box && slots.length ? box : null,
    websiteUrl,
    name,
    officialSources: [...(travel?.sources ?? []), ...(extras?.sources ?? [])]
  })

  const image = heroImage(
    circuit,
    slug,
    [
      ...open.filter(isHubRace),
      ...scheduled
        .filter(isHubRace)
        .filter(race => raceHasFinished(race, now))
        .reverse()
    ],
    formulaOne
  )
  const overviewPhoto = hubPhoto(
    slug,
    "photo-overview",
    `${name} overview`,
    800
  )
  const overviewPhotoMobile = hubPhoto(
    slug,
    "photo-overview-mobile",
    `${name} overview`,
    960
  )
  const hasGettingThere =
    airports.length + longDistance.length > 0 || travel != null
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
    seating: seating !== null || extras !== null,
    "getting-there": hasGettingThere,
    "getting-around":
      travel != null ||
      transportGroups.length + otherTransport.length > 0 ||
      leaving !== null,
    "where-to-stay": travel != null,
    "fan-tips": fanTips !== null,
    "know-before-you-go": whatToBring !== null,
    faq: faqs.length > 0,
    sources: sources.length + photoCredits.length > 0
  }
  const sections = (Object.keys(present) as CircuitHubSectionId[])
    .filter(id => present[id])
    .map(id => ({ id, label: CIRCUIT_HUB_SECTION_LABELS[id] }))

  const hubRaces = scheduled.filter(isHubRace)
  const guideRace = nextFormulaOne ?? hubRaces.filter(isFormulaOne).at(-1)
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
    series: series.map(entry => entry.name),
    hero: {
      image,
      nextRaces,
      otherSeries: [
        ...new Set(extraRaces.flatMap(item => item.race.seriesName ?? []))
      ],
      calendars:
        nextRaces.length === 0
          ? seriesCalendarLinks(series).map(link => ({
              ...link,
              external: true
            }))
          : [],
      guideHref: guide ? `/guides/${guide}` : null,
      websiteUrl
    },
    keyFacts,
    trackFacts,
    overviewPhoto,
    overviewPhotoMobile,
    gettingTherePhoto,
    upcomingRaces,
    finishedRaces,
    tickets,
    seating,
    airports,
    longDistance,
    transportGroups,
    otherTransport,
    transportNote: series.length > 1 ? CIRCUIT_HUB_TRANSPORT_NOTE : null,
    leaving,
    whatToBring,
    fanTips,
    faqs,
    sources,
    photoCredits,
    sections,
    travel,
    anchorAliases,
    geo:
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      (latitude !== 0 || longitude !== 0)
        ? { latitude, longitude }
        : null
  }
}

/** What a circuit card on the index shows: its photograph and next race. */
export interface CircuitHubCardSummary {
  image: CircuitHubHeroImage | null
  nextRace: CircuitHubRace | null
  /** Start of the next race weekend as an ISO stamp, for date order. */
  nextRaceStart: string | null
  /** Series that race here without a race page on the site, such as NASCAR. */
  otherSeries: string[]
  /** The official calendars to point to while no race here has dates. */
  calendars: CircuitHubLink[]
}

/**
 * The hero photograph and next race for one circuit, worked out exactly as
 * its own page does, so a card never shows a photograph the page does not.
 */
export function circuitHubCardSummary(
  circuit: HubCircuit,
  races: readonly HubRaceInput[],
  now: Date
): CircuitHubCardSummary {
  const slug = slugify(circuit.name)
  const scheduled = races
    .map(race => withCheckedWeekend(race))
    .filter(race => race.status !== "cancelled")
    .sort((a, b) => startTime(a) - startTime(b))
  const open = scheduled.filter(race => !raceHasFinished(race, now))
  const formulaOne = circuit.series.some(
    entry => entry.slug === FORMULA_ONE_SLUG
  )
  const next = open.find(race => racePagePath(race))
  const nextHub = next ? toHubRace(next, circuit.timezoneId, now) : null
  const extraRaces = extraEventRaces(slug, now)
  const extraNext = firstPerSeries(
    extraRaces.filter(item => item.race.state !== "finished")
  ).sort((a, b) => a.start - b.start)[0]
  const useExtra =
    extraNext !== undefined && (!next || extraNext.start < startTime(next))
  const nextRace = useExtra ? extraNext.race : nextHub
  return {
    image: heroImage(
      circuit,
      slug,
      [
        ...open.filter(isHubRace),
        ...scheduled
          .filter(isHubRace)
          .filter(race => raceHasFinished(race, now))
          .reverse()
      ],
      formulaOne
    ),
    nextRace,
    nextRaceStart: useExtra
      ? new Date(extraNext.start).toISOString()
      : next
        ? (next.weekend_start ?? next.date)
        : null,
    otherSeries: [
      ...new Set(extraRaces.flatMap(item => item.race.seriesName ?? []))
    ],
    calendars: nextRace
      ? []
      : seriesCalendarLinks(circuit.series).map(link => ({
          ...link,
          external: true
        }))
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
    label: string,
    items: Array<{ name: string; href: string }>
  ) => {
    if (items.length === 0) return
    output.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${url}#${id}`,
      name: label,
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
    CIRCUIT_HUB_SECTION_LABELS.races,
    hub.upcomingRaces.map(race => ({ name: race.title, href: race.href }))
  )
  list(
    "seating",
    CIRCUIT_HUB_SUBSECTION_LABELS.grandstands,
    hub.seating?.stands ?? []
  )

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

/** Title and description naming only what the page holds. */
export function circuitHubSeo(hub: CircuitHub): {
  title: string
  description: string
} {
  const has = (id: CircuitHubSectionId) =>
    hub.sections.some(section => section.id === id)
  // Seating and tips cover Formula 1 only, so a shared venue says so.
  const shared = hub.series.length > 1
  const topics = [
    has("races") ? "race dates" : null,
    has("tickets") ? "ticket status" : null,
    has("seating") ? (shared ? "Formula 1 seating" : "where to sit") : null,
    has("getting-there") ? "getting there" : null,
    has("getting-around") ? "getting around" : null,
    has("fan-tips") ? (shared ? "Formula 1 fan tips" : "fan tips") : null
  ].filter((topic): topic is string => topic !== null)

  const headline = topics.slice(0, 3)
  const next = hub.upcomingRaces[0]
  const where = hub.place ? ` in ${hub.place}` : ""
  const intro = topics.length
    ? `${listPhrase(topics)} for ${hub.name}${where}.`
    : `${hub.name}${where}.`
  const racing = hub.series.length ? ` Series: ${listPhrase(hub.series)}.` : ""
  const dates = next ? ` Next: ${next.title}, ${next.dates}.` : ""

  return {
    title: `${hub.name}${headline.length ? `: ${listPhrase(headline)}` : ""} | ${brand.name}`,
    description: `${intro.charAt(0).toUpperCase()}${intro.slice(1)}${racing}${dates}`
  }
}
