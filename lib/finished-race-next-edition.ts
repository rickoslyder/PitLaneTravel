import { isFormulaELondonVenueMove } from "@/config/formula-e-london"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { raceHasFinished } from "@/lib/finished-race"
import type { SeriesDisplayInput } from "@/lib/series"

export type NextEditionRace = {
  id: string
  slug?: string | null
  name: string
  date: Date | string
  status?: string | null
  weekend_start?: Date | string | null
  weekendStart?: Date | string | null
  weekend_end?: Date | string | null
  weekendEnd?: Date | string | null
  round?: number | null
  planned_round?: number | null
  plannedRound?: number | null
  circuit_id?: string | null
  circuitId?: string | null
  series_id?: string | null
  seriesId?: string | null
  series?: {
    id?: string | null
    slug?: string | null
    name?: string | null
    short_name?: string | null
    shortName?: string | null
  } | null
  circuit?: { id?: string | null; name?: string | null } | null
}

export type FinishedRaceNextEdition = {
  href: string
  name: string
  sameSeries: boolean
}

export type FinishedRaceCircuitHub = {
  href: string
  name: string
}

export type FinishedRaceSeriesCalendar = {
  href: string
  name: string
}

export type FinishedRaceSameWeekend = {
  href: string
  name: string
}

/** Links shown on a finished race: same-weekend race, next edition, hub, and series calendar. */
export type FinishedRaceFollowOn = {
  sameWeekend: FinishedRaceSameWeekend | null
  nextEdition: FinishedRaceNextEdition | null
  circuitHub: FinishedRaceCircuitHub | null
  seriesCalendar: FinishedRaceSeriesCalendar
  /** The series' next race that has not finished, wherever it is run. */
  nextInSeries?: FinishedRaceSameWeekend | null
}

function instant(value: Date | string | null | undefined): number | null {
  if (value == null) return null
  const date = value instanceof Date ? value : new Date(value)
  const time = date.getTime()
  return Number.isNaN(time) ? null : time
}

function raceTime(race: NextEditionRace): number {
  return instant(race.date) ?? Number.NEGATIVE_INFINITY
}

function raceRound(race: NextEditionRace): number {
  return race.round ?? race.planned_round ?? race.plannedRound ?? 0
}

function weekendStartTime(race: NextEditionRace): number {
  return (
    instant(race.weekend_start ?? race.weekendStart) ?? Number.NEGATIVE_INFINITY
  )
}

/** Order later editions after earlier ones when dates are equal (double-headers). */
export function compareRaceEditionOrder(
  a: NextEditionRace,
  b: NextEditionRace
): number {
  return (
    raceTime(a) - raceTime(b) ||
    weekendStartTime(a) - weekendStartTime(b) ||
    raceRound(a) - raceRound(b) ||
    a.id.localeCompare(b.id)
  )
}

function circuitIdOf(race: NextEditionRace): string | null {
  return race.circuit_id ?? race.circuitId ?? race.circuit?.id ?? null
}

function circuitNameOf(race: NextEditionRace): string | null {
  const name = race.circuit?.name?.trim()
  return name ? name : null
}

export function raceIsAtSameCircuit(
  race: NextEditionRace,
  current: NextEditionRace
): boolean {
  const currentId = circuitIdOf(current)
  const raceId = circuitIdOf(race)
  if (currentId && raceId) return currentId === raceId
  const want = circuitNameOf(current)?.toLowerCase()
  const have = circuitNameOf(race)?.toLowerCase()
  return Boolean(want && have && want === have)
}

function seriesKey(race: NextEditionRace): string | null {
  const slug = race.series?.slug?.trim().toLowerCase()
  if (slug) return `slug:${slug}`
  const id = race.series?.id ?? race.series_id ?? race.seriesId
  return id ? `id:${id}` : null
}

export function sameSeries(
  race: NextEditionRace,
  current: NextEditionRace
): boolean {
  const a = seriesKey(race)
  const b = seriesKey(current)
  return Boolean(a && b && a === b)
}

export function racePagePath(race: {
  id: string
  slug?: string | null
}): string {
  return race.slug ? `/races/${race.slug}` : `/races/${race.id}`
}

export function seriesCalendarPath(
  series: SeriesDisplayInput | null | undefined
): string {
  return series?.slug ? `/series/${series.slug}` : "/races"
}

const DAY_MS = 24 * 60 * 60 * 1000

function weekendWindow(
  race: NextEditionRace
): { start: number; end: number } | null {
  const start =
    instant(race.weekend_start ?? race.weekendStart) ?? raceTime(race)
  const end = instant(race.weekend_end ?? race.weekendEnd) ?? raceTime(race)
  if (!Number.isFinite(start) || start === Number.NEGATIVE_INFINITY) return null
  return { start, end: Math.max(end, start) }
}

/** True when two races share an overlapping weekend window, or start within two days. */
export function racesAreSameWeekend(
  a: NextEditionRace,
  b: NextEditionRace
): boolean {
  const wa = weekendWindow(a)
  const wb = weekendWindow(b)
  if (wa && wb && wa.start <= wb.end && wb.start <= wa.end) return true
  const da = raceTime(a)
  const db = raceTime(b)
  return (
    Number.isFinite(da) &&
    da !== Number.NEGATIVE_INFINITY &&
    Number.isFinite(db) &&
    db !== Number.NEGATIVE_INFINITY &&
    Math.abs(da - db) <= 2 * DAY_MS
  )
}

/**
 * A later same-series race on the same weekend (typically Race 2 of a
 * double-header). Not treated as the next edition.
 */
export function selectSameWeekendRace<T extends NextEditionRace>(
  current: T,
  races: readonly T[]
): T | undefined {
  const siblings = races.filter(
    race =>
      race.id !== current.id &&
      race.status !== "cancelled" &&
      raceIsAtSameCircuit(race, current) &&
      sameSeries(race, current) &&
      compareRaceEditionOrder(race, current) > 0 &&
      racesAreSameWeekend(race, current)
  )
  return siblings.sort(compareRaceEditionOrder)[0]
}

function circuitName(race: NextEditionRace): string | null {
  return circuitNameOf(race)
}

/**
 * The next upcoming same-series running of this event after a venue move.
 * Today that is the Formula E London E-Prix moving from ExCeL to Brands Hatch,
 * which is already recorded in the series venue note.
 */
export function selectMovedVenueContinuation<T extends NextEditionRace>(
  current: T,
  races: readonly T[],
  asOf: Date
): T | undefined {
  const from = circuitName(current)
  if (!from) return undefined
  const later = races.filter(
    race =>
      race.id !== current.id &&
      race.status !== "cancelled" &&
      sameSeries(race, current) &&
      !raceIsAtSameCircuit(race, current) &&
      isFormulaELondonVenueMove(from, circuitName(race)) &&
      compareRaceEditionOrder(race, current) > 0 &&
      !raceHasFinished(race, asOf)
  )
  return later.sort(compareRaceEditionOrder)[0]
}

/**
 * The next edition at the same circuit, preferring the same series, then any
 * later race at that circuit. Same-weekend double-header races are excluded
 * so they can be labelled separately. Upcoming races win over later races
 * that have also finished. Resolved from the supplied race list only.
 */
export function selectNextEditionAtCircuit<T extends NextEditionRace>(
  current: T,
  races: readonly T[],
  asOf: Date
): T | undefined {
  const later = races.filter(
    race =>
      race.id !== current.id &&
      race.status !== "cancelled" &&
      raceIsAtSameCircuit(race, current) &&
      compareRaceEditionOrder(race, current) > 0 &&
      !racesAreSameWeekend(race, current)
  )
  if (later.length === 0) return undefined

  const sameSeriesRaces = later.filter(race => sameSeries(race, current))
  const pool = sameSeriesRaces.length > 0 ? sameSeriesRaces : later
  const upcoming = pool.filter(race => !raceHasFinished(race, asOf))
  const chosen = upcoming.length > 0 ? upcoming : pool
  return [...chosen].sort(compareRaceEditionOrder)[0]
}

/**
 * The next race of the same series that has not finished, for a finished race
 * with no later edition of its own. Same-weekend races are skipped.
 */
export function selectNextSeriesRace<T extends NextEditionRace>(
  current: T,
  races: readonly T[],
  asOf: Date
): T | undefined {
  const upcoming = races.filter(
    race =>
      race.id !== current.id &&
      race.status !== "cancelled" &&
      sameSeries(race, current) &&
      compareRaceEditionOrder(race, current) > 0 &&
      !racesAreSameWeekend(race, current) &&
      !raceHasFinished(race, asOf)
  )
  return [...upcoming].sort(compareRaceEditionOrder)[0]
}

export function resolveFinishedRaceFollowOn(
  current: NextEditionRace,
  races: readonly NextEditionRace[],
  options: { circuitHubPath?: string | null; asOf: Date }
): FinishedRaceFollowOn {
  const asOf = options.asOf
  const sameWeekend = selectSameWeekendRace(current, races)
  const atCircuit = selectNextEditionAtCircuit(current, races, asOf)
  const moved = selectMovedVenueContinuation(current, races, asOf)
  const atCircuitUpcoming = Boolean(
    atCircuit &&
      sameSeries(atCircuit, current) &&
      !raceHasFinished(atCircuit, asOf)
  )
  const next = atCircuitUpcoming ? atCircuit : (moved ?? atCircuit)
  const nextInSeries = selectNextSeriesRace(current, races, asOf)
  const circuitName = circuitNameOf(current)
  const hubHref = options.circuitHubPath?.trim() || null
  const series = current.series ?? null

  return {
    sameWeekend: sameWeekend
      ? { href: racePagePath(sameWeekend), name: sameWeekend.name }
      : null,
    nextEdition: next
      ? {
          href: racePagePath(next),
          name: next.name,
          sameSeries: sameSeries(next, current)
        }
      : null,
    circuitHub:
      hubHref && circuitName ? { href: hubHref, name: circuitName } : null,
    nextInSeries: nextInSeries
      ? { href: racePagePath(nextInSeries), name: nextInSeries.name }
      : null,
    seriesCalendar: series
      ? {
          href: seriesCalendarPath(series),
          name: series.name?.trim() || series.slug || "motorsport"
        }
      : { href: "/races", name: "motorsport" }
  }
}

/** Link text for a circuit guide: drop a parenthetical subtitle from the name. */
export function circuitGuideLinkLabel(name: string): string {
  const shortened = name.replace(/\s*\([^)]*\)\s*/g, " ").trim()
  const display = shortened || name
  return /circuit/i.test(display)
    ? `Visit the ${display} guide`
    : `Visit the ${display} circuit guide`
}

/** Link text for a later race on the same weekend. */
export function sameWeekendLinkText(name: string): string {
  if (/\brace\s*2\b/i.test(name)) {
    return `See Race 2 of that weekend, the ${name}`
  }
  return `See the other race that weekend, the ${name}`
}

/** Hub path for a circuit that appears in the hub list, otherwise none. */
export function hubPathIfListed(
  circuit: { id?: string | null; name?: string | null } | null | undefined,
  hubCircuitIds: ReadonlySet<string>
): string | null {
  const id = circuit?.id ?? null
  const name = circuit?.name?.trim()
  if (!id || !name || !hubCircuitIds.has(id)) return null
  return circuitHubPath(name)
}
