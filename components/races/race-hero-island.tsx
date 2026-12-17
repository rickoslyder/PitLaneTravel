"use client"

import { RaceHero } from "@/components/races/hero/RaceHero"
import { publishRaceTab } from "@/lib/race-tab-event"
import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import type { RaceWithDetails } from "@/types/race"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import type { RaceVenueHero } from "@/components/races/hero/race-venue-hero"
import type { NightHeroPhoto } from "@/data/circuit-photos"
import type { CompletedHeroPhoto } from "@/lib/completed-race-hero"

/**
 * The hero is outside the details suspense boundary so its photo is in the
 * first HTML chunk. Tab buttons publish an event the panel listens for.
 */
export function RaceHeroIsland({
  race,
  ticketListings,
  finishedRaceFollowOn,
  venue,
  nightPhoto,
  completedPhoto
}: {
  race: RaceWithDetails
  ticketListings: TicketListingState
  finishedRaceFollowOn?: FinishedRaceFollowOn | null
  venue?: RaceVenueHero | null
  nightPhoto?: NightHeroPhoto | null
  completedPhoto?: CompletedHeroPhoto | null
}) {
  return (
    <RaceHero
      race={race}
      onTabChange={publishRaceTab}
      ticketListings={ticketListings}
      finishedRaceFollowOn={finishedRaceFollowOn}
      venue={venue}
      nightPhoto={nightPhoto}
      completedPhoto={completedPhoto}
    />
  )
}
