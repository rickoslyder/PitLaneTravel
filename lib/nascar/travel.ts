/**
 * The travel blocks of a NASCAR race page, built from the venue's travel facts
 * (`data/nascar/venue-travel.ts`) and, where a weekend has one, its venue
 * guide. Nothing here is estimated by the site: airport figures are the road
 * estimates stored with their source, and every card carries the page it was
 * read from and the day it was read.
 */

import {
  NASCAR_VENUE_TRAVEL,
  type NascarTravelCard,
  type NascarTravelSource,
  type NascarVenueTravel
} from "@/data/nascar/venue-travel"
import type { AirportDriveCard } from "@/components/race-trip/airport-drive-cards"
import type { TailgateCard } from "@/components/race-trip/tailgate-cards"
import type { NascarVenueGuide } from "@/lib/nascar/types"

const KM_PER_MILE = 1.609344

export function nascarTravelFor(venueSlug: string): NascarVenueTravel | null {
  return NASCAR_VENUE_TRAVEL[venueSlug] ?? null
}

/** "archive November 1, 2026" is appended when the copy read was an archive. */
export function travelSourceNote(source: NascarTravelSource): string {
  return source.copyNote ? ` (${source.copyNote})` : ""
}

export const AIRPORT_ESTIMATE_NOTE =
  "A road estimate from mapping and routing services, not a statement by the track. Race-day traffic adds time."

/** Airport cards: the guide's own, or the venue's stored road estimates. */
export function nascarAirportCards(
  travel: NascarVenueTravel | null,
  guide: NascarVenueGuide | null
): AirportDriveCard[] {
  if (guide && guide.airports.length > 0) {
    return guide.airports.map(airport => ({
      code: airport.code,
      name: airport.name,
      distanceKm: airport.distanceKm,
      driveTime: airport.driveTimeText,
      note: airport.note
    }))
  }
  return (travel?.airports ?? []).map(airport => ({
    code: airport.code,
    name: airport.name,
    distanceKm: Math.round(airport.miles * KM_PER_MILE * 10) / 10,
    driveTime: `About ${airport.minutes} minutes by car`,
    note: AIRPORT_ESTIMATE_NOTE
  }))
}

export type NascarTravelTailgateCard = TailgateCard & {
  source: NascarTravelSource | null
}

const CARD_ORDER: Record<NascarTravelCard["kind"], number> = {
  parking: 0,
  camping: 1,
  rideshare: 2,
  bags: 3,
  lodging: 4
}

/**
 * Parking, camping, rideshare, bag and lodging cards. A venue guide's own
 * tailgating cards come first and cover parking and camping; the stored travel
 * facts add what the guide does not say.
 */
export function nascarTravelCards(
  travel: NascarVenueTravel | null,
  guide: NascarVenueGuide | null
): NascarTravelTailgateCard[] {
  const guideCards: NascarTravelTailgateCard[] = (guide?.tailgating ?? []).map(
    card => ({ ...card, source: null })
  )
  const skip = guideCards.length > 0
  const travelCards = [...(travel?.cards ?? [])]
    .filter(
      card => !(skip && (card.kind === "parking" || card.kind === "camping"))
    )
    .sort((a, b) => CARD_ORDER[a.kind] - CARD_ORDER[b.kind])
    .map(card => ({
      title: card.title,
      body: card.body,
      facts: card.facts,
      source: card.source
    }))
  return [...guideCards, ...travelCards]
}
