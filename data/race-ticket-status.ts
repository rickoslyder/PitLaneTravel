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
  /**
   * yyyy-MM-dd that single-day tickets open, when that differs from the main
   * sale and an official source gives it. Kept apart from `onSaleDate` so a
   * race already on general sale does not read as opening on this date.
   */
  singleDayOnSaleDate?: string
  /** The official announcement that gives `singleDayOnSaleDate`. */
  singleDayOnSaleSourceUrl?: string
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
const CHECKED_ON_F1_STORE = "2026-12-17"
const CHECKED_ON_INDY_2027 = "2026-12-07"
const CHECKED_ON_STORES = "2026-12-15"
const CHECKED_ON_FORMULA_E = "2026-12-17"
const CHECKED_ON_WEC_2027 = "2026-12-17"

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

const IMOLA_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "Weekend general admission is €55 until December 31, 2026, then €60 from January 1, 2027 and €65 from April 5, 2027",
  lines: [
    {
      label: "Weekend general admission, three days, early-bird phase 1",
      price: "€55"
    },
    {
      label: "Weekend general admission, three days, early-bird phase 2",
      price: "€60"
    },
    {
      label: "Weekend general admission, three days, event week",
      price: "€65"
    },
    { label: "Friday general admission", price: "From €22" },
    { label: "Saturday general admission", price: "From €33" },
    { label: "Sunday general admission (race day)", price: "From €45" },
    {
      label: "Weekend general admission with paddock",
      price: "From €125"
    },
    {
      label: "Weekend general admission with paddock and pit walk",
      price: "From €140"
    },
    {
      label: "Weekend general admission, ages 13 to 24 and over 65",
      price: "From €35"
    },
    {
      label: "General admission, children aged 12 and under",
      price: "Free"
    }
  ],
  note: "Prices are in euros including VAT, from the circuit's 2027 price list. Early-bird phase 1 runs to December 31, 2026 and phase 2 from January 1, 2027 to the week of the event. Tickets are not personalized, seating in the open grandstands is unreserved, and paddock and pit walk access is sold as an add-on. Children pay for paddock and pit walk access."
}

const LE_MANS_2027_PRICES: RaceTicketPrices = {
  headline:
    "Entry tickets are €126 for the full week, €112 for the Saturday and Sunday of the race, or from €47 for a practice day",
  lines: [
    { label: "Full week entry, June 6–13, 2027", price: "€126" },
    {
      label: "Race entry, Saturday June 12 and Sunday June 13, 2027",
      price: "€112"
    },
    {
      label: "Practice entry, Wednesday June 9 and Thursday June 10, 2027",
      price: "€71"
    },
    { label: "Practice entry, Thursday June 10, 2027", price: "€57" },
    { label: "Practice entry, Wednesday June 9, 2027", price: "€47" },
    { label: "Race day entry, Sunday June 13, 2027", price: "€77" },
    { label: "Test Day entry, Sunday June 6, 2027", price: "€33" },
    { label: "Grandstands package, June 6–13, 2027", price: "€205" },
    {
      label: "Prairie camping area, one pitch for a tent, June 7–13, 2027",
      price: "€88"
    }
  ],
  note: "Green tickets, for spectators who travel to the circuit by a more sustainable means, cost the same as the entry tickets. Camping and car-park tickets are sold separately, and the organiser runs an official resale platform. The ticket page gives no date for the start of 2027 sales."
}

const FUJI_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "The Super Early Bird three-day pass is JPY 9,600 until April 30, 2027, against a regular advance price of JPY 12,000",
  lines: [
    {
      label: "Three-day unreserved general admission, Super Early Bird pass",
      price: "JPY 9,600"
    },
    {
      label:
        "Three-day general admission, regular advance price (dates to be announced)",
      price: "JPY 12,000"
    }
  ],
  note: "Prices are in Japanese yen as the circuit lists them. The Super Early Bird pass went on sale on November 17, 2026 and is sold until April 30, 2027, only through the circuit's Fuji Ticket (CLOUD PASS) site. It is valid on Friday, Saturday and Sunday. Reserved seats, including the TOYOTA RACING support seats, under-25 tickets and children's tickets go on sale later; a Super Early Bird holder can move up to a reserved seat by paying the difference."
}

const QATAR_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "A three-day ticket for the Main Grandstand and Lusail Hill is QAR 50 for adults and free for children under 12",
  lines: [
    {
      label: "Three-day ticket, Main Grandstand and Lusail Hill, adult",
      price: "QAR 50"
    },
    {
      label:
        "Three-day ticket, Main Grandstand and Lusail Hill, child under 12",
      price: "Free"
    }
  ],
  note: "Prices are in Qatari riyals as the circuit lists them. Lusail International Circuit announced the start of ticket sales on November 10, 2026. One ticket covers the three days, with unreserved grandstand seating and access to the Lusail Hill general admission area at Turn 1 and the Fan Zone. An adult with a full-price ticket can book up to six free tickets for children under 12, who must be registered during the purchase; children aged two and under enter without a ticket. Parking is included. The shop prints no early-bird price or end date."
}

const SILVERSTONE_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "General admission is from £36 for Friday, £52 for Saturday, £72 for Sunday or £98 for the three days, and children under 12 go free",
  lines: [
    { label: "Friday general admission, adult", price: "£36" },
    { label: "Saturday general admission, adult", price: "£52" },
    { label: "Sunday general admission (race day), adult", price: "£72" },
    {
      label: "Three-day general admission, Friday to Sunday, adult",
      price: "£98"
    },
    { label: "General admission, child under 12", price: "Free" },
    { label: "Paddock pass add-on, Friday", price: "£15" },
    { label: "Paddock pass add-on, Saturday", price: "£20" },
    {
      label: "Paddock pass add-on, Sunday or with a three-day ticket",
      price: "Sold out"
    },
    { label: "Pit walk add-on, Friday", price: "£8" },
    { label: "Pit walk add-on, Saturday", price: "£18" },
    { label: "Pit walk add-on, Sunday", price: "Sold out" },
    { label: "Programme add-on", price: "£10" },
    { label: "Radio add-on", price: "£15" }
  ],
  note: "Prices are in pounds as the circuit lists them. Children under 12 go free. The paddock pass, pit walk, programme and radio are add-ons, and anyone aged 2 and over needs their own paddock or pit walk pass. FIA WEC announced Silverstone tickets as on sale on June 16, 2026, with early-bird prices of £35, £50, £70 and £95, and said prices would go up on November 17, 2026. No later price step is printed."
}

const SAO_PAULO_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "Grandstand tickets start at R$ 132 for Friday, R$ 252 for Saturday and R$ 300 for Sunday, and a three-day pass starts at R$ 445.20, before a 15% online service fee",
  lines: [
    {
      label: "Grandstand A, Friday (free practice), full price",
      price: "R$ 132"
    },
    {
      label: "Grandstand A, Saturday (qualifying), full price",
      price: "R$ 252"
    },
    {
      label: "Grandstand A, Sunday (race day), full price",
      price: "R$ 300"
    },
    { label: "Grandstand A, three-day pass, full price", price: "R$ 445.20" },
    {
      label:
        "Grandstands B, Pit Stop, M and D, Friday (free practice), full price",
      price: "R$ 240"
    },
    {
      label:
        "Grandstands B, Pit Stop, M and D, Saturday (qualifying), full price",
      price: "R$ 456"
    },
    {
      label: "Grandstands B, Pit Stop, M and D, Sunday (race day), full price",
      price: "R$ 792"
    },
    {
      label: "Grandstands B, Pit Stop, M and D, three-day pass, full price",
      price: "R$ 967.20"
    },
    {
      label: "Grandstand A, half price (meia-entrada)",
      price: "R$ 66 to R$ 222.60"
    },
    {
      label: "Grandstands B, Pit Stop, M and D, half price (meia-entrada)",
      price: "R$ 120 to R$ 483.60"
    },
    {
      label: "Pit Walk add-on, with a ticket for the same day",
      price: "R$ 120 Friday, R$ 240 Saturday, R$ 300 Sunday"
    },
    {
      label: "The Place to Be (VIP)",
      price: "R$ 2,649.60 Saturday, R$ 3,312 Sunday"
    },
    {
      label: "Endurance Club (VIP lounge)",
      price: "R$ 2,760 Friday, R$ 3,720 Saturday, R$ 4,680 Sunday"
    },
    {
      label: "Terrace by Le Mans Spirit Club (VIP)",
      price: "R$ 5,820 Saturday, R$ 6,780 Sunday"
    }
  ],
  note: "Prices are in Brazilian reais at the seller's second batch (Lote 2) and are before a 15% online service fee. Half price (meia-entrada) is for eligible buyers, such as students and over-60s, and each buyer can buy up to six tickets, two of them at half price. Every grandstand ticket includes the Fan Zone. The Pit Walk is an add-on for grandstand and Place to Be ticket holders and is included at the Endurance Club and the Terrace. A lower coupon price on three-day passes (R$ 333.90 in Grandstand A, R$ 725.40 in the other stands) appears only after a discount coupon is entered. The seller gives no date for the start of sales or the end of Lote 2."
}

const COTA_WEC_2027_PRICES: RaceTicketPrices = {
  headline:
    "A 3-Day Grounds Pass for the whole weekend is $74.50 with fees included, at an early-bird price",
  lines: [{ label: "3-Day Grounds Pass, fees included", price: "$74.50" }],
  note: "Prices are in US dollars as the circuit lists them, with fees included. The circuit's page calls this an early-bird price and prints no end date. The pass is sold through the circuit's Ticketmaster store, and this is the only price on the circuit's own ticket pages. FIA WEC's Launch Week (November 10–16, 2026) listed a buy-one-get-one-free offer from $41, which the circuit's page does not mention."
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

const AUSTRALIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "The four-day Park Pass (general admission) is listed from A$425 on the organiser's ticket page",
  lines: [
    {
      label: "Park Pass (general admission), four days (Thursday to Sunday)",
      price: "from A$425"
    }
  ],
  note: "The organiser's page lists the four-day Park Pass (general admission) from $425 and links to Ticketmaster. Four-day and two-day grandstand passes are allocation exhausted, but some single-day grandstand seats (mostly Friday), single-day Park Passes and hospitality packages are still available. The F1 store's ticket page for this race says tickets are no longer available."
}

const MONACO_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store every 3-day pass is sold out except Grandstand T Low (US$1,910.27); single-day seats remain in 7 grandstands, from US$304.15",
  lines: [
    {
      label: "Grandstand T Low, three days (Friday to Sunday)",
      price: "US$1,910.27"
    },
    {
      label: "Friday pass, Grandstands K3-K6, T High and T Low",
      price: "from US$304.15"
    },
    { label: "Saturday pass, 7 grandstands", price: "from US$731.03" },
    {
      label: "Sunday pass, Grandstands L and T Low",
      price: "from US$1,043.71"
    }
  ],
  note: "General admission (the Rocher and Z areas) is sold out on the F1 store, and no seats are left in Grandstands A, K1-K2, K Gold, N, P, L Gold or V."
}

const BRITISH_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store general admission and 8 of 16 3-day grandstand products are sold out; the other 8 are on sale, from US$810.22",
  lines: [
    { label: "Stirling A (uncovered), 3 days", price: "US$810.22" },
    {
      label: "National Pits Straight (covered), 3 days",
      price: "US$830.64"
    },
    { label: "Copse C (covered), 3 days", price: "US$891.88" },
    { label: "Stirling B (covered), 3 days", price: "US$955.68" },
    { label: "Copse A (covered), 3 days", price: "US$981.20" },
    { label: "Copse B (covered), 3 days", price: "US$997.78" },
    { label: "Woodcote B (covered), 3 days", price: "US$1,007.99" },
    { label: "Abbey A (uncovered), 3 days", price: "US$1,078.17" }
  ],
  note: "Sold out on the F1 store: general admission, Hamilton Straight A and B, Abbey B, Club Corner, Village B, Becketts, Chapel and Woodcote A."
}

const AUSTRIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store, which marks the race \"Tickets selling fast\", only the T3 grandstand (US$704.35) and general admission (US$212.37) are still on sale",
  lines: [
    { label: "General admission, 3 days", price: "US$212.37" },
    {
      label: "General admission, reduced (disability badge)",
      price: "US$105.65"
    },
    { label: "T3 grandstand, adult", price: "US$704.35" },
    {
      label: "T3 grandstand, reduced (disability badge)",
      price: "US$352.17"
    },
    { label: "T3 grandstand, child under 15", price: "US$44.82" }
  ],
  note: "Every other grandstand is sold out on the F1 store, including the Start-Ziel, Steiermark and Red Bull stands and the 3 Corner passes, and so is the child general admission pass."
}

const BELGIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 32 of 34 ticket types are on sale, from US$181.42 for Bronze general admission on Friday and Saturday",
  lines: [
    {
      label: "Bronze general admission, Friday and Saturday",
      price: "US$181.42"
    },
    { label: "Bronze general admission, Sunday", price: "US$229.45" },
    { label: "Bronze general admission, 3 days", price: "US$261.46" },
    {
      label: "Bronze Brussels general admission, 3 days",
      price: "US$389.52"
    },
    { label: "3-day grandstand (Silver 5)", price: "US$437.55" }
  ],
  note: "Two products are sold out: the covered Gold 6 grandstand (3 days) and the Silver 6 grandstand 4-day pass with the Thursday pit lane walk."
}

const HUNGARIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store only 3 of 19 3-day products are still on sale: general admission at US$236.73, the Chicane 3 grandstand at US$431.58 and the main-straight Hungaroring grandstand at US$904.75",
  lines: [
    { label: "General admission, 3 days", price: "US$236.73" },
    { label: "Chicane 3 grandstand, 3 days", price: "US$431.58" },
    {
      label: "Hungaroring grandstand (main straight), 3 days",
      price: "US$904.75"
    }
  ],
  note: "The other 16 three-day products are sold out: the Platinum, T1, Pit Exit 1 and 2, Chicane 1, 2 and 4, Apex 1 and 2, Fan 1, Grid 1 to 3, Grand Prix 1 and 2, and Podium grandstands."
}

const ITALIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 8 of 18 3-day grandstands are on sale, from US$959.41 for the Laterale Parabolica A and B stands",
  lines: [
    { label: "Laterale Parabolica A and B (21A, 21B), 3 days", price: "US$959.41" },
    {
      label: "Prima Variante Esterna B (8B), Seconda Variante 2 (33B), Lesmo 1 Esterna (34) and Ascari (16), 3 days",
      price: "US$1,087.47"
    },
    {
      label: "Seconda Variante (9) and Roggia (10), 3 days",
      price: "from US$1,418.30"
    }
  ],
  note: "Sold out: the Centrale (1), Laterale Sinistra (4), Laterale Destra C (26C), Junior Interna (32), Alta Velocita B (6B), Alta Velocita C (6C), Prima Variante Esterna A (8A), Laterale Parabolica D (21D), covered Parabolica (22) and Vedano (24) grandstands. The store lists grandstands only."
}

const AZERBAIJAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 16 of 18 4-day grandstand products are on sale, from US$504.12 for the Filarmoniya grandstand",
  lines: [
    { label: "Filarmoniya grandstand, 4 days", price: "US$504.12" },
    {
      label: "Khazar, Bulvar and Giz Galasi grandstands, 4 days",
      price: "US$521.76"
    },
    { label: "Icheri Sheher grandstand, 4 days", price: "US$774.12" },
    { label: "Azneft grandstand, 4 days", price: "US$837.06" },
    {
      label: "Absheron sections A, D and E, 4 days",
      price: "US$1,295.88"
    }
  ],
  note: "Absheron section C's lower and upper rows are sold out; its top rows are US$1,395.29. These are the store's prices in US dollars. The promoter's own page lists different prices, including VAT."
}

const BAHRAIN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 5 three-day grandstand passes are on sale at 15% off, from US$157.22 (Victory grandstand) to US$437.96 (Main Grandstand)",
  lines: [
    { label: "Victory Grandstand, 3 days", price: "US$157.22" },
    { label: "University Grandstand, 3 days", price: "US$168.45" },
    { label: "Beyon Grandstand, 3 days", price: "US$291.98" },
    { label: "Turn 1 Grandstand, 3 days", price: "US$314.44" },
    { label: "Main Grandstand, 3 days", price: "US$437.96" }
  ],
  note: "Nothing is sold out on the F1 store's listing, which sells grandstands only. The 15% discount is taken off US$184.96 to US$515.25."
}

const SAUDI_ARABIAN_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 4 three-day products are on sale, from US$145.13 for general admission",
  lines: [
    { label: "General admission, 3 days", price: "US$145.13" },
    { label: "Central Grandstand, 3 days", price: "US$278.28" },
    { label: "Main Grandstand B, 3 days", price: "US$576.52" },
    { label: "Main Grandstand A, 3 days", price: "US$805.53" }
  ],
  note: "Nothing is sold out on the F1 store's listing."
}

const JAPANESE_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store 40 of 42 four-day passes are sold out; only general admission (US$180.00) and the lower rows of Grandstand O-1/2 (US$237.00) are left",
  lines: [
    { label: "General admission (West Area), 4-day pass", price: "US$180.00" },
    {
      label: "Grandstand (O-1/2 Lower) on the Backstretch, 4-day pass",
      price: "US$237.00"
    }
  ],
  note: "Every other four-day pass is sold out on the F1 store, including the upper rows of Grandstand O-1/2 (US$282.00) and every seat on the main straight. Suzuka Circuit's own ticket page lists its tickets on sale in yen, from 22,000 yen for the West Area ticket, and says stock can change."
}

const MIAMI_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store the Turn 1 grandstand is sold out and the other 4 three-day grandstand passes are on sale, from US$895.00 (North Beach)",
  lines: [
    { label: "North Beach Grandstand, 3 days", price: "US$895.00" },
    { label: "Marina Grandstand, 3 days", price: "US$995.00" },
    { label: "Turn 18 Grandstand, 3 days", price: "US$1,495.00" },
    { label: "Start/Finish Grandstand, 3 days", price: "US$2,175.00" }
  ],
  note: "The Turn 1 grandstand (US$1,295.00) is sold out on the F1 store, which lists grandstands only."
}

const SPANISH_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store the Straight 3 bronze grandstand is sold out and the other 2 three-day grandstand passes are on sale, from US$741.70 (Straight 13A, silver)",
  lines: [
    {
      label: "Straight 13A Grandstand, silver, uncovered, 3 days",
      price: "US$741.70"
    },
    {
      label: "Straight 1C Grandstand, gold, covered, 3 days",
      price: "US$1,382.01"
    }
  ],
  note: "The Straight 3 Grandstand (bronze, uncovered, US$581.62) is sold out on the F1 store. MADRING's own ticket page also sells grandstand tickets, for Zones A, C and E, and general admission."
}

const SINGAPORE_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 17 three-day tickets are on sale, from US$504.56 (Zone 4 Walkabout)",
  lines: [
    { label: "Zone 4 Walkabout (standing), 3 days", price: "US$504.56" },
    {
      label: "Premier Walkabout (general admission), 3 days",
      price: "US$647.96"
    },
    { label: "Padang and Empress Grandstands, 3 days", price: "US$647.96" },
    { label: "Republic Grandstand, 3 days", price: "US$875.70" },
    { label: "Super Pit Grandstand, 3 days", price: "US$2,199.99" }
  ],
  note: "Nothing is sold out on the F1 store's listing. The grandstands run from US$647.96 to US$2,199.99, and the five 3-day combination passes that move seats each day cost US$774.48 to US$1,744.50."
}

const MEXICO_CITY_GP_2027_PRICES: RaceTicketPrices = {
  headline:
    "On the F1 store all 18 three-day products are on sale, from US$630.00 (Grandstand 6A)",
  lines: [
    { label: "Grandstand 6A, 3 days", price: "US$630.00" },
    { label: "Grandstand 15 (Foro Sol), 3 days", price: "US$725.00" },
    { label: "Grandstand 3A, 3 days", price: "US$870.00" },
    { label: "Grandstand 1 (Main Grandstand), 3 days", price: "US$1,980.00" },
    {
      label: "Grand Tour passes (Gold C, Platinum C, Diamond C), 3 days",
      price: "from US$2,240.00"
    }
  ],
  note: "Nothing is sold out on the F1 store's listing. Fourteen grandstands run from US$630.00 to US$1,980.00, the three Grand Tour passes (a different stand each day) cost US$2,240.00 to US$3,020.00, and the Lounge Pack (Main Grandstand and Speed Lounge) is US$3,495.00."
}

export const RACE_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
  "bahrain-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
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
    checkedOn: CHECKED_ON_F1_STORE,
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
    checkedOn: CHECKED_ON_F1_STORE,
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
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/great-britain/",
    sellerName: "Official F1 ticket store",
    prices: BRITISH_GP_2027_PRICES
  },
  "austrian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/austria/",
    sellerName: "Official F1 ticket store",
    prices: AUSTRIAN_GP_2027_PRICES
  },
  "belgian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/belgium/",
    sellerName: "Official F1 ticket store",
    prices: BELGIAN_GP_2027_PRICES
  },
  "hungarian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_F1_STORE,
    sellerUrl: "https://ticketing.formula1.com/hungary/",
    sellerName: "Official F1 ticket store",
    prices: HUNGARIAN_GP_2027_PRICES
  },
  "italian-grand-prix-2027-f1-2027": {
    status: "on_sale",
    checkedOn: "2026-12-20",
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
  },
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
  "6-hours-of-imola-2027-wec-2027": {
    status: "on_sale",
    checkedOn: "2026-12-15",
    sellerUrl: "https://www.autodromoimola.it/en/wec/tickets-wec/",
    sellerName: "Autodromo Imola",
    onSaleDate: "2026-06-16",
    onSaleSourceUrl:
      "https://www.fiawec.com/en/news/2027-tickets-on-sale-for-imola-silverstone-and-spa/13636",
    prices: IMOLA_WEC_2027_PRICES
  },
  "24-hours-of-le-mans-2027-wec-2027": {
    status: "on_sale",
    checkedOn: "2026-12-15",
    sellerUrl: "https://www.24h-lemans.com/en/tickets",
    sellerName: "24 Hours of Le Mans ticket site",
    prices: LE_MANS_2027_PRICES
  },
  "6-hours-of-fuji-2027-wec-2027": {
    status: "on_sale",
    checkedOn: "2026-12-15",
    sellerUrl: "https://fujispeedway.jp/motorsports/2027-wec-rd8",
    sellerName: "Fuji Speedway",
    prices: FUJI_WEC_2027_PRICES
  },
  "qatar-1812km-2027-wec-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_WEC_2027,
    sellerUrl: "https://tickets.lcsc.qa",
    sellerName: "Lusail International Circuit ticket shop",
    onSaleDate: "2026-11-10",
    prices: QATAR_WEC_2027_PRICES
  },
  "6-hours-of-silverstone-2027-wec-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_WEC_2027,
    sellerUrl:
      "https://www.silverstone.co.uk/events/world-endurance-championship",
    sellerName: "Silverstone Circuit",
    onSaleDate: "2026-06-16",
    onSaleSourceUrl:
      "https://www.fiawec.com/en/news/2027-tickets-on-sale-for-imola-silverstone-and-spa/13636",
    prices: SILVERSTONE_WEC_2027_PRICES
  },
  "rolex-6-hours-of-sao-paulo-2027-wec-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_WEC_2027,
    sellerUrl: "https://www.ticketmaster.com.br/event/fiawecsaopaulo",
    sellerName: "Ticketmaster Brasil",
    prices: SAO_PAULO_WEC_2027_PRICES
  },
  "lone-star-le-mans-2027-wec-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_WEC_2027,
    sellerUrl:
      "https://circuitoftheamericas.com/event/fia-world-endurance-championship/tickets/",
    sellerName: "Circuit of The Americas",
    prices: COTA_WEC_2027_PRICES
  },
  "bapco-energies-8-hours-of-bahrain-2027-wec-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_WEC_2027,
    label: "Not on sale yet",
    sellerUrl: "https://www.fiawec.com/en/page/ticketing",
    sellerName: "FIA WEC"
  },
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
  },
  "mexico-city-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "austin-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "miami-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "sao-paulo-e-prix-2027-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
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
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://formulae.msv.com/2027/brands-hatch/may/tickets",
    sellerName: "MotorSport Vision"
  },
  "london-e-prix-2027-race-2-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://formulae.msv.com/2027/brands-hatch/may/tickets",
    sellerName: "MotorSport Vision"
  },
  "madrid-e-prix-2027-race-1-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "madrid-e-prix-2027-race-2-formula-e-2027": {
    status: "on_sale",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "sanya-e-prix-2027-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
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
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "berlin-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "zandvoort-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "zandvoort-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "shanghai-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "shanghai-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "tokyo-e-prix-2027-race-1-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
    sellerUrl: "https://www.fiaformulae.com/en/tickets",
    sellerName: "Official Formula E ticket page"
  },
  "tokyo-e-prix-2027-race-2-formula-e-2027": {
    status: "register_interest",
    checkedOn: CHECKED_ON_FORMULA_E,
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
    checkedOn: "2026-12-15",
    sellerUrl: "https://www.gpstpete.com/buy-tickets/ticket-options",
    sellerName: "Firestone Grand Prix of St. Petersburg ticket page",
    singleDayOnSaleDate: "2027-01-07",
    singleDayOnSaleSourceUrl:
      "https://www.gpstpete.com/buy-tickets/ticket-options"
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
    sellerUrl: "https://roadamerica.tixonlinenow.com/indycar/",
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
    checkedOn: CHECKED_ON_STORES,
    label: "Not on sale yet",
    sellerUrl: "https://raceportland.com/indycar/tickets-2/indycar-pricing",
    sellerName: "Race Portland"
  },
  "indy-at-markham-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    label: "Not on sale yet",
    sellerUrl: "https://www.hondaindy.com/",
    sellerName: "Ontario Honda Dealers Indy at Markham"
  },
  "milwaukee-mile-race-1-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    label: "Not on sale yet (public sale opens February 19, 2027)",
    sellerUrl: "https://wistatefair.com/wsfp/event/indycar-weekend",
    sellerName: "Wisconsin State Fair Park"
  },
  "milwaukee-mile-race-2-2027-indycar-2027": {
    status: "coming_soon",
    checkedOn: CHECKED_ON_STORES,
    label: "Not on sale yet (public sale opens February 19, 2027)",
    sellerUrl: "https://wistatefair.com/wsfp/event/indycar-weekend",
    sellerName: "Wisconsin State Fair Park"
  },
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
