/**
 * Ticket status for each race, as shown by the official seller on the date
 * in `checkedOn`. Update the date whenever a row is re-checked.
 */
export type RaceTicketStatus =
  | "on_sale"
  | "waitlist"
  | "coming_soon"
  | "register_interest"

export interface RaceTicketStatusEntry {
  status: RaceTicketStatus
  checkedOn: string
  sellerUrl: string
  sellerName: string
}

const CHECKED_ON = "2026-11-28"

export const RACE_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  "bahrain-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/bahrain/",
    sellerName: "Official F1 ticket store"
  },
  "saudi-arabian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/saudi-arabia/",
    sellerName: "Official F1 ticket store"
  },
  "australian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/australia/",
    sellerName: "Official F1 ticket store"
  },
  "japanese-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/japan/",
    sellerName: "Official F1 ticket store"
  },
  "chinese-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/china/",
    sellerName: "Official F1 ticket store"
  },
  "miami-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/miami/",
    sellerName: "Official F1 ticket store"
  },
  "canadian-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/canada/",
    sellerName: "Official F1 ticket store"
  },
  "monaco-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/monaco/",
    sellerName: "Official F1 ticket store"
  },
  "portuguese-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/portugal/",
    sellerName: "Official F1 ticket store"
  },
  "british-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/great-britain/",
    sellerName: "Official F1 ticket store"
  },
  "austrian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/austria/",
    sellerName: "Official F1 ticket store"
  },
  "belgian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/belgium/",
    sellerName: "Official F1 ticket store"
  },
  "hungarian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/hungary/",
    sellerName: "Official F1 ticket store"
  },
  "italian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/italy/",
    sellerName: "Official F1 ticket store"
  },
  "spanish-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/madrid-spain/",
    sellerName: "Official F1 ticket store"
  },
  "azerbaijan-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/azerbaijan/",
    sellerName: "Official F1 ticket store"
  },
  "turkish-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/turkiye/",
    sellerName: "Official F1 ticket store"
  },
  "singapore-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/singapore/",
    sellerName: "Official F1 ticket store"
  },
  "united-states-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/austin/",
    sellerName: "Official F1 ticket store"
  },
  "mexico-city-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/mexico/",
    sellerName: "Official F1 ticket store"
  },
  "brazilian-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/brazil/",
    sellerName: "Official F1 ticket store"
  },
  "las-vegas-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/las-vegas/",
    sellerName: "Official F1 ticket store"
  },
  "qatar-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://ticketing.formula1.com/qatar/",
    sellerName: "Official F1 ticket store"
  },
  "abu-dhabi-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: "2026-11-29",
    sellerUrl:
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist",
    sellerName: "Official F1 ticket store"
  },
  "abu-dhabi-grand-prix-2026-f1-2026": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.formula1.com/en/f1-3312-abu-dhabi",
    sellerName: "Official F1 ticket store"
  },
  "qatar-grand-prix-2026-f1-2026": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.formula1.com/en/f1-56257-qatar",
    sellerName: "Official F1 ticket store"
  },
  "grand-prix-of-thailand-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-brazil-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-argentina-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-the-united-states-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-france-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-catalunya-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-germany-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-czechia-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-great-britain-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-austria-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-aragon-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-qatar-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: "2026-11-29",
    sellerUrl: "https://tickets.lcsc.qa",
    sellerName: "Lusail International Circuit ticket shop"
  },
  "grand-prix-of-spain-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-italy-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-portugal-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-japan-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-malaysia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-indonesia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-australia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-valencia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "mexico-city-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "austin-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "miami-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "sao-paulo-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "jeddah-e-prix-2027-race-1-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "jeddah-e-prix-2027-race-2-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "london-e-prix-2027-race-1-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "london-e-prix-2027-race-2-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "madrid-e-prix-2027-race-1-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "madrid-e-prix-2027-race-2-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "sanya-e-prix-2027-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "monaco-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "monaco-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "berlin-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "berlin-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "zandvoort-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "zandvoort-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "shanghai-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "shanghai-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "tokyo-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "tokyo-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "111th-running-of-the-indianapolis-500-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: "2026-11-29",
    sellerUrl: "https://www.indianapolismotorspeedway.com",
    sellerName: "Indianapolis Motor Speedway"
  }
}
