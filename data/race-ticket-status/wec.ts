import type { RaceTicketPrices, RaceTicketStatusEntry } from "./types"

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

export const WEC_TICKET_STATUS: Record<string, RaceTicketStatusEntry> = {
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
  }
}
