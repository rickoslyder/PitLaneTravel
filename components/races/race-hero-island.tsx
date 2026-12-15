"use client"

import { RaceHero } from "@/components/races/hero/RaceHero"
import type {
  HeroTicketLine,
  RaceTicketsState
} from "@/lib/race-tickets-view-model"
import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import type { RaceWithDetails } from "@/types/race"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import type { RaceVenueHero } from "@/components/races/hero/race-venue-hero"
import type { NightHeroPhoto } from "@/data/circuit-photos"
import type { RaceCardImage } from "@/lib/race-series-image"

/**
 * The hero is outside the details suspense boundary so its photo is in the
 * first HTML chunk. Its buttons are links to the page sections.
 */
export function RaceHeroIsland({
  race,
  ticketListings,
  ticketState,
  ticketLine,
  eyebrowNote,
  finishedRaceFollowOn,
  venue,
  nightPhoto,
  heroImage
}: {
  race: RaceWithDetails
  ticketListings: TicketListingState
  ticketState?: RaceTicketsState | null
  ticketLine?: HeroTicketLine | null
  eyebrowNote?: string | null
  finishedRaceFollowOn?: FinishedRaceFollowOn | null
  venue?: RaceVenueHero | null
  nightPhoto?: NightHeroPhoto | null
  heroImage?: RaceCardImage
}) {
  return (
    <RaceHero
      race={race}
      ticketState={ticketState}
      ticketLine={ticketLine}
      eyebrowNote={eyebrowNote}
      ticketListings={ticketListings}
      finishedRaceFollowOn={finishedRaceFollowOn}
      venue={venue}
      nightPhoto={nightPhoto}
      heroImage={heroImage}
    />
  )
}
