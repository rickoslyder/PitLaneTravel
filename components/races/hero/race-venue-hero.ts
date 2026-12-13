import type { CircuitType } from "@/data/indycar-circuit-types"
import type { IndyCarPhotoImage } from "@/data/indycar-venue-photos"

/**
 * What a venue race page adds to the hero. Plain data, built on the server,
 * so the venue guide itself stays out of the hero's bundle.
 */
export type RaceVenueHero = {
  /** The page title, in place of the stored race name. */
  title: string
  eyebrow: string
  lead: string
  dateText: string
  placeText: string
  circuitType: CircuitType | null
  photo: IndyCarPhotoImage | null
  mobilePhoto: IndyCarPhotoImage | null
}

/** Section anchors the hero buttons scroll to. */
export const VENUE_TICKETS_ANCHOR = "indycar-race-tickets"
export const VENUE_TRAVEL_ANCHOR = "indycar-race-getting-there"
