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

/** Which day to go to an F1 race. Every figure is from the guide's own copy. */
export const f1WhichDayToGoPresentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "The three July weekends, at a glance",
    caption:
      "Adult general admission or the organiser's nearest equivalent. Checked December 7, 2026.",
    venues: [
      {
        photo: {
          circuitSlug: "silverstone-circuit",
          slot: "photo-overview",
          alt: "Fans on a grass bank at Silverstone watching cars on the circuit, with grandstands across the track"
        },
        eyebrow: "July 2–4, 2027",
        title: "Silverstone",
        badge: "Sprint weekend",
        rows: [
          { label: "Race start", value: "15:00, which is UK time" },
          { label: "Sunday", value: "£289" },
          { label: "Weekend, Friday–Sunday", value: "£349" }
        ],
        href: "/circuits/silverstone-circuit"
      },
      {
        photo: {
          circuitSlug: "red-bull-ring",
          slot: "photo-overview",
          alt: "The Red Bull Ring's start-finish straight and grandstands seen from the hillside, with mountains behind"
        },
        eyebrow: "July 9–11, 2027",
        title: "Red Bull Ring",
        badge: "Standard weekend",
        rows: [
          { label: "Race start", value: "15:00 local (14:00 in the UK)" },
          { label: "Sunday", value: "€155" },
          { label: "Weekend", value: "€170" }
        ],
        href: "/circuits/red-bull-ring"
      },
      {
        photo: {
          circuitSlug: "circuit-de-spa-francorchamps",
          slot: "photo-overview",
          alt: "Aerial view of Circuit de Spa-Francorchamps winding through the forests and fields of the Ardennes"
        },
        eyebrow: "July 23–25, 2027",
        title: "Spa-Francorchamps",
        badge: "Standard weekend",
        rows: [
          { label: "Race start", value: "15:00 local (14:00 in the UK)" },
          { label: "Sunday", value: "€190" },
          { label: "Weekend", value: "€215" }
        ],
        href: "/circuits/circuit-de-spa-francorchamps"
      }
    ]
  },
  facts: [
    {
      label: "Best single day",
      value: "Sunday",
      note: "The Grand Prix",
      sources: ["go on Sunday: that's the Grand Prix"]
    },
    {
      label: "Weekend vs Sunday only",
      value: "€15 to £60 more",
      note: "At the three circuits we checked",
      sources: ["€15 to £60 more than Sunday alone"]
    },
    {
      label: "Sprint weekends in 2027",
      value: "10",
      note: "According to Formula 1",
      sources: ["Formula 1 says there will be 10"]
    },
    {
      label: "Race weekends compared",
      value: "July 2027",
      note: "Silverstone 2–4, Red Bull Ring 9–11, Spa 23–25",
      sources: ["July 2–4, 2027", "July 9–11, 2027", "July 23–25, 2027"]
    },
    {
      label: "Prices checked",
      value: "December 20, 2026",
      note: "Adult general admission or the nearest equivalent",
      sources: [
        "Checked December 20, 2026",
        "Prices are for adult general admission or the organiser's nearest equivalent"
      ]
    }
  ],
  afterHeading: {
    "at-a-glance": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "One day only: Sunday for the race, Saturday for qualifying. Staying the nights anyway: buy the weekend ticket. At the three circuits we checked it costs €15 to £60 more than Sunday alone."
      }
    ],
    "what-happens-on-each-day": [
      {
        type: "days",
        title: "Friday, Saturday and Sunday at a glance",
        days: [
          {
            id: "friday",
            label: "Friday",
            summary: "Practice, and Sprint Qualifying on a Sprint weekend",
            sees: [
              { label: "Standard weekend", value: "Two practice sessions" },
              {
                label: "Sprint weekend",
                value: "Practice 1 and Sprint Qualifying"
              }
            ],
            prices: [
              { label: "Silverstone", value: "£109" },
              { label: "Spa-Francorchamps, Bronze area", value: "€100" },
              { label: "Red Bull Ring", value: "No Friday-only ticket" }
            ],
            note: "Silverstone: under 11s go free on Friday."
          },
          {
            id: "saturday",
            label: "Saturday",
            summary: "Qualifying, and the Sprint on a Sprint weekend",
            sees: [
              {
                label: "Standard weekend",
                value: "Practice 3 and qualifying"
              },
              {
                label: "Sprint weekend",
                value: "The Sprint, then qualifying for the Grand Prix"
              }
            ],
            prices: [
              { label: "Silverstone", value: "£189" },
              { label: "Spa-Francorchamps, Bronze area", value: "€120" },
              { label: "Red Bull Ring", value: "No Saturday-only ticket" }
            ],
            note: "Spa-Francorchamps: Friday and Saturday together were €150."
          },
          {
            id: "sunday",
            label: "Sunday",
            summary: "The Grand Prix",
            sees: [
              { label: "Standard weekend", value: "The race" },
              { label: "Sprint weekend", value: "The race" }
            ],
            prices: [
              { label: "Silverstone", value: "£289" },
              { label: "Spa-Francorchamps, Bronze area", value: "€190" },
              { label: "Red Bull Ring, general admission", value: "€155" }
            ],
            note: "If you can only go for one day, go on Sunday."
          }
        ]
      }
    ],
    "three-circuits-compared": [
      {
        type: "cards",
        title: "The three weekends side by side",
        columns: 3,
        cards: [
          {
            title: "British Grand Prix, Silverstone",
            badge: "Sprint weekend",
            photo: SILVERSTONE_PHOTO,
            rows: [
              { label: "Dates", value: "July 2–4, 2027" },
              { label: "Lap", value: "5.891 km (3.7 miles)" },
              { label: "Race start", value: "15:00, which is UK time" },
              { label: "Sunday", value: "£289" },
              { label: "Weekend, Friday–Sunday", value: "£349" }
            ],
            note: "Silverstone's own event starts a day earlier, on Thursday, July 1, with an opening concert."
          },
          {
            title: "Austrian Grand Prix, Red Bull Ring",
            badge: "Standard weekend",
            photo: RED_BULL_RING_PHOTO,
            rows: [
              { label: "Dates", value: "July 9–11, 2027" },
              { label: "Lap", value: "4.326 km (2.7 miles)" },
              { label: "Race start", value: "15:00 local (14:00 in the UK)" },
              { label: "Sunday", value: "€155" },
              { label: "Weekend", value: "€170" }
            ],
            note: "Sold only as weekend or Sunday tickets. There is no Friday-only or Saturday-only ticket."
          },
          {
            title: "Belgian Grand Prix, Spa-Francorchamps",
            badge: "Standard weekend",
            photo: SPA_PHOTO,
            rows: [
              { label: "Dates", value: "July 23–25, 2027" },
              { label: "Lap", value: "7.004 km (4.4 miles)" },
              { label: "Race start", value: "15:00 local (14:00 in the UK)" },
              { label: "Sunday", value: "€190" },
              { label: "Weekend", value: "€215" }
            ],
            note: "Bronze area prices. The shop adds a €20 administration fee to the first order, except for gift cards and car parks."
          }
        ]
      }
    ],
    "british-grand-prix-silverstone-july-24-2027-sprint-weekend": [
      {
        type: "days",
        title: "Silverstone: session times and single-day prices",
        days: [
          {
            id: "silverstone-friday",
            label: "Friday, July 2",
            summary: "Practice 1 and Sprint Qualifying",
            sees: [
              { label: "Practice 1", value: "12:30–13:30" },
              { label: "Sprint Qualifying", value: "16:30–17:14" }
            ],
            prices: [{ label: "General admission", value: "£109" }],
            note: "Under 11s go free on Friday."
          },
          {
            id: "silverstone-saturday",
            label: "Saturday, July 3",
            summary: "The Sprint, then qualifying",
            sees: [
              { label: "The Sprint", value: "12:00–13:00" },
              { label: "Qualifying", value: "16:00–17:00" }
            ],
            prices: [{ label: "General admission", value: "£189" }]
          },
          {
            id: "silverstone-sunday",
            label: "Sunday, July 4",
            summary: "The Grand Prix",
            sees: [{ label: "The race", value: "15:00" }],
            prices: [{ label: "General admission", value: "£289" }],
            note: "Times are local time at Silverstone, which is UK time."
          }
        ]
      }
    ],
    "austrian-grand-prix-red-bull-ring-july-911-2027-standard-weekend": [
      {
        type: "days",
        title: "Red Bull Ring: session times",
        days: [
          {
            id: "austria-friday",
            label: "Friday, July 9",
            summary: "Practice 1 and 2",
            sees: [
              { label: "Practice 1", value: "13:30–14:30" },
              { label: "Practice 2", value: "17:00–18:00" }
            ],
            prices: [{ label: "Red Bull Ring", value: "No Friday-only ticket" }]
          },
          {
            id: "austria-saturday",
            label: "Saturday, July 10",
            summary: "Practice 3 and qualifying",
            sees: [
              { label: "Practice 3", value: "12:30–13:30" },
              { label: "Qualifying", value: "16:00–17:00" }
            ],
            prices: [
              { label: "Red Bull Ring", value: "No Saturday-only ticket" }
            ]
          },
          {
            id: "austria-sunday",
            label: "Sunday, July 11",
            summary: "The Grand Prix",
            sees: [
              { label: "The race", value: "15:00 local (14:00 in the UK)" }
            ],
            prices: [
              { label: "Red Bull Ring, general admission", value: "€155" }
            ],
            note: "Times are local time in Austria, one hour ahead of the UK."
          }
        ]
      }
    ],
    "belgian-grand-prix-spa-francorchamps-july-2325-2027-standard-weekend": [
      {
        type: "days",
        title: "Spa-Francorchamps: session times and single-day prices",
        days: [
          {
            id: "spa-friday",
            label: "Friday, July 23",
            summary: "Practice 1 and 2",
            sees: [
              { label: "Practice 1", value: "13:30–14:30" },
              { label: "Practice 2", value: "17:00–18:00" }
            ],
            prices: [{ label: "Spa-Francorchamps, Bronze area", value: "€100" }]
          },
          {
            id: "spa-saturday",
            label: "Saturday, July 24",
            summary: "Practice 3 and qualifying",
            sees: [
              { label: "Practice 3", value: "12:30–13:30" },
              { label: "Qualifying", value: "16:00–17:00" }
            ],
            prices: [{ label: "Spa-Francorchamps, Bronze area", value: "€120" }]
          },
          {
            id: "spa-sunday",
            label: "Sunday, July 25",
            summary: "The Grand Prix",
            sees: [
              { label: "The race", value: "15:00 local (14:00 in the UK)" }
            ],
            prices: [
              { label: "Spa-Francorchamps, Bronze area", value: "€190" }
            ],
            note: "Times are local time in Belgium, one hour ahead of the UK."
          }
        ]
      }
    ],
    "what-each-day-costs-three-examples": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "All three charge only slightly more for the weekend than for Sunday: €15 more in Austria, £60 more at Silverstone and €25 more at Spa."
      },
      {
        type: "bars",
        title: "Sunday against the weekend ticket",
        caption:
          "Prices are for adult general admission or the organiser's nearest equivalent. Checked December 20, 2026. Bars are scaled within each circuit.",
        groups: [
          {
            title: "Austria, Red Bull Ring, general admission",
            bars: [
              { label: "Sunday", value: 155, display: "€155" },
              { label: "Weekend, 3 days", value: 170, display: "€170" },
              {
                label: "Weekend, per day",
                value: 56.67,
                display: "€56.67",
                emphasis: true
              }
            ]
          },
          {
            title: "Britain, Silverstone, general admission",
            bars: [
              { label: "Sunday", value: 289, display: "£289" },
              { label: "Weekend, 3 days", value: 349, display: "£349" },
              {
                label: "Weekend, per day",
                value: 116.33,
                display: "£116.33",
                emphasis: true
              }
            ]
          },
          {
            title: "Belgium, Spa-Francorchamps, Bronze area",
            bars: [
              { label: "Sunday", value: 190, display: "€190" },
              { label: "Weekend, 3 days", value: 215, display: "€215" },
              {
                label: "Weekend, per day",
                value: 71.67,
                display: "€71.67",
                emphasis: true
              }
            ]
          }
        ]
      }
    ],
    "rules-that-matter-once-youve-bought": [
      {
        type: "callout",
        tone: "note",
        title: "Before you pick a day",
        text: "Once an order is confirmed, tickets can't be cancelled, exchanged or refunded, except as the terms set out or where the law gives you a right. That includes swapping to a different day."
      }
    ]
  }
}
