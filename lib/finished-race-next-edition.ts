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

/** Links shown on a finished race: next edition, circuit hub, or series calendar. */
export type FinishedRaceFollowOn = {
  nextEdition: FinishedRaceNextEdition | null
  circuitHub: FinishedRaceCircuitHub | null
  seriesCalendar: FinishedRaceSeriesCalendar | null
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

/**
 * The next edition at the same circuit, preferring the same series, then any
 * later race at that circuit. Upcoming (not-yet-finished) races win over later
 * races that have also finished. Resolved from the supplied race list only.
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
      compareRaceEditionOrder(race, current) > 0
  )
  if (later.length === 0) return undefined

  const sameSeriesRaces = later.filter(race => sameSeries(race, current))
  const pool = sameSeriesRaces.length > 0 ? sameSeriesRaces : later
  const upcoming = pool.filter(race => !raceHasFinished(race, asOf))
  const chosen = upcoming.length > 0 ? upcoming : pool
  return [...chosen].sort(compareRaceEditionOrder)[0]
}

export function resolveFinishedRaceFollowOn(
  current: NextEditionRace,
  races: readonly NextEditionRace[],
  options: { circuitHubPath?: string | null; asOf: Date }
): FinishedRaceFollowOn {
  const next = selectNextEditionAtCircuit(current, races, options.asOf)
  const circuitName = circuitNameOf(current)
  const hubHref = options.circuitHubPath?.trim() || null
  const series = current.series ?? null

  return {
    nextEdition: next
      ? {
          href: racePagePath(next),
          name: next.name,
          sameSeries: sameSeries(next, current)
        }
      : null,
    circuitHub:
      hubHref && circuitName ? { href: hubHref, name: circuitName } : null,
    seriesCalendar: series
      ? {
          href: seriesCalendarPath(series),
          name: series.name?.trim() || series.slug || "motorsport"
        }
      : { href: "/races", name: "motorsport" }
  }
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
