import { circuitHubPath } from "@/lib/circuit-hubs"
import { isActiveRaceStatus } from "@/lib/race-status"
import type { RaceStatusValue } from "@/services/providers/types"

export type CircuitHistoryRace = {
  id: string
  slug?: string | null
  date: string
  status?: RaceStatusValue | null
  circuit_id?: string | null
  circuit?: { id?: string | null; name?: string | null } | null
}

function raceTime(date: string): number {
  const time = new Date(date).getTime()
  return Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY
}

function circuitIdOf(race: CircuitHistoryRace): string | null {
  return race.circuit_id ?? race.circuit?.id ?? null
}

function circuitNameOf(race: CircuitHistoryRace): string | null {
  const name = race.circuit?.name?.trim()
  return name ? name : null
}

export function raceIsAtCircuit(
  race: CircuitHistoryRace,
  circuit: { id?: string | null; name?: string | null }
): boolean {
  const circuitId = circuit.id ?? null
  const raceId = circuitIdOf(race)
  if (circuitId && raceId) return raceId === circuitId
  const want = circuit.name?.trim().toLowerCase()
  const have = circuitNameOf(race)?.toLowerCase()
  return Boolean(want && have && want === have)
}

export function isCompletedHistoryCandidate(
  race: CircuitHistoryRace,
  asOf: Date
): boolean {
  if (race.status === "cancelled") return false
  if (race.status === "completed") return true
  if (race.status && isActiveRaceStatus(race.status)) return false
  const time = raceTime(race.date)
  return Number.isFinite(time) && time < asOf.getTime()
}

/**
 * The most recent completed race at this circuit that has a history record.
 * Upcoming races are ignored: /races/<slug>/history 404s without a record.
 */
export function selectHistoryRaceForCircuit<T extends CircuitHistoryRace>(
  races: readonly T[],
  circuit: { id?: string | null; name?: string | null },
  historyRaceIds: ReadonlySet<string>,
  asOf: Date
): T | undefined {
  return [...races]
    .filter(
      race =>
        historyRaceIds.has(race.id) &&
        raceIsAtCircuit(race, circuit) &&
        isCompletedHistoryCandidate(race, asOf)
    )
    .sort((a, b) => raceTime(b.date) - raceTime(a.date))[0]
}

/** History page for the latest completed race with a record, or the circuit hub. */
export function circuitHistoryHref(
  races: readonly CircuitHistoryRace[],
  circuit: { id?: string | null; name?: string | null },
  historyRaceIds: ReadonlySet<string>,
  asOf: Date
): string | null {
  const historyRace = selectHistoryRaceForCircuit(
    races,
    circuit,
    historyRaceIds,
    asOf
  )
  if (historyRace?.slug) return `/races/${historyRace.slug}/history`
  const name = circuit.name?.trim()
  return name ? circuitHubPath(name) : null
}
