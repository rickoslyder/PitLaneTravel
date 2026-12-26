import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * 24 Hours of Le Mans 2027 first-timer guide. Every figure is from the
 * guide's own copy: ACO ticket, campsite and car park pages and the ACO
 * schedule, as cited there.
 */
export const leMans2027FirstTimerPresentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: "circuit-de-la-sarthe",
      alt: "Light trails tracing an S-bend at the Circuit de la Sarthe during the 24 Hours of Le Mans at night"
    },
    caption:
      "Light trails round the esses of the Circuit de la Sarthe during the 24 Hours of Le Mans at night."
  },
  facts: [
    {
      label: "Race",
      value: "June 12–13, 2027",
      note: "The 95th 24 Hours of Le Mans",
      sources: ["Saturday, June 12 to Sunday, June 13, 2027"]
    },
    {
      label: "Start",
      value: "16:00 local",
      note: "Saturday, June 12: 15:00 in the UK",
      sources: [
        "Saturday, June 12 at 16:00 local time in France (15:00 in the UK)"
      ]
    },
    {
      label: "Tickets from",
      value: "€77",
      note: "Sunday only. Weekend €112, full week €126",
      sources: [
        "Entry for Sunday only, €77",
        "Race weekend, €112",
        "Full week, €126"
      ]
    },
    {
      label: "Camping",
      value: "€88 to €184",
      note: "A pitch for the week, fully booked on the ACO's page",
      sources: [
        "€88 to €184 a pitch for the week",
        "Marked fully booked on the ACO's campsite page"
      ]
    },
    {
      label: "If you can't go",
      value: "No refunds",
      note: "Transfer a ticket, or use the official resale",
      sources: [
        "Tickets aren't refundable",
        "sell it on the ACO's official resale platform"
      ]
    }
  ],
  afterHeading: {
    "at-a-glance": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Sort out three things in this order: your ticket, where you'll sleep, and how you'll get there and home."
      }
    ],
    "race-week-at-a-glance": [
      {
        type: "timeline",
        title: "Race week, stop by stop",
        caption:
          "The ACO's programme for 2027, in local time in France. Session times that are not listed yet are left out.",
        stops: [
          {
            when: "Sunday, June 6",
            what: "Test Day",
            detail: "Including the Ligier European Series"
          },
          {
            when: "Tuesday, June 8",
            what: "Pit Stop Challenge and the autograph session"
          },
          {
            when: "Wednesday, June 9",
            what: "Support races, free practice and Hyperpole qualifying",
            detail: "Concert 20:00–23:30"
          },
          {
            when: "Thursday, June 10",
            what: "Hyperpole",
            detail: "20:00–21:55, then free practice 23:00–00:00"
          },
          {
            when: "Friday, June 11",
            what: "Fans on track and the Drivers' Parade",
            detail: "On track 15:30–19:00. Parade 16:00–19:00"
          },
          {
            when: "Saturday, June 12",
            what: "The 24 Hours begins at 16:00",
            detail: "Concert 20:00–23:30",
            highlight: true
          },
          {
            when: "Sunday, June 13",
            what: "Chequered flag 16:00",
            detail: "Podium 16:10"
          }
        ]
      }
    ],
    "saturday-june-12-2027": [
      {
        type: "timeline",
        title: "Race day, hour by hour",
        caption: "The ACO's timeline for race day, in local time in France.",
        stops: [
          {
            when: "12:00–12:15",
            what: "Warm-up",
            detail: "The 62 cars on track"
          },
          { when: "13:35–15:00", what: "Gridwalk" },
          { when: "15:00–15:45", what: "Official start ceremony" },
          {
            when: "16:00",
            what: "Start of the 95th race",
            highlight: true
          },
          { when: "20:00–23:30", what: "Concert" },
          { when: "23:55–00:30", what: "The 24 Hours of Le Mans show" }
        ]
      }
    ],
    "choose-your-ticket": [
      {
        type: "bars",
        title: "What each entry ticket costs",
        caption:
          "Prices in euros, as shown on the ACO ticket pages, checked December 7, 2026. Bars are scaled to the full week price. A grandstand pack (entry plus a reserved seat for the race) is from €205.",
        groups: [
          {
            title: "Entry tickets",
            bars: [
              {
                label: "Full week, Sunday, June 6 to Sunday, June 13",
                value: 126,
                display: "€126"
              },
              {
                label: "Race weekend, Saturday, June 12 and Sunday, June 13",
                value: 112,
                display: "€112",
                emphasis: true
              },
              { label: "Race day, Sunday, June 13", value: 77, display: "€77" },
              { label: "Practice entry, 2 days", value: 71, display: "€71" },
              { label: "Practice entry, Thursday", value: 57, display: "€57" },
              { label: "Practice entry, Wednesday", value: 47, display: "€47" },
              { label: "Test Day", value: 33, display: "€33" }
            ]
          }
        ]
      }
    ],
    "where-to-sleep": [
      {
        type: "cards",
        title: "Camping by pitch, 2027 week prices",
        columns: 2,
        cards: [
          {
            title: "20 m², tent only",
            rows: [
              { label: "Price for the week", value: "€88" },
              { label: "Where", value: "Hippodrome, Prairie" }
            ],
            note: "Prairie takes no vehicles."
          },
          {
            title: "35 m²",
            rows: [
              { label: "Price for the week", value: "€94" },
              {
                label: "Where",
                value:
                  "Arnage, Beauséjour, Clos Fleuri, Mulsanne, Nürburgring, Prairie, Prairie Camping-Car, Hippodrome"
              }
            ],
            note: "Track views are listed for Arnage, Beauséjour and Mulsanne."
          },
          {
            title: "Houx Annexe, 35 m² numbered",
            rows: [{ label: "Price for the week", value: "€115" }]
          },
          {
            title: "Houx and Épinettes, 35 m²",
            rows: [
              { label: "Price for the week", value: "€184" },
              { label: "Numbered", value: "Houx" }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "Before you plan to camp",
        text: "The ACO's accommodation page said on December 7, 2026 that the campsites are fully booked, and pointed people to the official resale platform."
      }
    ],
    "rules-that-catch-people-out": [
      {
        type: "cards",
        title: "The rules on one card each",
        columns: 3,
        cards: [
          {
            title: "Refunds",
            rows: [
              { label: "Rule", value: "Ticket purchases can't be refunded" },
              { label: "Cooling-off", value: "The 14-day period doesn't apply" }
            ]
          },
          {
            title: "Transfers",
            rows: [
              {
                label: "Rule",
                value: "You can transfer a ticket to another person"
              },
              { label: "Resale price", value: "Not more than its face value" }
            ]
          },
          {
            title: "Resale",
            rows: [
              { label: "Rule", value: "Only on the ACO's official platform" },
              { label: "Who lists", value: "Only the original buyer" },
              { label: "Fees", value: "No extra fees" }
            ]
          },
          {
            title: "Children",
            rows: [
              {
                label: "Race day",
                value: "Admission only is free for under 16s with an adult"
              },
              {
                label: "Limit",
                value: "Up to four children under 16 an adult"
              },
              { label: "Grandstands", value: "Under 8s free on an adult's lap" }
            ]
          },
          {
            title: "Pets",
            rows: [
              {
                label: "Rule",
                value: "Only service dogs within the circuit area"
              },
              { label: "Checked", value: "November 28, 2026" }
            ]
          },
          {
            title: "Tickets per buyer",
            rows: [
              {
                label: "Limit",
                value: "Four Week, Weekend or Paddock Gridwalk tickets a buyer"
              }
            ]
          }
        ]
      }
    ]
  }
}
