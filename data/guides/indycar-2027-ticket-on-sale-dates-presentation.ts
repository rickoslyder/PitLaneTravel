import {
  INDYCAR_2027_TRACKER,
  type IndycarTrackerRow
} from "@/data/guides/indycar-2027-ticket-tracker"
import type {
  GuideHeroVenue,
  GuidePresentation
} from "@/lib/guide-presentation"
import {
  INDYCAR_STATUS_LABELS,
  trackerPriceCell,
  trackerShortDates
} from "@/lib/indycar-tracker"

/** How many races open the tracker's hero grid. */
const HERO_ROUNDS = 6

/** One card: the venue's photograph, the dates and the lowest price. */
function raceCard(row: IndycarTrackerRow): GuideHeroVenue {
  const price = trackerPriceCell(row)
  return {
    photo: {
      circuitSlug: row.circuitSlug,
      indycarSlot: "hero",
      alt: row.venue
    },
    eyebrow: `Round ${row.round}`,
    title: row.name,
    badge: INDYCAR_STATUS_LABELS[row.status],
    rows: [
      { label: "Dates", value: `${trackerShortDates(row)}, 2027` },
      {
        label: "Lowest price",
        value: price.kind === "price" ? price.amount : "Not listed yet"
      }
    ],
    href: `/races/${row.raceSlug}`
  }
}

/**
 * IndyCar 2027 ticket on-sale tracker. The hero cards are built from the
 * same checked rows as the tracker table, so they can never drift from it.
 * This guide has its own template, which draws the hero and its own
 * at-a-glance summary.
 */
export const indycar2027TicketOnSalePresentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "The season's first six races",
    caption:
      "Dates, status and lowest prices as checked on each official seller's site on December 13, 2026.",
    venues: INDYCAR_2027_TRACKER.filter(row => row.round <= HERO_ROUNDS).map(
      raceCard
    )
  }
}
