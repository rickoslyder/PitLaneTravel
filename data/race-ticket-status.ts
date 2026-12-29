/**
 * Ticket status for each race, as shown by the official seller on the date
 * in `checkedOn`. Update the date whenever a row is re-checked.
 *
 * Rows live in one module per series under data/race-ticket-status/.
 */
import { F1_TICKET_STATUS } from "./race-ticket-status/f1"
import {
  MOTOGP_TICKET_STATUS,
  MOTOGP_TICKET_STATUS_CLOSING_ROUNDS
} from "./race-ticket-status/motogp"
import { WEC_TICKET_STATUS } from "./race-ticket-status/wec"
import { FORMULA_E_TICKET_STATUS } from "./race-ticket-status/formula-e"
import { INDYCAR_TICKET_STATUS } from "./race-ticket-status/indycar"
import { NASCAR_TICKET_STATUS } from "./race-ticket-status/nascar"
import type { RaceTicketStatusEntry } from "./race-ticket-status/types"

export type {
  RaceTicketOtherPrice,
  RaceTicketPriceLine,
  RaceTicketPrices,
  RaceTicketStatus,
  RaceTicketStatusEntry,
  TicketCoverage
} from "./race-ticket-status/types"

export const RACE_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  ...F1_TICKET_STATUS,
  ...MOTOGP_TICKET_STATUS,
  ...WEC_TICKET_STATUS,
  ...MOTOGP_TICKET_STATUS_CLOSING_ROUNDS,
  ...FORMULA_E_TICKET_STATUS,
  ...INDYCAR_TICKET_STATUS,
  ...NASCAR_TICKET_STATUS
}
