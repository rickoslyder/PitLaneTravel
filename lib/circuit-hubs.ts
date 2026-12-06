import type { SelectCircuit } from "@/db/schema"
import { GRANDSTAND_NOTES_SERIES_SLUG } from "@/lib/circuit-race-links"
import { slugify } from "@/lib/series"

/** Hubs cover circuits with a race in any series from this season onwards. */
export const FIRST_HUB_SEASON = 2026

/**
 * Grandstand notes, fan tips, circuit guides and the stored circuit photograph
 * all describe this series.
 */
export const FORMULA_ONE_SLUG = GRANDSTAND_NOTES_SERIES_SLUG

export interface HubSeries {
  slug: string
  name: string
  sortOrder: number
}

/** A circuit with a hub, and the series racing there in display order. */
export type HubCircuit = SelectCircuit & { series: HubSeries[] }

export interface HubCircuitRow {
  circuit: SelectCircuit
  season: number
  status: string
  series: HubSeries
}

/** A race that earns its circuit a hub, and counts towards its series. */
export function isHubRace(race: { season: number; status: string }): boolean {
  return race.status !== "cancelled" && race.season >= FIRST_HUB_SEASON
}

/** Formula 1 first, then the stored series sort order. */
export function compareSeries(a: HubSeries, b: HubSeries): number {
  return (
    Number(b.slug === FORMULA_ONE_SLUG) - Number(a.slug === FORMULA_ONE_SLUG) ||
    a.sortOrder - b.sortOrder ||
    a.name.localeCompare(b.name, "en-GB")
  )
}

function compareNames(a: HubCircuit, b: HubCircuit): number {
  return a.name.localeCompare(b.name, "en-GB") || a.id.localeCompare(b.id)
}

function hostsFormulaOne(circuit: HubCircuit): boolean {
  return circuit.series.some(series => series.slug === FORMULA_ONE_SLUG)
}

/**
 * One hub per slug, in name order. When two circuits slugify to the same value,
 * the first in name order is kept, except that a Formula 1 venue is never
 * displaced by one without Formula 1.
 */
export function hubCircuitsFromRows(
  rows: readonly HubCircuitRow[]
): HubCircuit[] {
  const circuits = new Map<string, HubCircuit>()
  for (const row of rows) {
    if (!isHubRace(row)) continue
    const circuit = circuits.get(row.circuit.id) ?? {
      ...row.circuit,
      series: []
    }
    if (!circuit.series.some(series => series.slug === row.series.slug)) {
      circuit.series.push(row.series)
      circuit.series.sort(compareSeries)
    }
    circuits.set(circuit.id, circuit)
  }

  const bySlug = new Map<string, HubCircuit>()
  const preferred = [...circuits.values()].sort(
    (a, b) =>
      Number(hostsFormulaOne(b)) - Number(hostsFormulaOne(a)) ||
      compareNames(a, b)
  )
  for (const circuit of preferred) {
    const slug = slugify(circuit.name)
    if (slug && !bySlug.has(slug)) bySlug.set(slug, circuit)
  }
  return [...bySlug.values()].sort(compareNames)
}

/** Circuits have no slug column: the public id is the slugified stored name. */
export function circuitHubPath(name: string): string {
  return `/circuits/${slugify(name)}`
}

/** "A", "A and B", "A, B and C". */
export function listPhrase(items: readonly string[]): string {
  if (items.length < 2) return items.join("")
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}
