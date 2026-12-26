import type { GuidePresentation } from "@/lib/guide-presentation"

const SILVERSTONE_PHOTO = {
  circuitSlug: "silverstone-circuit",
  slot: "photo-hero",
  alt: "A red single-seater passing the pit straight and the Wing building at Silverstone on a sunny day."
} as const

const RED_BULL_RING_PHOTO = {
  circuitSlug: "red-bull-ring",
  slot: "photo-hero",
  alt: "An aerial view of the Red Bull Ring and its pit buildings, with forested hills behind."
} as const

const SPA_PHOTO = {
  circuitSlug: "circuit-de-spa-francorchamps",
  slot: "photo-hero",
  alt: "The pit straight and paddock buildings at Spa-Francorchamps seen from above, with forest behind."
} as const

/** F1 race trip cost 2027. Every figure is from the guide's own copy. */
export const f1RaceTripCost2027Presentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "The three circuits this guide prices",
    caption:
      "Cheapest weekend entry at each official seller. Checked December 20, 2026.",
    venues: [
      {
        photo: {
          circuitSlug: "silverstone-circuit",
          slot: "photo-overview",
          alt: "Fans on a grass bank at Silverstone watching cars on the circuit, with grandstands across the track"
        },
        eyebrow: "Britain",
        title: "Silverstone",
        badge: "General admission £349",
        rows: [],
        href: "/circuits/silverstone-circuit"
      },
      {
        photo: {
          circuitSlug: "circuit-de-spa-francorchamps",
          slot: "photo-overview",
          alt: "Aerial view of Circuit de Spa-Francorchamps winding through the forests and fields of the Ardennes"
        },
        eyebrow: "Belgium",
        title: "Spa-Francorchamps",
        badge: "Bronze area €215",
        rows: [],
        href: "/circuits/circuit-de-spa-francorchamps"
      },
      {
        photo: {
          circuitSlug: "red-bull-ring",
          slot: "photo-overview",
          alt: "The Red Bull Ring's start-finish straight and grandstands seen from the hillside, with mountains behind"
        },
        eyebrow: "Austria",
        title: "Red Bull Ring",
        badge: "General admission €170",
        rows: [],
        href: "/circuits/red-bull-ring"
      }
    ]
  },
  facts: [
    {
      label: "Weekend tickets from",
      value: "€170 · €215 · £349",
      note: "Red Bull Ring, Spa-Francorchamps (Bronze area), Silverstone",
      sources: [
        "€170 at the Red Bull Ring, €215 at Spa-Francorchamps (Bronze area) and £349 at Silverstone"
      ]
    },
    {
      label: "Costs to plan for",
      value: "5",
      note: "Ticket, getting there, somewhere to sleep, getting to the circuit, food and extras",
      sources: ["A Grand Prix weekend is five separate costs"]
    },
    {
      label: "Worked examples",
      value: "£578 · €377.50",
      note: "Silverstone and Spa-Francorchamps, three listed lines each",
      sources: [
        "Subtotal for the three listed lines | £578",
        "Subtotal for the three listed lines | €377.50"
      ]
    },
    {
      label: "Suggested buffer",
      value: "About 10 per cent",
      note: "Our own planning suggestion, not an official figure",
      sources: [
        "About 10 per cent of your subtotal is our own planning suggestion, not an official figure"
      ]
    },
    {
      label: "Prices checked",
      value: "December 20, 2026",
      note: "Each price is for the 2027 race",
      sources: ["Checked December 20, 2026", "Each is for the 2027 race"]
    }
  ],
  afterHeading: {
    "at-a-glance": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "A Grand Prix weekend is five separate costs: the ticket, getting there, somewhere to sleep, getting to the circuit, and food and extras. This guide shows a price only where an official seller or circuit publishes it."
      }
    ],
    "ticket-prices-from-official-sellers": [
      {
        type: "cards",
        title: "Weekend ticket tiers",
        columns: 3,
        cards: [
          {
            eyebrow: "Cheapest weekend entry",
            title: "General admission",
            rows: [
              { label: "Red Bull Ring", value: "€170" },
              { label: "Spa-Francorchamps, Bronze area", value: "€215" },
              { label: "Silverstone, Friday–Sunday", value: "£349" }
            ],
            note: "The official F1 ticket store lists a three-day general admission pass for Silverstone at £490, with no tickets available, checked December 20, 2026."
          },
          {
            eyebrow: "Cheapest weekend reserved seat listed",
            title: "Reserved seat",
            rows: [
              { label: "Red Bull Ring, T 10", value: "€435" },
              { label: "Spa-Francorchamps, Silver 5", value: "€365" },
              { label: "Silverstone, Stirling A, uncovered", value: "£635" }
            ],
            note: "The Silverstone figure is from the official F1 ticket store. Hamilton Straight A, the dearest stand on that page at £1,161, is sold out. Both checked December 20, 2026."
          },
          {
            eyebrow: "Silverstone, for scale",
            title: "Hospitality",
            rows: [
              {
                label: "Friday to Sunday, per guest including VAT",
                value: "From £2,109"
              }
            ],
            note: "Food and soft and alcoholic drinks are included (November 28, 2026)."
          }
        ]
      },
      {
        type: "bars",
        title: "How the ticket tiers stack up at each circuit",
        caption:
          "Weekend prices from the table below. Bars are scaled within each circuit, because the currencies differ.",
        groups: [
          {
            title: "Britain, Silverstone (£)",
            bars: [
              {
                label: "General admission",
                value: 349,
                display: "£349"
              },
              {
                label: "General admission, F1 ticket store",
                value: 490,
                display: "£490"
              },
              { label: "Reserved seat", value: 635, display: "£635" },
              {
                label: "Hospitality, from",
                value: 2109,
                display: "£2,109",
                emphasis: true
              }
            ]
          },
          {
            title: "Austria, Red Bull Ring (€)",
            bars: [
              { label: "General admission", value: 170, display: "€170" },
              { label: "Reserved seat", value: 435, display: "€435" }
            ]
          },
          {
            title: "Belgium, Spa-Francorchamps (€)",
            bars: [
              { label: "Bronze area", value: 215, display: "€215" },
              { label: "Silver 5", value: 365, display: "€365" }
            ]
          }
        ]
      }
    ],
    "sleeping-and-getting-to-the-circuit": [
      {
        type: "cards",
        title: "Camping and getting to the circuit, by race",
        columns: 3,
        cards: [
          {
            title: "Silverstone",
            photo: SILVERSTONE_PHOTO,
            rows: [
              {
                label: "Camping, four nights",
                value: "£410 for up to two adults"
              },
              {
                label: "Station shuttle",
                value: "£8 per person, per day, return"
              },
              {
                label: "Park and Ride",
                value:
                  "£8 per person, per day, return, plus a £10 pass for each vehicle"
              }
            ],
            note: "Shuttle fares are for bookings made before March 31, 2027. Checked December 20, 2026."
          },
          {
            title: "Spa-Francorchamps",
            photo: SPA_PHOTO,
            rows: [
              {
                label: "Camping, weekend",
                value:
                  "Green Zone 40 m² pitch from €325 for two people; Yellow Zone €375 for three, €425 for four, €475 for five"
              },
              { label: "Car park", value: "€25 a day" },
              { label: "Park and Ride", value: "€0 a day" }
            ],
            note: "Camping prices checked December 20, 2026."
          },
          {
            title: "Red Bull Ring",
            photo: RED_BULL_RING_PHOTO,
            rows: [
              {
                label: "Camping, four nights",
                value: "From €271 for two people (Grey, without electricity)"
              },
              { label: "Visitor parking", value: "Free" },
              {
                label: "Shuttle",
                value: "2027 fares only shown inside the booking flow"
              }
            ],
            note: "Camping is for Thursday, July 8 to Monday, July 12, 2027. Checked December 20, 2026."
          }
        ]
      }
    ],
    "two-totals-built-from-the-listed-prices": [
      {
        type: "stack",
        title: "Where the example subtotals go",
        caption:
          "Each bar shows a line's share of the subtotal. Flights or trains, food and extras aren't included.",
        examples: [
          {
            title: "Silverstone, one adult, camping, station shuttle",
            lines: [
              {
                label: "General admission, Friday–Sunday",
                value: 349,
                display: "£349"
              },
              {
                label: "Woodcote Fields pitch, shared by two",
                value: 205,
                display: "£205"
              },
              {
                label: "Station shuttle, three days",
                value: 24,
                display: "£24"
              }
            ],
            totalLabel: "Subtotal for the three listed lines",
            totalDisplay: "£578",
            note: "2027, £, December 20, 2026."
          },
          {
            title: "Spa-Francorchamps, one adult, camping with a shared pitch",
            lines: [
              {
                label: "Bronze area, three days",
                value: 215,
                display: "€215"
              },
              {
                label: "Camping, 40 m² pitch shared by two",
                value: 162.5,
                display: "€162.50"
              },
              { label: "Park and Ride", value: 0, display: "€0" }
            ],
            totalLabel: "Subtotal for the three listed lines",
            totalDisplay: "€377.50",
            note: "2027, €, December 20, 2026."
          }
        ]
      }
    ],
    "does-the-ticket-price-change": [
      {
        type: "callout",
        tone: "note",
        title: "Once you have bought",
        text: "Once you have an order confirmation, the price in it won't be increased. You also aren't entitled to a refund or adjustment if the same ticket later costs less."
      }
    ]
  }
}
