import { trackMapForSlug, type TrackMapRecord } from "@/data/track-maps"
import {
  circuitHubCardSummary,
  type CircuitHubHeroImage,
  type HubRaceInput
} from "@/lib/circuit-hub-data"
import type { HubCircuit } from "@/lib/circuit-hubs"
import {
  circuitRegionForCountry,
  type CircuitRegionSlug
} from "@/lib/circuit-regions"
import { countryFlagEmoji } from "@/lib/country-flag"
import type { RaceImageCredit } from "@/lib/race-series-image"
import { slugify } from "@/lib/series"

export interface CircuitCardPhoto {
  /** The largest file on record. The card asks the image optimiser for its own width. */
  src: string
  alt: string
  credit: RaceImageCredit
}

/** What a circuit card shows beyond its index entry. All plain data. */
export interface CircuitIndexCard {
  country: string
  flag: string | null
  region: CircuitRegionSlug | null
  photo: CircuitCardPhoto | null
  /** The licensed track drawing, set only when no photograph is on file. */
  trackMap: TrackMapRecord | null
  nextRace: {
    title: string
    dates: string
    href: string
    seriesName: string | null
    live: boolean
    /** The link leaves the site: the race has no page of its own. */
    external: boolean
  } | null
  /** Start of the next race weekend, for date order. */
  nextRaceStart: string | null
  /** Series that race here without a race page on the site, such as NASCAR. */
  otherSeries: string[]
  /** The official calendars to point to while no race here has dates. */
  calendars: { label: string; href: string }[]
}

function cardPhoto(image: CircuitHubHeroImage | null): CircuitCardPhoto | null {
  if (!image) return null
  if (image.kind === "licensed") {
    return {
      src: image.src,
      alt: image.alt,
      credit: {
        author: image.author,
        licence: image.licence,
        licenceUrl: image.licenceUrl,
        commonsUrl: image.sourcePageUrl,
        ...(/flickr\.com/i.test(image.sourcePageUrl)
          ? { sourceName: "Flickr" }
          : {})
      }
    }
  }
  if (image.kind === "indycar") {
    const { photo } = image
    return {
      src: photo.src,
      alt: photo.alt,
      credit: {
        author: photo.author,
        licence: photo.licence,
        licenceUrl: photo.licenceUrl,
        commonsUrl: photo.commonsUrl,
        ...(photo.creditDate ? { creditDate: photo.creditDate } : {})
      }
    }
  }
  return { src: image.src, alt: image.alt, credit: image.credit }
}

/**
 * Card details for every hub circuit, keyed by circuit slug. `races` is every
 * race row with its circuit id. Each circuit gets the photograph and next
 * race its own page shows.
 */
export function circuitIndexCards(
  hubs: readonly HubCircuit[],
  races: ReadonlyArray<HubRaceInput & { circuit_id: string }>,
  now: Date
): Record<string, CircuitIndexCard> {
  const byCircuit = new Map<string, HubRaceInput[]>()
  for (const race of races) {
    const list = byCircuit.get(race.circuit_id)
    if (list) list.push(race)
    else byCircuit.set(race.circuit_id, [race])
  }

  const cards: Record<string, CircuitIndexCard> = {}
  for (const circuit of hubs) {
    const slug = slugify(circuit.name)
    const circuitRaces = byCircuit.get(circuit.id) ?? []
    const { image, nextRace, nextRaceStart, otherSeries, calendars } =
      circuitHubCardSummary(circuit, circuitRaces, now)
    const photo = cardPhoto(image)
    cards[slug] = {
      country: circuit.country,
      flag: countryFlagEmoji(circuit.country),
      region: circuitRegionForCountry(circuit.country),
      photo,
      trackMap: photo ? null : trackMapForSlug(slug),
      nextRace: nextRace
        ? {
            title: nextRace.title,
            dates: nextRace.dates,
            href: nextRace.href,
            seriesName: nextRace.seriesName,
            live: nextRace.state === "live",
            external: nextRace.external === true
          }
        : null,
      nextRaceStart,
      otherSeries,
      calendars: calendars.map(({ label, href }) => ({ label, href }))
    }
  }
  return cards
}
