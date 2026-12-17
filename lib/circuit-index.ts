import { brand } from "@/config/brand"
import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto
} from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { trackMapForSlug } from "@/data/track-maps"
import {
  circuitHubPath,
  compareSeries,
  FIRST_HUB_SEASON,
  FORMULA_ONE_SLUG,
  listPhrase,
  type HubSeries
} from "@/lib/circuit-hubs"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
import { grandstandPagePath } from "@/lib/circuit-race-links"
import { countryFlagEmoji } from "@/lib/country-flag"
import {
  regionForCountry,
  type TravelHubRegion
} from "@/lib/region-for-country"
import { slugify } from "@/lib/series"

interface IndexCircuit {
  id: string
  name: string
  location: string
  country: string
  imageUrl?: string | null
}

export interface CircuitIndexPhoto {
  src: string
  srcSet?: string
  width: number
  height: number
  alt: string
  creditHtml: string
}

export interface CircuitIndexNextRace {
  title: string
  dates: string
  href: string
  seriesSlug: string | null
  seriesName: string | null
  dateIso: string
}

export interface CircuitIndexEntry {
  slug: string
  name: string
  place: string
  country: string
  region: TravelHubRegion | null
  flag: string | null
  hubPath: string | null
  series: HubSeries[]
  /** Formula 1 grandstand guide. */
  grandstands: { count: number; path: string } | null
  photo: CircuitIndexPhoto | null
  trackMapSrc: string | null
  /** Soonest upcoming race across all series at this circuit. */
  nextRace: CircuitIndexNextRace | null
  /** Soonest upcoming race per series slug, so series filtering shows its date. */
  nextRaceBySeries: Record<string, CircuitIndexNextRace>
}

export interface CircuitIndexView {
  filters: HubSeries[]
  selected: HubSeries | null
  entries: CircuitIndexEntry[]
}

export interface CircuitIndexEnrichment {
  nextRacesByCircuitId?: ReadonlyMap<string, readonly CircuitIndexNextRace[]>
}

function resolveIndexPhoto(
  slug: string,
  name: string,
  imageUrl?: string | null
): CircuitIndexPhoto | null {
  const licensed = findCircuitPhoto(slug, "photo-hero")
  if (licensed) {
    const preferred =
      licensed.sizes.find(size => size.width === 768) ?? licensed.sizes[0]
    return {
      src: circuitPhotoSrc(licensed, preferred.width),
      srcSet: circuitPhotoSrcSet(licensed),
      width: preferred.width,
      height: preferred.height,
      alt: licensed.alt?.trim() || name,
      creditHtml: houseCreditHtml(licensed.creditHtml)
    }
  }
  const indycar = INDYCAR_VENUE_PHOTOS[slug]?.hero
  if (indycar) {
    return {
      src: indycar.src,
      srcSet: indycar.srcSet,
      width: indycar.width,
      height: indycar.height,
      alt: indycar.alt,
      creditHtml: `Photo: <a href="${indycar.commonsUrl}" target="_blank" rel="noopener noreferrer">${indycar.author}</a>, <a href="${indycar.licenceUrl}" target="_blank" rel="noopener noreferrer">${indycar.licence}</a>, via <a href="${indycar.commonsUrl}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>`
    }
  }
  if (imageUrl) {
    const stored = RACE_CARD_PHOTOS.find(
      entry =>
        (entry.src === imageUrl || entry.circuitImageUrl === imageUrl) &&
        !entry.anyVenue
    )
    if (stored) {
      return {
        src: stored.src,
        width: 1200,
        height: 675,
        alt: stored.alt,
        creditHtml: `Photo: <a href="${stored.commonsUrl}" target="_blank" rel="noopener noreferrer">${stored.author}</a>, <a href="${stored.licenceUrl}" target="_blank" rel="noopener noreferrer">${stored.licence}</a>, via <a href="${stored.commonsUrl}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>`
      }
    }
  }
  return null
}

/** Every circuit with a hub or a grandstand guide, once, in name order. */
export function circuitIndexEntries(
  hubs: ReadonlyArray<IndexCircuit & { series: readonly HubSeries[] }>,
  guided: ReadonlyArray<IndexCircuit & { grandstands: readonly unknown[] }>,
  enrichment?: CircuitIndexEnrichment
): CircuitIndexEntry[] {
  const entries = new Map<string, CircuitIndexEntry>()
  const entryFor = (circuit: IndexCircuit) => {
    const slug = slugify(circuit.name)
    const existing = entries.get(slug)
    if (existing) return existing
    const country = circuit.country?.trim() ?? ""
    const entry: CircuitIndexEntry = {
      slug,
      name: circuit.name,
      place: [circuit.location, circuit.country].filter(Boolean).join(", "),
      country,
      region: regionForCountry(country),
      flag: countryFlagEmoji(country),
      hubPath: null,
      series: [],
      grandstands: null,
      photo: resolveIndexPhoto(slug, circuit.name, circuit.imageUrl),
      trackMapSrc: trackMapForSlug(slug)?.src ?? null,
      nextRace: null,
      nextRaceBySeries: {}
    }
    entries.set(slug, entry)
    return entry
  }

  for (const circuit of hubs) {
    const entry = entryFor(circuit)
    entry.hubPath = circuitHubPath(circuit.name)
    entry.series = [...circuit.series].sort(compareSeries)
    const races = enrichment?.nextRacesByCircuitId?.get(circuit.id) ?? []
    if (races.length > 0) {
      const sorted = [...races].sort((a, b) =>
        a.dateIso.localeCompare(b.dateIso)
      )
      entry.nextRace = sorted[0] ?? null
      for (const race of sorted) {
        if (race.seriesSlug && !entry.nextRaceBySeries[race.seriesSlug]) {
          entry.nextRaceBySeries[race.seriesSlug] = race
        }
      }
    }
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
