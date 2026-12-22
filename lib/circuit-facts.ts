/**
 * Series-aware circuit facts for the race Information tab.
 * A missing value is left out. DRS is a Formula 1 field only.
 */

import {
  CIRCUIT_TYPE_LABELS,
  circuitTypeForName,
  type CircuitType
} from "@/data/indycar-circuit-types"
import {
  FORMULA_E_TRACK_FACTS,
  FORMULA_E_TRACK_FACTS_FROM_SEASON,
  F1_TRACK_FACTS,
  INDYCAR_TRACK_FACTS,
  MOTOGP_TRACK_FACTS,
  MOTOGP_TRACK_FACTS_FROM_SEASON,
  WEC_LAP_LENGTH_KM
} from "@/data/series-track-facts"
import { slugify } from "@/lib/series"

export interface CircuitFact {
  label: string
  value: string
  /** "km" adds the site miles bracket. "turns" is the suffix under the figure. */
  unit?: "km" | "turns"
  km?: number
  /** An official figure in miles, shown after the converted bracket. */
  officialMiles?: string
  /** No public official source gives this figure, so the box says so. */
  missing?: boolean
  /** A line under the box that applies to its figures. */
  note?: string
}

export interface CircuitFactDetails {
  length?: number | string | null
  corners?: number | string | null
  drs_zones?: number | string | null
  lap_record_time?: string | null
  attack_mode?: number | string | null
  attackMode?: number | string | null
  track_type?: string | null
  trackType?: string | null
  motogp_lap_record_time?: string | null
  motogp_lap_record_driver?: string | null
  motogp_lap_record_year?: number | string | null
  motogpLapRecordTime?: string | null
  motogpLapRecordDriver?: string | null
  motogpLapRecordYear?: number | string | null
}

/** What a box shows for a figure no official source publishes. */
export const NOT_LISTED_YET = "Not listed yet"

/** Shown under Formula E figures taken from the previous season. */
export const FORMULA_E_LAYOUT_NOTE =
  "Figures are from the 2025–26 season. The 2027 layout may change."

const EMPTY_TEXT = /^(?:n\/?a|none|unknown|not available|tbc|tbd|—|-|\?)$/i

/** The season the IndyCar venue guides cover. */
const INDYCAR_VENUE_FACTS_FROM_SEASON = 2027

function seriesSlug(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? ""
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed || EMPTY_TEXT.test(trimmed)) return null
  return trimmed
}

function positive(value: unknown): number | null {
  if (typeof value === "string" && EMPTY_TEXT.test(value.trim())) return null
  const number = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(number) || number <= 0) return null
  return number
}

function lengthText(km: number): string {
  return km.toFixed(3).replace(/\.?0+$/, "")
}

function countText(value: number): string {
  return String(Math.round(value))
}

/**
 * 6, 8 or 24 hours, or a set distance such as "1812 km", as written on the
 * race name. The distance names the race format, so it is not converted.
 */
export function wecRaceFormat(
  raceName: string | null | undefined
): string | null {
  const name = raceName ?? ""
  const hours = /\b(6|8|24)[\s-]*hours?\b/i.exec(name)
  if (hours) return `${hours[1]} hours`
  const distance = /\b(\d{3,4})\s?km\b/i.exec(name)
  return distance ? `${distance[1]} km` : null
}

function trackTypeLabel(
  details: CircuitFactDetails | null | undefined,
  circuitName: string | null | undefined
): string | null {
  const raw = (
    text(details?.track_type) ?? text(details?.trackType)
  )?.toLowerCase()
  const type =
    raw && raw in CIRCUIT_TYPE_LABELS
      ? (raw as CircuitType)
      : circuitTypeForName(circuitName)
  return type ? CIRCUIT_TYPE_LABELS[type] : null
}

function attackMode(
  details: CircuitFactDetails | null | undefined
): number | null {
  return positive(details?.attack_mode ?? details?.attackMode)
}

function motogpLapRecord(
  details: CircuitFactDetails | null | undefined,
  official?: { time: string; rider: string; year: number }
): string | null {
  const time =
    text(details?.motogp_lap_record_time) ?? text(details?.motogpLapRecordTime)
  const driver =
    text(details?.motogp_lap_record_driver) ??
    text(details?.motogpLapRecordDriver)
  const year = positive(
    details?.motogp_lap_record_year ?? details?.motogpLapRecordYear
  )
  if (time && driver && year) return `${time}, ${driver} (${Math.round(year)})`
  return official
    ? `${official.time}, ${official.rider} (${official.year})`
    : null
}

function lengthFact(km: number, label: string): CircuitFact {
  return { label, value: lengthText(km), unit: "km", km }
}

function turnsFact(count: number, label: string): CircuitFact {
  return { label, value: countText(count), unit: "turns" }
}

function missingFact(label: string): CircuitFact {
  return { label, value: NOT_LISTED_YET, missing: true }
}

/**
 * Formula E: length, turns and Attack Mode are always listed, and read "Not
 * listed yet" where no official page gives the figure.
 */
function formulaEFacts(input: {
  circuit: string
  season?: number | null
  details?: CircuitFactDetails | null
  hasPublishedLength?: boolean
}): CircuitFact[] {
  const known =
    (input.season ?? 0) >= FORMULA_E_TRACK_FACTS_FROM_SEASON
      ? FORMULA_E_TRACK_FACTS[input.circuit]
      : undefined
  const stored = {
    length: positive(input.details?.length),
    corners: positive(input.details?.corners)
  }
  const lap =
    stored.length ?? (input.hasPublishedLength ? null : (known?.km ?? null))
  const turns = stored.corners ?? known?.turns ?? null
  const storedAttack = attackMode(input.details)
  const attack = storedAttack ? countText(storedAttack) : known?.attackMode

  const facts: CircuitFact[] = []
  if (lap) facts.push(lengthFact(lap, "Length"))
  else if (!input.hasPublishedLength) facts.push(missingFact("Length"))
  facts.push(turns ? turnsFact(turns, "Turns") : missingFact("Turns"))
  facts.push(
    attack
      ? { label: "Attack Mode", value: attack }
      : missingFact("Attack Mode")
  )
  const fromTable =
    known &&
    ((!stored.length && lap) ||
      (!stored.corners && turns) ||
      (!storedAttack && attack))
  if (fromTable && (input.season ?? 0) >= 2027) {
    facts[0] = { ...facts[0], note: FORMULA_E_LAYOUT_NOTE }
  }
  return facts
}

export function circuitFacts(input: {
  seriesSlug?: string | null
  raceName?: string | null
  circuitName?: string | null
  season?: number | null
  details?: CircuitFactDetails | null
  /** The page already shows a published lap length, so add none here. */
  hasPublishedLength?: boolean
}): CircuitFact[] {
  const series = seriesSlug(input.seriesSlug)
  const details = input.details
  const length = positive(details?.length)
  const corners = positive(details?.corners)
  const circuit = input.circuitName ? slugify(input.circuitName) : ""
  const facts: CircuitFact[] = []

  if (series === "wec") {
    const lap =
      length ??
      (input.hasPublishedLength ? null : (WEC_LAP_LENGTH_KM[circuit] ?? null))
    if (lap) facts.push(lengthFact(lap, "Lap length"))
    if (corners) facts.push(turnsFact(corners, "Turns"))
    const format = wecRaceFormat(input.raceName)
    if (format) facts.push({ label: "Race format", value: format })
    return facts
  }

  if (series === "indycar") {
    const venue =
      (input.season ?? 0) >= INDYCAR_VENUE_FACTS_FROM_SEASON
        ? INDYCAR_TRACK_FACTS[circuit]
        : undefined
    const officialMiles = INDYCAR_TRACK_FACTS[circuit]?.officialMiles
    const official = officialMiles ? { officialMiles } : {}
    if (venue && !input.hasPublishedLength) {
      facts.push({
        label: "Length",
        value: venue.km,
        unit: "km",
        km: Number(venue.km),
        ...official
      })
    } else if (length) {
      facts.push({ ...lengthFact(length, "Length"), ...official })
    }
    const turns = venue?.turns ?? corners
    if (turns) facts.push(turnsFact(turns, "Turns"))
    const type = trackTypeLabel(details, input.circuitName)
    if (type) facts.push({ label: "Track type", value: type })
    return facts
  }

  if (series === "formula-e") {
    return formulaEFacts({
      circuit,
      season: input.season,
      details,
      hasPublishedLength: input.hasPublishedLength
    })
  }

  const motogp =
    series === "motogp" && (input.season ?? 0) >= MOTOGP_TRACK_FACTS_FROM_SEASON
      ? MOTOGP_TRACK_FACTS[circuit]
      : undefined
  const f1 = series === "f1" ? F1_TRACK_FACTS[circuit] : undefined
  const lap =
    length ??
    (input.hasPublishedLength ? null : (motogp?.km ?? f1?.km ?? null))
  const turns = corners ?? motogp?.turns ?? f1?.turns
  if (lap) facts.push(lengthFact(lap, "Length"))
  if (turns) facts.push(turnsFact(turns, series === "f1" ? "Corners" : "Turns"))
  else if (f1) facts.push(missingFact("Corners"))

  if (series === "f1") {
    const drs = positive(details?.drs_zones)
    if (drs && (input.season ?? 0) < 2026) {
      facts.push({ label: "DRS Zones", value: countText(drs) })
    }
    if (f1?.lapRecord && !text(details?.lap_record_time)) {
      const { time, driver, year } = f1.lapRecord
      facts.push({
        label: "F1 lap record",
        value: `${time}, ${driver} (${year})`
      })
    }
  } else if (series === "motogp") {
    const record = motogpLapRecord(details, motogp?.lapRecord)
    if (record) facts.push({ label: "MotoGP lap record", value: record })
  }

  return facts
}

export function circuitFactsForRace(
  race: {
    name?: string | null
    season?: number | null
    series?: { slug?: string | null } | null
    circuit?: {
      name?: string | null
      details?: CircuitFactDetails | null
    } | null
  },
  options: { hasPublishedLength?: boolean } = {}
): CircuitFact[] {
  return circuitFacts({
    seriesSlug: race.series?.slug,
    raceName: race.name,
    circuitName: race.circuit?.name,
    season: race.season,
    details: race.circuit?.details,
    hasPublishedLength: options.hasPublishedLength
  })
}
