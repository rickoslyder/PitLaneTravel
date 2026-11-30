/**
 * Series-aware circuit facts for the race Information tab.
 * A missing value is left out. DRS is a Formula 1 field only.
 */

export interface CircuitFact {
  label: string
  value: string
  /** "km" adds the site miles bracket. "turns" is the suffix under the figure. */
  unit?: "km" | "turns"
  km?: number
}

export interface CircuitFactDetails {
  length?: number | string | null
  corners?: number | string | null
  drs_zones?: number | string | null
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

const EMPTY_TEXT = /^(?:n\/?a|none|unknown|not available|tbc|tbd|—|-|\?)$/i

const TRACK_TYPES: Record<string, string> = {
  oval: "Oval",
  road: "Road",
  street: "Street"
}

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

/** 6 Hours, 8 Hours or 24 Hours written on the race name. */
export function wecRaceFormat(
  raceName: string | null | undefined
): string | null {
  const match = /\b(6|8|24)[\s-]*hours?\b/i.exec(raceName ?? "")
  if (!match) return null
  return `${match[1]} hours`
}

function trackTypeLabel(
  details: CircuitFactDetails | null | undefined
): string | null {
  const raw = text(details?.track_type) ?? text(details?.trackType)
  if (!raw) return null
  return TRACK_TYPES[raw.toLowerCase()] ?? null
}

function attackMode(
  details: CircuitFactDetails | null | undefined
): number | null {
  return positive(details?.attack_mode ?? details?.attackMode)
}

function motogpLapRecord(
  details: CircuitFactDetails | null | undefined
): string | null {
  const time =
    text(details?.motogp_lap_record_time) ?? text(details?.motogpLapRecordTime)
  const driver =
    text(details?.motogp_lap_record_driver) ??
    text(details?.motogpLapRecordDriver)
  const year = positive(
    details?.motogp_lap_record_year ?? details?.motogpLapRecordYear
  )
  if (!time || !driver || !year) return null
  return `${time}, ${driver} (${Math.round(year)})`
}

function lengthFact(km: number, label: string): CircuitFact {
  return { label, value: lengthText(km), unit: "km", km }
}

function turnsFact(count: number, label: string): CircuitFact {
  return { label, value: countText(count), unit: "turns" }
}

export function circuitFacts(input: {
  seriesSlug?: string | null
  raceName?: string | null
  details?: CircuitFactDetails | null
}): CircuitFact[] {
  const series = seriesSlug(input.seriesSlug)
  const details = input.details
  const length = positive(details?.length)
  const corners = positive(details?.corners)
  const facts: CircuitFact[] = []

  if (series === "wec") {
    if (length) facts.push(lengthFact(length, "Lap length"))
    const format = wecRaceFormat(input.raceName)
    if (format) facts.push({ label: "Race format", value: format })
    return facts
  }

  if (series === "f1") {
    if (length) facts.push(lengthFact(length, "Length"))
    if (corners) facts.push(turnsFact(corners, "Corners"))
    const drs = positive(details?.drs_zones)
    if (drs) facts.push({ label: "DRS Zones", value: countText(drs) })
    return facts
  }

  if (series === "formula-e") {
    if (length) facts.push(lengthFact(length, "Length"))
    if (corners) facts.push(turnsFact(corners, "Turns"))
    const zones = attackMode(details)
    if (zones) facts.push({ label: "Attack mode", value: countText(zones) })
    return facts
  }

  if (series === "motogp") {
    if (length) facts.push(lengthFact(length, "Length"))
    if (corners) facts.push(turnsFact(corners, "Turns"))
    const record = motogpLapRecord(details)
    if (record) facts.push({ label: "MotoGP lap record", value: record })
    return facts
  }

  if (series === "indycar") {
    if (length) facts.push(lengthFact(length, "Length"))
    if (corners) facts.push(turnsFact(corners, "Turns"))
    const type = trackTypeLabel(details)
    if (type) facts.push({ label: "Track type", value: type })
    return facts
  }

  if (length) facts.push(lengthFact(length, "Length"))
  if (corners) facts.push(turnsFact(corners, "Turns"))
  return facts
}

export function circuitFactsForRace(race: {
  name?: string | null
  series?: { slug?: string | null } | null
  circuit?: { details?: CircuitFactDetails | null } | null
}): CircuitFact[] {
  return circuitFacts({
    seriesSlug: race.series?.slug,
    raceName: race.name,
    details: race.circuit?.details
  })
}
