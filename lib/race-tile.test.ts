import { describe, expect, it } from "vitest"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import {
  TICKETS_LISTED_TILE_LABEL,
  TICKETS_NOT_LISTED_TILE_LABEL,
  TICKET_TILE_LABELS,
  ticketTileLabel
} from "@/lib/race-tile"

const onSale = Object.entries(RACE_TICKET_STATUS).find(
  ([, entry]) => entry.status === "on_sale"
)!
const waitlist = Object.entries(RACE_TICKET_STATUS).find(
  ([, entry]) => entry.status === "waitlist"
)!

describe("ticket tile label", () => {
  it("follows the official status catalogue", () => {
    expect(ticketTileLabel({ slug: onSale[0], listingState: "empty" })).toBe(
      TICKET_TILE_LABELS.on_sale
    )
    expect(ticketTileLabel({ slug: waitlist[0], listingState: "empty" })).toBe(
      TICKET_TILE_LABELS.waitlist
    )
  })

  it("says tickets are listed when rows exist but the catalogue is not on sale", () => {
    expect(ticketTileLabel({ slug: waitlist[0], listingState: "listed" })).toBe(
      TICKETS_LISTED_TILE_LABEL
    )
  })

  it("says nothing is listed yet only for a known empty listing", () => {
    expect(
      ticketTileLabel({ slug: "fixture-race-2099", listingState: "empty" })
    ).toBe(TICKETS_NOT_LISTED_TILE_LABEL)
    expect(ticketTileLabel({ slug: "fixture-race-2099" })).toBeNull()
  })

  it("has no chip for finished or cancelled races", () => {
    expect(
      ticketTileLabel({
        slug: onSale[0],
        listingState: "listed",
        finished: true
      })
    ).toBeNull()
    expect(
      ticketTileLabel({
        slug: onSale[0],
        listingState: "listed",
        cancelled: true
      })
    ).toBeNull()
  })

  it("labels the coming-soon state as not on sale yet", () => {
    expect(TICKET_TILE_LABELS.coming_soon).toBe("Tickets not on sale yet")
  })

  it("never puts 'coming soon' on a ticket chip label", () => {
    const labels = [
      ...Object.values(TICKET_TILE_LABELS),
      TICKETS_LISTED_TILE_LABEL,
      TICKETS_NOT_LISTED_TILE_LABEL
    ]
    for (const label of labels) {
      expect(label, label).not.toMatch(/coming soon/i)
    }
  })
})
