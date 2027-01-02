import { onDay, passFor } from "@/lib/ticket-coverage"
import type { RaceTicketPrices, RaceTicketStatusEntry } from "./types"

const CHECKED_ON = "2026-11-28"
const CHECKED_ON_F1_STORE = "2026-12-17"
const CHECKED_ON_STORES = "2026-12-15"

const AUSTRALIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "The four-day Park Pass (general admission) is listed from A$425 on the organiser's ticket page",
  lines: [
    {
      label: "Park Pass (general admission), four days (Thursday to Sunday)",
      price: "from A$425",
      covers: passFor("2027-04-01", "2027-04-04")
    }
  ],
  note: "The organiser's page lists the four-day Park Pass (general admission) from $425 and links to Ticketmaster. Four-day and two-day grandstand passes are allocation exhausted, but some single-day grandstand seats (mostly Friday), single-day Park Passes and hospitality packages are still available. The F1 store's ticket page for this race says tickets are no longer available."
}

const MONACO_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store no Monaco 3-day passes are listed, and the Automobile Club de Monaco ticketing site says no more 3-day or 2-day packages are available; Rocher general admission is €240 for race day (Sunday June 6), and single-day seats are on sale in 12 grandstands, from €285 for a Friday seat in Grandstand T Low",
  lines: [
    {
      label: "Rocher general admission, Friday",
      price: "€60",
      covers: onDay("2027-06-04")
    },
    {
      label: "Rocher general admission, Saturday",
      price: "€120",
      covers: onDay("2027-06-05")
    },
    {
      label: "Rocher general admission, Sunday",
      price: "€240",
      covers: onDay("2027-06-06")
    },
    {
      label:
        "Friday pass, Grandstands B, K3-K6, N, O High, P, L, T High, T Low and V Gold",
      price: "from €285",
      covers: onDay("2027-06-04")
    },
    {
      label: "Saturday pass, 10 grandstands",
      price: "from €660",
      covers: onDay("2027-06-05")
    },
    {
      label: "Sunday pass, 7 grandstands",
      price: "from €960",
      covers: onDay("2027-06-06")
    }
  ],
  note: "General admission on the Rocher is on sale again on the F1 store: €60 on Friday, €120 on Saturday and €240 on Sunday, and the F1 store marks all three Rocher days as last tickets. Zone Z general admission is sold out. The F1 store has Friday seats in Grandstand V Gold at €360. On the F1 store, Grandstand A and Grandstand K Gold have no seats left on any day, and Grandstand L Gold has no seats left on Sunday."
}

const BRITISH_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 10 of 16 3-day grandstand products are sold out, including Abbey A and Woodcote B; the other 6 are on sale, from £635",
  lines: [
    {
      label: "Stirling A grandstand (uncovered), 3 days",
      price: "£635",
      covers: passFor("2027-07-02", "2027-07-04")
    },
    {
      label: "National Pits Straight grandstand (covered), 3 days",
      price: "£651",
      covers: passFor("2027-07-02", "2027-07-04")
    },
    {
      label: "Copse C grandstand (covered), 3 days",
      price: "£699",
      covers: passFor("2027-07-02", "2027-07-04")
    },
    {
      label: "Stirling B grandstand (covered), 3 days",
      price: "£749",
      covers: passFor("2027-07-02", "2027-07-04")
    },
    {
      label: "Copse A grandstand (covered), 3 days",
      price: "£769",
      covers: passFor("2027-07-02", "2027-07-04")
    },
    {
      label: "Copse B grandstand (covered), 3 days",
      price: "£782",
      covers: passFor("2027-07-02", "2027-07-04")
    }
  ],
  note: "Sold out on the F1 store: general admission (£490), Hamilton Straight A and B, Abbey A and B, Club Corner, Village B, Becketts, Chapel, Woodcote A and Woodcote B (£790). National Pits Straight (£651) and Copse B (£782) are marked last tickets.",
  otherPrices: [{ price: "£490", reason: "sold_out" }, { price: "£790", reason: "sold_out" }]
}

const AUSTRIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    'On the F1 store, which marks the race "Tickets selling fast", 49 of 57 products are sold out; all general admission 3-day passes and the T3 grandstand child 3-day pass are sold out, and eight 3-day grandstand passes are on sale, in T10 at €520, in T9 at €600 and in T3 at €680 for an adult',
  lines: [
    {
      label: "T10 grandstand, adult, 3 days",
      price: "€520",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T10 grandstand, reduced (disability badge), 3 days",
      price: "€260",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T10 grandstand, child under 15, 3 days",
      price: "€42",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T9 grandstand, adult, 3 days",
      price: "€600",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T9 grandstand, reduced (disability badge), 3 days",
      price: "€300",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T9 grandstand, child under 15, 3 days",
      price: "€42",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T3 grandstand, adult, 3 days",
      price: "€680",
      covers: passFor("2027-07-09", "2027-07-11")
    },
    {
      label: "T3 grandstand, reduced (disability badge), 3 days",
      price: "€340",
      covers: passFor("2027-07-09", "2027-07-11")
    },
  ],
  note: "The T3 grandstand child 3-day pass (€42) is sold out on the F1 store. Families travelling to Austria can still get child 3-day passes there in T10 and T9 for €42. The T10 and T9 adult, reduced and child passes are on sale, and so are the T3 adult and reduced passes. On the F1 store, general admission is sold out, and so is every other grandstand, including the Start-Ziel, Steiermark and Red Bull stands and the 3 Corner passes. The F1 store charges no booking fees.",
  feeOverride: "No booking fees on the F1 store."
}

const BELGIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 29 of 34 ticket types are on sale; Bronze general admission is €215 for race day (Sunday), €170 for Friday and Saturday or €245 for the three days",
  lines: [
    {
      label: "Bronze general admission, Friday and Saturday",
      price: "€170",
      covers: passFor("2027-07-23", "2027-07-24")
    },
    {
      label: "Bronze general admission, Sunday",
      price: "€215",
      covers: onDay("2027-07-25")
    },
    {
      label: "Bronze general admission, 3 days",
      price: "€245",
      covers: passFor("2027-07-23", "2027-07-25")
    },
    {
      label: "Bronze Brussels general admission, 3 days",
      price: "€365",
      covers: passFor("2027-07-23", "2027-07-25")
    },
    {
      label: "3-day grandstand (Silver 5)",
      price: "€410",
      covers: passFor("2027-07-23", "2027-07-25")
    }
  ],
  note: "Five products are sold out: the covered Gold 6 grandstand (3 days), the Silver 6 grandstand 4-day pass with the Thursday pit lane walk, the 17-27 grandstand (3 days, €295), the Combes 1 grandstand (3 days, €475) and the Silver 1 grandstand (3 days, €585)."
}

const HUNGARIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 2 of 19 3-day products are still on sale: Grid 3 grandstand at HUF 198,600 and the main-straight Hungaroring grandstand at HUF 311,100",
  lines: [
    {
      label: "Grid 3 grandstand, 3 days",
      price: "HUF 198,600",
      covers: passFor("2027-07-30", "2027-08-01")
    },
    {
      label: "Hungaroring grandstand (main straight), 3 days",
      price: "HUF 311,100",
      covers: passFor("2027-07-30", "2027-08-01")
    }
  ],
  note: "The other 17 three-day products are sold out on the F1 store, including general admission (HUF 81,400) and the Chicane 3 grandstand (HUF 148,400). The rest are the Platinum, T1, Pit Exit 1 and 2, Chicane 1, 2 and 4, Apex 1 and 2, Fan 1, Grid 1 and 2, Grand Prix 1 and 2, and Podium grandstands. The Hungaroring grandstand is marked last tickets. Hungaroring's own ticket shop, gpticketshop.hu, still lists weekend general admission at €170 (checked January 1, 2027).",
  otherPrices: [
    { price: "HUF 81,400", reason: "sold_out" },
    { price: "HUF 148,400", reason: "sold_out" }
  ]
}

const ITALIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 8 of 19 3-day grandstands are on sale, from €899 for the Laterale Parabolica A and B stands; Biassono (7) costs €1,019",
  lines: [
    {
      label: "Laterale Parabolica A and B grandstand (21A and 21B), 3 days",
      price: "€899",
      covers: passFor("2027-09-03", "2027-09-05")
    },
    {
      label:
        "Seconda Variante 2 (33B); Lesmo 1 Esterna (34); Ascari (16) and Biassono (7) grandstand, 3 days",
      price: "€1,019",
      covers: passFor("2027-09-03", "2027-09-05")
    },
    {
      label: "Seconda Variante (9) and Roggia (10) grandstand, 3 days",
      price: "€1,329",
      covers: passFor("2027-09-03", "2027-09-05")
    }
  ],
  note: "Sold out: the Centrale (1), Laterale Sinistra (4), Laterale Destra C (26C), Junior Interna (32), Alta Velocita B (6B), Alta Velocita C (6C), Prima Variante Esterna A (8A), Prima Variante Esterna B (8B), Laterale Parabolica D (21D), covered Parabolica (22) and Vedano (24) grandstands. The F1 store shows 43 tickets left for Laterale Parabolica A (21A), at €899. The store lists grandstands only."
}

const AZERBAIJAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 16 of 18 4-day grandstand products are on sale, from US$504.12 for the Filarmoniya grandstand",
  lines: [
    {
      label: "Filarmoniya grandstand, 4 days",
      price: "US$504.12",
      covers: passFor("2027-09-23", "2027-09-26")
    },
    {
      label: "Khazar, Bulvar and Giz Galasi grandstands, 4 days",
      price: "US$521.76",
      covers: passFor("2027-09-23", "2027-09-26")
    },
    {
      label: "Icheri Sheher grandstand, 4 days",
      price: "US$774.12",
      covers: passFor("2027-09-23", "2027-09-26")
    },
    {
      label: "Azneft grandstand, 4 days",
      price: "US$837.06",
      covers: passFor("2027-09-23", "2027-09-26")
    },
    {
      label: "Absheron sections A, D and E, 4 days",
      price: "US$1,295.88",
      covers: passFor("2027-09-23", "2027-09-26")
    }
  ],
  note: "Absheron section C's lower and upper rows are sold out; its top rows are US$1,395.29. These are the store's prices in US dollars. The promoter's own page lists different prices, including VAT."
}

const BAHRAIN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 5 three-day grandstand passes are on sale at 10% off, from US$167.12 (Victory grandstand) to US$465.55 (Main Grandstand)",
  lines: [
    {
      label: "Victory Grandstand, 3 days",
      price: "US$167.12",
      covers: passFor("2027-03-12", "2027-03-14")
    },
    {
      label: "University Grandstand, 3 days",
      price: "US$179.06",
      covers: passFor("2027-03-12", "2027-03-14")
    },
    {
      label: "Beyon Grandstand, 3 days",
      price: "US$310.37",
      covers: passFor("2027-03-12", "2027-03-14")
    },
    {
      label: "Turn 1 Grandstand, 3 days",
      price: "US$334.24",
      covers: passFor("2027-03-12", "2027-03-14")
    },
    {
      label: "Main Grandstand, 3 days",
      price: "US$465.55",
      covers: passFor("2027-03-12", "2027-03-14")
    }
  ],
  note: "Nothing is sold out on the F1 store's listing, which sells grandstands only. The Early Bird price is 10% off the usual US$185.69 to US$517.28."
}

const SAUDI_ARABIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 4 three-day products are on sale, from US$145.13 for general admission",
  lines: [
    {
      label: "General admission, 3 days",
      price: "US$145.13",
      covers: passFor("2027-03-19", "2027-03-21")
    },
    {
      label: "Central Grandstand, 3 days",
      price: "US$278.28",
      covers: passFor("2027-03-19", "2027-03-21")
    },
    {
      label: "Main Grandstand B, 3 days",
      price: "US$576.52",
      covers: passFor("2027-03-19", "2027-03-21")
    },
    {
      label: "Main Grandstand A, 3 days",
      price: "US$805.53",
      covers: passFor("2027-03-19", "2027-03-21")
    }
  ],
  note: "Nothing is sold out on the F1 store's listing."
}

const JAPANESE_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store (checked December 21, 2026) 41 of 42 four-day passes are sold out; only general admission (US$180.00) is left",
  lines: [
    {
      label: "General admission (West Area), 4-day pass",
      price: "US$180.00",
      covers: passFor("2027-04-08", "2027-04-11")
    }
  ],
  note: "Every other four-day pass is sold out on the F1 store, including Grandstand (O-1/2 Lower) on the Backstretch, the upper rows of Grandstand O-1/2 (US$282.00) and every seat on the main straight. Suzuka Circuit's own ticket page lists its tickets on sale in yen, from 22,000 yen for the West Area ticket, and says stock can change."
}

const MIAMI_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store the Turn 1 grandstand is sold out and the other 4 three-day grandstand passes are on sale, from US$895.00 (North Beach)",
  lines: [
    {
      label: "North Beach Grandstand, 3 days",
      price: "US$895.00",
      covers: passFor("2027-04-30", "2027-05-02")
    },
    {
      label: "Marina Grandstand, 3 days",
      price: "US$995.00",
      covers: passFor("2027-04-30", "2027-05-02")
    },
    {
      label: "Turn 18 Grandstand, 3 days",
      price: "US$1,495.00",
      covers: passFor("2027-04-30", "2027-05-02")
    },
    {
      label: "Start/Finish Grandstand, 3 days",
      price: "US$2,175.00",
      covers: passFor("2027-04-30", "2027-05-02")
    }
  ],
  note: "The Turn 1 grandstand (US$1,295.00) is sold out on the F1 store, which lists grandstands only."
}

const SPANISH_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store the Straight 3 bronze grandstand is sold out and the other 2 three-day grandstand passes are on sale, from US$741.70 (Straight 13A, silver)",
  lines: [
    {
      label: "Straight 13A Grandstand, silver, uncovered, 3 days",
      price: "US$741.70",
      covers: passFor("2027-09-10", "2027-09-12")
    },
    {
      label: "Straight 1C Grandstand, gold, covered, 3 days",
      price: "US$1,382.01",
      covers: passFor("2027-09-10", "2027-09-12")
    }
  ],
  note: "The Straight 3 Grandstand (bronze, uncovered, US$581.62) is sold out on the F1 store. MADRING's own ticket page also sells grandstand tickets, for Zones A, C and E, and general admission.",
  otherPrices: [{ price: "US$581.62", reason: "sold_out" }]
}

const SINGAPORE_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 17 three-day tickets are on sale, from US$504.56 (Zone 4 Walkabout)",
  lines: [
    {
      label: "Zone 4 Walkabout (standing), 3 days",
      price: "US$504.56",
      covers: passFor("2027-10-08", "2027-10-10")
    },
    {
      label: "Premier Walkabout (general admission), 3 days",
      price: "US$647.96",
      covers: passFor("2027-10-08", "2027-10-10")
    },
    {
      label: "Padang and Empress Grandstands, 3 days",
      price: "US$647.96",
      covers: passFor("2027-10-08", "2027-10-10")
    },
    {
      label: "Republic Grandstand, 3 days",
      price: "US$875.70",
      covers: passFor("2027-10-08", "2027-10-10")
    },
    {
      label: "Super Pit Grandstand, 3 days",
      price: "US$2,199.99",
      covers: passFor("2027-10-08", "2027-10-10")
    }
  ],
  note: "Nothing is sold out on the F1 store's listing. The grandstands run from US$647.96 to US$2,199.99, and the five 3-day combination passes that move seats each day cost US$774.48 to US$1,744.50."
}

const MEXICO_CITY_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 18 three-day products are on sale, from US$630.00 (Grandstand 6A)",
  lines: [
    {
      label: "Grandstand 6A, 3 days",
      price: "US$630.00",
      covers: passFor("2027-10-29", "2027-10-31")
    },
    {
      label: "Grandstand 15 (Foro Sol), 3 days",
      price: "US$725.00",
      covers: passFor("2027-10-29", "2027-10-31")
    },
    {
      label: "Grandstand 3A, 3 days",
      price: "US$870.00",
      covers: passFor("2027-10-29", "2027-10-31")
    },
    {
      label: "Grandstand 1 (Main Grandstand), 3 days",
      price: "US$1,980.00",
      covers: passFor("2027-10-29", "2027-10-31")
    },
    {
      label: "Grand Tour passes (Gold C, Platinum C, Diamond C), 3 days",
      price: "from US$2,240.00",
      covers: passFor("2027-10-29", "2027-10-31")
    }
  ],
  note: "Nothing is sold out on the F1 store's listing. Fourteen grandstands run from US$630.00 to US$1,980.00, the three Grand Tour passes (a different stand each day) cost US$2,240.00 to US$3,020.00, and the Lounge Pack (Main Grandstand and Speed Lounge) is US$3,495.00."
}

export const F1_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  "bahrain-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2026-12-31",
    sellerUrl: "https://ticketing.formula1.com/bahrain/",
    sellerName: "Official F1 ticket store",
    prices: BAHRAIN_GP_2027_PRICES
  },
  "saudi-arabian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/saudi-arabia/",
    sellerName: "Official F1 ticket store",
    prices: SAUDI_ARABIAN_GP_2027_PRICES
  },
  "australian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://www.grandprix.com.au/en/tickets",
    sellerName: "Official Australian Grand Prix ticket page",
    label: "On sale from the organiser; the F1 store's listing is closed",
    prices: AUSTRALIAN_GP_2027_PRICES,
    replacesStoredListing: true
  },
  "japanese-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2026-12-21",
    sellerUrl: "https://ticketing.formula1.com/japan/",
    sellerName: "Official F1 ticket store",
    prices: JAPANESE_GP_2027_PRICES
  },
  "chinese-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://ticketing.formula1.com/china/",
    sellerName: "Official F1 ticket store"
  },
  "miami-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/miami/",
    sellerName: "Official F1 ticket store",
    prices: MIAMI_GP_2027_PRICES
  },
  "canadian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://ticketing.formula1.com/canada/",
    sellerName: "Official F1 ticket store",
    onSaleDate: "2026-12-01",
    onSaleSourceUrl: "https://www.gpcanada.ca/en/2027-tickets/",
    replacesStoredListing: true
  },
  "monaco-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2026-12-30",
    sellerUrl: "https://ticketing.formula1.com/monaco/",
    sellerName: "Official F1 ticket store",
    prices: MONACO_GP_2027_PRICES
  },
  "portuguese-grand-prix-2027-f1-2027": {
    status: "sold_out",
    checkedOn: "2026-12-16",
    sellerUrl:
      "https://portugalf1gp.com/en/events/formula1-portuguese-grand-prix-2027",
    sellerName: "Autódromo Internacional do Algarve",
    label:
      "Sold out (phase 2: grandstands and general admission). Phase 3 goes on sale in February 2027, with no date yet. The circuit's travel packages still list tickets",
    replacesStoredListing: true
  },
  "british-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2027-01-01",
    sellerUrl: "https://ticketing.formula1.com/great-britain/",
    sellerName: "Official F1 ticket store",
    prices: BRITISH_GP_2027_PRICES
  },
  "austrian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2027-01-02",
    sellerUrl: "https://ticketing.formula1.com/austria/",
    sellerName: "Official F1 ticket store",
    prices: AUSTRIAN_GP_2027_PRICES
  },
  "belgian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2026-12-30",
    sellerUrl: "https://ticketing.formula1.com/belgium/",
    sellerName: "Official F1 ticket store",
    prices: BELGIAN_GP_2027_PRICES
  },
  "hungarian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2027-01-01",
    sellerUrl: "https://ticketing.formula1.com/hungary/",
    sellerName: "Official F1 ticket store",
    prices: HUNGARIAN_GP_2027_PRICES
  },
  "italian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2026-12-30",
    sellerUrl: "https://ticketing.formula1.com/italy/",
    sellerName: "Official F1 ticket store",
    prices: ITALIAN_GP_2027_PRICES
  },
  "spanish-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/madrid-spain/",
    sellerName: "Official F1 ticket store",
    prices: SPANISH_GP_2027_PRICES
  },
  "azerbaijan-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/azerbaijan/",
    sellerName: "Official F1 ticket store",
    prices: AZERBAIJAN_GP_2027_PRICES
  },
  "turkish-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://ticketing.formula1.com/turkiye/",
    sellerName: "Official F1 ticket store"
  },
  "singapore-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/singapore/",
    sellerName: "Official F1 ticket store",
    prices: SINGAPORE_GP_2027_PRICES
  },
  "united-states-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://www.circuitoftheamericas.com/event/f1/tickets/",
    sellerName: "Circuit of the Americas",
    replacesStoredListing: true
  },
  "mexico-city-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/mexico/",
    sellerName: "Official F1 ticket store",
    prices: MEXICO_CITY_GP_2027_PRICES
  },
  "brazilian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://ticketing.formula1.com/brazil/",
    sellerName: "Official F1 ticket store",
    replacesStoredListing: true
  },
  "las-vegas-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://ticketing.formula1.com/las-vegas/",
    sellerName: "Official F1 ticket store"
  },
  "qatar-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON_STORES,
    sellerUrl: "https://ticketing.formula1.com/qatar/",
    sellerName: "Official F1 ticket store"
  },
  "abu-dhabi-grand-prix-2027-f1-2027": {
    status: "waitlist",
    checkedOn: CHECKED_ON_STORES,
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
  }
}
