import { brand } from "@/config/brand"
import {
  circuitHubPath,
  compareSeries,
  FIRST_HUB_SEASON,
  FORMULA_ONE_SLUG,
  listPhrase,
  type HubSeries
} from "@/lib/circuit-hubs"
import { grandstandPagePath } from "@/lib/circuit-race-links"
import { slugify } from "@/lib/series"

interface IndexCircuit {
  id: string
  name: string
  location: string
  country: string
}

export interface CircuitIndexEntry {
  slug: string
  name: string
  place: string
  hubPath: string | null
  series: HubSeries[]
  /** Formula 1 grandstand guide. */
  grandstands: { count: number; path: string } | null
}

export interface CircuitIndexView {
  filters: HubSeries[]
  selected: HubSeries | null
  entries: CircuitIndexEntry[]
}

/** Every circuit with a hub or a grandstand guide, once, in name order. */
export function circuitIndexEntries(
  hubs: ReadonlyArray<IndexCircuit & { series: readonly HubSeries[] }>,
  guided: ReadonlyArray<IndexCircuit & { grandstands: readonly unknown[] }>
): CircuitIndexEntry[] {
  const entries = new Map<string, CircuitIndexEntry>()
  const entryFor = (circuit: IndexCircuit) => {
    const slug = slugify(circuit.name)
    const existing = entries.get(slug)
    if (existing) return existing
    const entry: CircuitIndexEntry = {
      slug,
      name: circuit.name,
      place: [circuit.location, circuit.country].filter(Boolean).join(", "),
      hubPath: null,
      series: [],
      grandstands: null
    }
    entries.set(slug, entry)
    return entry
  }

  for (const circuit of hubs) {
    const entry = entryFor(circuit)
    entry.hubPath = circuitHubPath(circuit.name)
    entry.series = [...circuit.series].sort(compareSeries)
  }
  for (const circuit of guided) {
    const path = grandstandPagePath(circuit.name)
    if (!path || circuit.grandstands.length === 0) continue
    entryFor(circuit).grandstands = {
      count: circuit.grandstands.length,
      path
    }
  }

  return [...entries.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function circuitIndexHref(seriesSlug: string | null): string {
  return seriesSlug
    ? `/circuits?series=${encodeURIComponent(seriesSlug)}`
    : "/circuits"
}

/**
 * Holding copy when a known series has no listed hubs yet.
 * The calendar link is the public series page, when that series exists.
 */
export function circuitIndexPendingGuidesCopy(series: HubSeries): {
  message: string
  calendarHref: string
  calendarLabel: string
} {
  return {
    message: `${series.name} circuit guides are being written.`,
    calendarHref: `/series/${encodeURIComponent(series.slug)}`,
    calendarLabel: `See the ${series.name} race calendar`
  }
}

/**
 * The index for a `?series=` value. An unknown value shows every listed
 * circuit. Pass every hub, including hidden ones, as `seriesEntries` so
 * series chips stay available when a series has no listed hubs yet. A
 * known series with none listed stays selected and returns an empty list.
 * Another series' list carries no Formula 1 grandstand links.
 */
export function circuitIndexView(
  entries: readonly CircuitIndexEntry[],
  requested?: string | string[],
  seriesEntries: readonly CircuitIndexEntry[] = entries
): CircuitIndexView {
  const series = new Map<string, HubSeries>()
  for (const entry of seriesEntries) {
    for (const item of entry.series) series.set(item.slug, item)
  }
  const filters = [...series.values()].sort(compareSeries)
  const slug = Array.isArray(requested) ? requested[0] : requested
  const selected = (slug ? series.get(slug) : undefined) ?? null
  if (!selected) return { filters, selected, entries: [...entries] }

  return {
    filters,
    selected,
    entries: entries
      .filter(entry => entry.series.some(item => item.slug === selected.slug))
      .map(entry =>
        selected.slug === FORMULA_ONE_SLUG
          ? entry
          : { ...entry, grandstands: null }
      )
  }
}

/** Title and description naming only what the list holds. */
export function circuitIndexSeo(view: CircuitIndexView): {
  title: string
  description: string
} {
  const title = `${view.selected ? `${view.selected.name} circuits` : "Circuits"} | ${brand.name}`
  const count = view.entries.filter(entry => entry.hubPath).length
  const names = (view.selected ? [view.selected] : view.filters).map(
    series => series.name
  )
  if (count === 0 || names.length === 0) {
    return { title, description: `Circuit guides from ${brand.name}.` }
  }
  const guides = view.entries.some(entry => entry.grandstands)
    ? " Formula 1 grandstand guides included."
    : ""
  return {
    title,
    description: `${count} ${count === 1 ? "circuit" : "circuits"} with ${listPhrase(names)} races from the ${FIRST_HUB_SEASON} season: race dates and how to plan the trip.${guides}`
  }
}
