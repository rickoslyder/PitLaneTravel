/**
 * Which travel copy a race page shows when a circuit's published copy is
 * written for one series. The Spa copy describes the Belgian Grand Prix, so
 * its shuttle times, coach fares and car park hours must not reach the WEC
 * pages. They get general access facts only.
 */

import type { CircuitTravelContent } from "@/lib/circuit-travel-content"
import type { TransportInfoRow } from "@/lib/transport-info"

const SPA_CIRCUIT_SLUG = "circuit-de-spa-francorchamps"
const WEC_SERIES_SLUG = "wec"

const STATION = "Verviers-Central is the nearest station."

function unpublishedNote(season: number | null | undefined): string {
  const subject =
    season === 2027
      ? "The 2027 WEC shuttle plan and parking hours have not been published."
      : "Shuttle plans and parking hours are set for each WEC event."
  return `${subject} Check the official ticket seller and the circuit website before you travel.`
}

function isSpaWec(
  circuitSlug: string | null | undefined,
  seriesSlug: string | null | undefined
): boolean {
  return circuitSlug === SPA_CIRCUIT_SLUG && seriesSlug === WEC_SERIES_SLUG
}

function spaWecContent(
  base: CircuitTravelContent,
  season: number | null | undefined
): CircuitTravelContent {
  const note = unpublishedNote(season)
  return {
    slug: base.slug,
    sources: [
      // Cited for the nearest station only.
      "https://www.spagrandprix.com/en/faqs/cat12_i-wish-to-come-by-train",
      "https://www.spa-francorchamps.be/",
      ...(season === 2027
        ? [
            "https://www.fiawec.com/en/race/totalenergies-6-hours-of-spa-francorchamps-2027",
            "https://www.ticketmaster.be/artist/totalenergies-6-hours-of-spa-francorchamps-tickets/965907"
          ]
        : [])
    ],
    keyFacts: {
      nearestAirports: base.keyFacts.nearestAirports.map(airport => ({
        ...airport,
        note: airport.code === "LGG" ? "Take a car or taxi." : null
      })),
      transitOptions: ["By train", "Shuttles and parking"],
      stayAreas: [
        {
          name: "Verviers (near Verviers-Central)",
          summary: "The nearest station to the circuit."
        },
        {
          name: "Liège (Guillemins)",
          summary: "A city base for arrivals at Liège Airport (LGG)."
        },
        {
          name: "Brussels (Midi)",
          summary: "A city base for arrivals at Brussels Airport (BRU)."
        }
      ]
    },
    sections: [
      {
        id: "getting-there",
        label: "Getting there",
        cards: [
          { id: "by-train", title: "By train", intro: STATION },
          {
            id: "shuttles-and-parking",
            title: "Shuttles and parking",
            intro: note
          }
        ]
      }
    ],
    imageSlots: []
  }
}

/** The published circuit copy, or the series version where one is needed. */
export function travelContentForSeries(
  content: CircuitTravelContent,
  race: { seriesSlug?: string | null; season?: number | null }
): CircuitTravelContent {
  return isSpaWec(content.slug, race.seriesSlug)
    ? spaWecContent(content, race.season)
    : content
}

/** The Travel tab's transport rows, with the same series rule. */
export function transportRowsForSeries<T extends TransportInfoRow>(
  rows: T[] | undefined,
  race: {
    circuitSlug?: string | null
    seriesSlug?: string | null
    season?: number | null
  }
): T[] | undefined {
  if (!rows || !isSpaWec(race.circuitSlug, race.seriesSlug)) return rows
  const template = rows[0]
  if (!template) return rows
  const row = (id: string, name: string, description: string): T => ({
    ...template,
    id,
    type: "",
    name,
    description,
    options: null
  })
  return [
    row("spa-wec-train", "By train", STATION),
    row(
      "spa-wec-shuttles-and-parking",
      "Shuttles and parking",
      unpublishedNote(race.season)
    )
  ]
}
