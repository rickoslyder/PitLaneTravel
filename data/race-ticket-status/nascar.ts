import type { RaceTicketStatusEntry } from "./types"

export const NASCAR_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  // Read on the seller's own ticket page, which lists the Friday, Saturday and
  // Sunday ticket days and the Premium Plus packages.
  "cracker-barrel-400-nascar-2027": {
    status: "on_sale",
    checkedOn: "2026-12-15",
    sellerUrl:
      "https://www.nashvillesuperspeedway.com/events/cracker-barrel-400/tickets/",
    sellerName: "Nashville Superspeedway"
  }
}
