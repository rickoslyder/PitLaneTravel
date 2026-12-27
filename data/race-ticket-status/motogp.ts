import type { RaceTicketPrices, RaceTicketStatusEntry } from "./types"

const CHECKED_ON_STORES = "2026-12-15"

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

const SPAIN_MOTOGP_2027_PRICES: RaceTicketPrices = {
  headline:
    "General admission is €80.58 for the three days and grandstand seats start at €134.29 (R9)",
  lines: [
    { label: "General admission, Friday to Sunday", price: "€80.58" },
    {
      label: "General admission, ages 65 and over or 14 to 25",
      price: "€59.09"
    },
    { label: "Grandstand R9, Friday to Sunday", price: "€134.29" },
    {
      label: "Grandstands W7, W6, C2, C3, C4 and C5, Friday to Sunday",
      price: "€188.01"
    },
    { label: "Grandstand De Meta, Friday to Sunday", price: "€198.75" },
    {
      label: "Grandstands A10, X1 and C1, Friday to Sunday",
      price: "€214.86"
    },
    { label: "Motorcycle parking, Friday to Sunday", price: "€32.23" }
  ],
  note: "Prices are in euros, before the store's booking and delivery fees. Children aged 4 to 13 pay about half on the grandstands (R9 €64.46; C2 to C5 and De Meta €102.06; A10 and X1 €107.43; C1 €161.15) and €48.35 in general admission; children 3 and under go free. The store prints a dollar sign in front of these euro amounts."
}

const ITALY_MOTOGP_2027_PRICES: RaceTicketPrices = {
  headline:
    "General admission is €188.01 for the three days and three-day grandstand seats start at €279.32 (Materassi Laterale)",
  lines: [
    { label: "General admission, Friday to Sunday", price: "€188.01" },
    { label: "General admission, Friday only", price: "€32.23" },
    { label: "General admission, Saturday only", price: "€64.46" },
    { label: "General admission, Sunday only", price: "€107.43" },
    {
      label: "Grandstand Materassi Laterale, Friday to Sunday",
      price: "€279.32"
    },
    {
      label: "Grandstands Materassi and Poggio Secco, Friday to Sunday",
      price: "€300.81"
    },
    { label: "Grandstand 58 (Arrabbiata), Friday to Sunday", price: "€343.78" },
    {
      label: "Grandstand Centrale Bronze, Friday to Sunday",
      price: "€418.98"
    },
    {
      label:
        "Grandstands Centrale Silver (pit lane and Biondetti), Friday to Sunday",
      price: "€488.81"
    },
    {
      label: "Grandstand Centrale Poltronissima pit lane, Friday to Sunday",
      price: "€569.38"
    },
    { label: "Camper access, Friday to Sunday", price: "€118.18" }
  ],
  note: "Prices are in euros, before the store's booking and delivery fees, at the store's early-booking prices that run until January 10, 2027; the regular prices are a little higher (general admission €198.75 for three days). Juniors aged 15 and under pay about half on the grandstands and €3.23 for general admission on Saturday and Sunday. The store prints a dollar sign in front of these euro amounts."
}

const PORTUGAL_MOTOGP_2027_PRICES: RaceTicketPrices = {
  headline:
    "Grandstand Portimão and the North Grandstand are €155.78 for the three days; the covered Main Grandstand starts at €171.89",
  lines: [
    { label: "Grandstand Portimão, Friday to Sunday", price: "€155.78" },
    { label: "North Grandstand, Friday to Sunday", price: "€155.78" },
    {
      label: "Main Grandstand, lower tier (covered), Friday to Sunday",
      price: "€171.89"
    },
    {
      label: "Main Grandstand, upper tier (covered), Friday to Sunday",
      price: "€220.23"
    },
    {
      label: "Main Grandstand, lower tier, ages 8 to 16",
      price: "€85.95"
    }
  ],
  note: "Prices are in euros, before the store's booking and delivery fees. The store listed grandstands only on December 15, 2026, with no general admission ticket yet, and prints a dollar sign in front of these euro amounts."
}

export const MOTOGP_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  "grand-prix-of-thailand-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-brazil-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-argentina-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-the-united-states-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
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
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-germany-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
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
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-austria-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-aragon-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-qatar-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.lcsc.qa",
    sellerName: "Lusail International Circuit ticket shop"
  },
  "grand-prix-of-spain-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/21131-spain/",
    sellerName: "Official MotoGP ticket store",
    prices: SPAIN_MOTOGP_2027_PRICES,
    replacesStoredListing: true
  },
  "grand-prix-of-italy-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/21081-italy/",
    sellerName: "Official MotoGP ticket store",
    prices: ITALY_MOTOGP_2027_PRICES,
    replacesStoredListing: true
  },
  "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027": {
    status: "on_sale",
    checkedOn: "2026-12-07",
    sellerUrl: "https://tickets.motogp.com/en/21141-netherlands/",
    sellerName: "Official MotoGP ticket store",
    replacesStoredListing: true
  }
}

/** Rounds listed after the WEC block, which keeps the merged key order. */
export const MOTOGP_TICKET_STATUS_CLOSING_ROUNDS: Record<
  string,
  RaceTicketStatusEntry
> = {
  "grand-prix-of-portugal-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/53277-portugal/",
    sellerName: "Official MotoGP ticket store",
    prices: PORTUGAL_MOTOGP_2027_PRICES,
    replacesStoredListing: true
  },
  "grand-prix-of-japan-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-malaysia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-indonesia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-australia-2027-motogp-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://tickets.motogp.com/en/",
    sellerName: "Official MotoGP ticket store"
  },
  "grand-prix-of-valencia-2027-motogp-2027": {
    status: "on_sale",
    checkedOn: "2026-12-16",
    sellerUrl: "https://tickets.motogp.com/en/21151-valencia/",
    sellerName: "Official MotoGP ticket store",
    replacesStoredListing: true
  }
}
