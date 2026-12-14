/**
 * Ticket status for each race, as shown by the official seller on the date
 * in `checkedOn`. Update the date whenever a row is re-checked.
 */
export type RaceTicketStatus =
  | "on_sale"
  | "waitlist"
  | "coming_soon"
  | "register_interest"
  /** Only existing holders or a presale can buy. */
  | "renewals_or_presale_only"
  | "sold_out"

export interface RaceTicketPriceLine {
  label: string
  price: string
}

/** Entry prices as listed by the seller on the date in `checkedOn`. */
export interface RaceTicketPrices {
  headline: string
  lines: readonly RaceTicketPriceLine[]
  note: string
}

export interface RaceTicketStatusEntry {
  status: RaceTicketStatus
  checkedOn: string
  sellerUrl: string
  sellerName: string
  /** yyyy-MM-dd that sales opened, when an official source gives it. */
  onSaleDate?: string
  /** The official announcement that gives `onSaleDate`. */
  onSaleSourceUrl?: string
  prices?: RaceTicketPrices
  /**
   * This check is newer than the stored ticket rows, so the Tickets tab shows
   * it in place of a row that still says "not on sale".
   */
  replacesStoredListing?: boolean
  /**
   * Wording for this race where the status label doesn't fit, such as a race
   * that takes ticket applications. `label` replaces the Key facts label and
   * `chipLabel` replaces the short chip on the hero, cards and listings.
   */
  label?: string
  chipLabel?: string
}

const CHECKED_ON = "2026-11-28"
const CHECKED_ON_INDY_2027 = "2026-12-07"

const SPA_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "From €40 for Thursday and Friday, €55 for Saturday (race day) or €65 for the weekend",
  lines: [
    { label: "Weekend general admission", price: "€65" },
    { label: "Weekend general admission with paddock", price: "€100" },
    {
      label: "Weekend general admission with paddock and 1 pit walk",
      price: "€120"
    },
    {
      label: "Weekend general admission with paddock and 2 pit walks",
      price: "€140"
    },
    {
      label: "Thursday paddock and Friday general admission",
      price: "€40"
    },
    {
      label:
        "Thursday paddock and Friday general admission with Friday paddock",
      price: "€45"
    },
    {
      label:
        "Thursday paddock and Friday general admission with Friday paddock and pit walk",
      price: "€65"
    },
    { label: "Saturday general admission", price: "€55" },
    { label: "Saturday general admission with paddock", price: "€80" },
    {
      label: "Saturday general admission with paddock and pit walk",
      price: "€100"
    },
    { label: "Friday paddock", price: "€10" },
    { label: "Saturday paddock", price: "€25" },
    { label: "Weekend paddock", price: "€35" },
    { label: "Pit walk", price: "€20" }
  ],
  note: "Prices include service costs. Children aged 12 and under get free access matching the accompanying adult's ticket type. Every child needs a pit-walk ticket."
}

const CZECHIA_MOTOGP_2027_PRICES: RaceTicketPrices = {
  headline:
    "Gold Friday is CZK 890 (€37), three-day Silver is CZK 2,340 (€98) and three-day Gold is CZK 2,990 (€125)",
  lines: [
    {
      label: "Silver, three days (areas B, D, E and G)",
      price: "CZK 2,340 (€98)"
    },
    {
      label: "Gold, three days (all general admission areas)",
      price: "CZK 2,990 (€125)"
    },
    { label: "Gold Friday only", price: "CZK 890 (€37)" },
    {
      label: "Children aged 14 and under in general admission, with an adult",
      price: "Free"
    },
    { label: "T2, T4 or T6 grandstand, three days", price: "CZK 4,490 (€187)" },
    { label: "T5 grandstand, three days", price: "CZK 4,990 (€208)" },
    {
      label: "T1 covered grandstand, three days",
      price: "CZK 6,090 (€254)"
    },
    {
      label: "T3 covered grandstand, three days (Tiers 1 and 2 sold out)",
      price: "CZK 8,500 (€354)"
    },
    {
      label: "Junior seat in T2, T4 or T6, ages 14 and under, with an adult",
      price: "CZK 640 (€27)"
    },
    {
      label: "Moto Camp A, one person with a tent, three nights",
      price: "CZK 6,490 (€270)"
    },
    {
      label: "Moto Camp A, two people with one tent, three nights",
      price: "CZK 8,990 (€375)"
    },
    { label: "VIP T1, three days", price: "CZK 31,990 (€1,333)" }
  ],
  note: "These are the 2027 prices in Tier 1 unless a line says otherwise. The organiser sets no end dates for its price tiers: a ticket type moves to the next tier when its allocation sells out."
}

const FRANCE_MOTOGP_2027_PRICES: RaceTicketPrices = {
  headline:
    "General admission is €99 for Sunday and from €125 for four days. Every grandstand and VIP ticket is sold out",
  lines: [
    { label: "General admission, Sunday only", price: "€99" },
    {
      label: "General admission, four days (Thursday to Sunday)",
      price: "From €125"
    },
    {
      label: "Grandstand tickets",
      price: "Sold out as of December 14, 2026"
    },
    { label: "VIP packages", price: "Sold out as of December 14, 2026" }
  ],
  note: "Prices are in euros, before handling and delivery fees. The organiser's resale platform lists grandstand tickets that fans put up for sale."
}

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
    checkedOn: "2026-12-14",
    label: "Grandstand and VIP tickets sold out, general admission on sale",
    chipLabel: "Grandstands sold out",
    sellerUrl: "https://www.gpfrancemoto.com/en/offers",
    sellerName: "Official French MotoGP ticket site",
    prices: FRANCE_MOTOGP_2027_PRICES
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
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.motogpczechia.com/en/ticket-prices",
    sellerName: "Official Czech Grand Prix ticket page",
    prices: CZECHIA_MOTOGP_2027_PRICES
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
    status: "on_sale",
    checkedOn: "2026-12-07",
    sellerUrl: "https://tickets.motogp.com/en/21141-netherlands/",
    sellerName: "Official MotoGP ticket store",
    replacesStoredListing: true
  },
  "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027": {
    status: "on_sale",
    checkedOn: "2026-12-07",
    sellerUrl:
      "https://www.ticketmaster.be/artist/totalenergies-6-hours-of-spa-francorchamps-tickets/965907",
    sellerName: "Ticketmaster Belgium",
    onSaleDate: "2026-06-16",
    onSaleSourceUrl:
      "https://www.fiawec.com/en/news/2027-tickets-on-sale-for-imola-silverstone-and-spa/13636",
    prices: SPA_WEC_2027_PRICES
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
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "monaco-e-prix-2027-race-1-formula-e-2027": {
    status: "on_sale",
    checkedOn: "2026-12-14",
    sellerUrl: "https://monaco-eprix.com",
    sellerName: "Official Monaco E-Prix ticket site",
    onSaleDate: "2026-12-09",
    onSaleSourceUrl: "https://acm.mc/en/a-new-era-awaits-you/"
  },
  "monaco-e-prix-2027-race-2-formula-e-2027": {
    status: "on_sale",
    checkedOn: "2026-12-14",
    sellerUrl: "https://monaco-eprix.com",
    sellerName: "Official Monaco E-Prix ticket site",
    onSaleDate: "2026-12-09",
    onSaleSourceUrl: "https://acm.mc/en/a-new-era-awaits-you/"
  },
  "berlin-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "berlin-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "zandvoort-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "zandvoort-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "shanghai-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "shanghai-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "tokyo-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "tokyo-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: "2026-12-14",
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "111th-running-of-the-indianapolis-500-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.indianapolismotorspeedway.com",
    sellerName: "Indianapolis Motor Speedway"
  },
  "grand-prix-of-long-beach-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://gplb.com/tickets",
    sellerName: "Acura Grand Prix of Long Beach ticket office"
  },
  "grand-prix-of-st-petersburg-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.gpstpete.com/buy-tickets/ticket-options",
    sellerName: "Firestone Grand Prix of St. Petersburg ticket page"
  },
  "indy-grand-prix-at-barber-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.indyalabama.com/ticket-types/",
    sellerName: "Children's of Alabama Indy Grand Prix ticket page"
  },
  "grand-prix-of-barcelona-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://indycarbarcelona.circuitcat.com",
    sellerName: "Circuit de Barcelona-Catalunya official ticket site"
  },
  "indy-at-mid-ohio-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl:
      "https://www.midohio.com/tickets-m/the-honda-indy-200-at-mid-ohio-indycar",
    sellerName: "Mid-Ohio Sports Car Course ticket page"
  },
  "indycar-at-kansas-speedway-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.kansasspeedway.com/events/cup-spring/",
    sellerName: "Kansas Speedway"
  },
  "indycar-at-phoenix-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.phoenixraceway.com/events/spring-cup-race/",
    sellerName: "Phoenix Raceway spring weekend tickets"
  },
  "grand-prix-of-arlington-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.gparlington.com/buy-tickets/ticket-prices",
    sellerName: "Java House Grand Prix of Arlington ticket prices"
  },
  "grand-prix-at-road-america-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.roadamerica.com/xpel-grand-prix-indycar-weekend",
    sellerName: "Road America"
  },
  "indy-at-world-wide-technology-raceway-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://www.wwtraceway.com/tickets",
    sellerName: "World Wide Technology Raceway"
  },
  "sonsio-grand-prix-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl:
      "https://www.indianapolismotorspeedway.com/events/grandprix/buy-tickets/ticket-prices",
    sellerName: "Indianapolis Motor Speedway"
  },
  "grand-prix-of-monterey-2027-indycar-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_INDY_2027,
    sellerUrl: "https://tickets.weathertechraceway.com/",
    sellerName: "WeatherTech Raceway Laguna Seca ticket office"
  },
  "detroit-grand-prix-2027-indycar-2027": {
    status: "register_interest",
    checkedOn: "2026-12-13",
    label: "Apply now (renewals closed, public sale mid-January 2027)",
    chipLabel: "Apply now",
    sellerUrl: "https://www.detroitgp.com/buy-tickets/renew",
    sellerName: "Chevrolet Detroit Grand Prix ticket applications"
  },
  "grand-prix-of-portland-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: "2026-12-13",
    label: "Not on sale yet",
    sellerUrl: "https://raceportland.com/indycar/tickets-2/indycar-pricing",
    sellerName: "Race Portland"
  },
  "indy-at-markham-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: "2026-12-13",
    label: "Not on sale yet",
    sellerUrl: "https://www.hondaindy.com/",
    sellerName: "Ontario Honda Dealers Indy at Markham"
  },
  "milwaukee-mile-race-1-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: "2026-12-13",
    label: "Not on sale yet",
    sellerUrl: "https://wistatefair.com/wsfp/event/indycar-weekend",
    sellerName: "Wisconsin State Fair Park"
  },
  "milwaukee-mile-race-2-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: "2026-12-13",
    label: "Not on sale yet",
    sellerUrl: "https://wistatefair.com/wsfp/event/indycar-weekend",
    sellerName: "Wisconsin State Fair Park"
  }
}
