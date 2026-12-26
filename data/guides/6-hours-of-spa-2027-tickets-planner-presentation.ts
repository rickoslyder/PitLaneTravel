import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * 6 Hours of Spa-Francorchamps 2027 tickets. Every figure is from the guide's
 * own copy: the Ticketmaster Belgium event page and the FIA WEC race and
 * hospitality pages, as cited there.
 */
export const spa2027TicketsPlannerPresentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: "circuit-de-spa-francorchamps",
      alt: "Aerial view of the Spa-Francorchamps paddock and pit buildings, with the track climbing towards Eau Rouge between grass banks and forest"
    },
    caption:
      "The paddock and pit buildings at Spa-Francorchamps, with the track climbing towards Eau Rouge."
  },
  facts: [
    {
      label: "Dates",
      value: "May 13–15, 2027",
      note: "Thursday to Saturday. The race is on Saturday",
      sources: ["Thursday, May 13 to Saturday, May 15, 2027"]
    },
    {
      label: "Start",
      value: "14:00 local",
      note: "Saturday, May 15: 13:00 in the UK",
      sources: [
        "Saturday, May 15 at 14:00 local time, which is 13:00 in the UK"
      ]
    },
    {
      label: "Tickets from",
      value: "€40",
      note: "Thursday and Friday. Saturday €55, weekend €65",
      sources: [
        "Thursday and Friday together from €40",
        "€55 for Saturday race day",
        "€65 for the whole weekend"
      ]
    },
    {
      label: "Official seller",
      value: "Ticketmaster",
      note: "Ticketmaster Belgium, the official and exclusive online seller",
      sources: [
        "Ticketmaster Belgium, the official seller",
        "the official and exclusive online ticket partner for the race"
      ]
    },
    {
      label: "Not in the ticket",
      value: "Paid extras",
      note: "Paddock, pit walk, parking and camping",
      sources: [
        "the paddock, pit walk, parking and camping are all paid extras"
      ]
    }
  ],
  afterHeading: {
    "the-6-hours-of-spa-weekend-at-a-glance": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "For a first visit, Saturday is the safe single day. The weekend ticket is the better value if you can be there from Thursday, because it costs €10 more than Saturday alone."
      }
    ],
    "which-6-hours-of-spa-ticket-to-buy": [
      {
        type: "bars",
        title: "What you pay, with and without the paddock",
        caption:
          "Prices include service costs, as the seller lists them. Checked December 13, 2026.",
        groups: [
          {
            title: "General admission",
            bars: [
              {
                label: "Thursday and Friday",
                value: 40,
                display: "from €40"
              },
              { label: "Saturday", value: 55, display: "€55" },
              {
                label: "Weekend, 3 days",
                value: 65,
                display: "€65",
                emphasis: true
              }
            ]
          },
          {
            title: "General admission plus paddock",
            bars: [
              { label: "Saturday", value: 80, display: "€80" },
              { label: "Weekend, 3 days", value: 100, display: "€100" }
            ]
          }
        ]
      },
      {
        type: "cards",
        title: "What the circuit looks like from the stands",
        columns: 2,
        cards: [
          {
            title: "A grandstand at the top of Raidillon",
            eyebrow: "Grandstand",
            photo: {
              circuitSlug: "circuit-de-spa-francorchamps",
              slot: "photo-stand-gold-3-eau-rouge-raidillon",
              alt: "The view from the stand at the top of Raidillon down into Eau Rouge and up the hill"
            },
            rows: [],
            note: "A general admission ticket gives you the viewing areas, all open grandstands and the Fan Zone."
          },
          {
            title: "The covered grandstand opposite the pit lane",
            eyebrow: "Grandstand",
            photo: {
              circuitSlug: "circuit-de-spa-francorchamps",
              slot: "photo-stand-gold-1-pit-straight",
              alt: "The covered Gold 1 grandstand opposite the pit lane at Spa-Francorchamps, full of fans, with crowds on the Raidillon hillside behind"
            },
            rows: [],
            note: "The paddock, behind the garages, is a paid extra. Paddock access is an add-on."
          }
        ]
      }
    ],
    "what-the-paddock-and-the-pit-walk-add": [
      {
        type: "cards",
        title: "Two add-ons, two places",
        columns: 2,
        cards: [
          {
            title: "Paddock access",
            eyebrow: "Behind the garages",
            rows: [
              { label: "Friday", value: "€10" },
              { label: "Saturday", value: "€25" },
              { label: "Weekend", value: "€35" }
            ],
            note: "Not included in general admission."
          },
          {
            title: "Pit walk and autograph session",
            eyebrow: "In the pit lane",
            rows: [
              { label: "Add-on", value: "€20" },
              {
                label: "Children",
                value: "Every child still needs a ticket"
              }
            ],
            note: "On the circuit's page for the 2026 race, the Saturday pit walk had sold out, so check availability early."
          }
        ]
      }
    ],
    "rules-that-catch-people-out": [
      {
        type: "cards",
        title: "Three rules to know before you pay",
        columns: 3,
        cards: [
          {
            title: "Children",
            rows: [
              {
                label: "Aged 12 and under",
                value: "Free access that matches their adult's ticket"
              },
              { label: "Pit walk", value: "Every child still needs a ticket" }
            ]
          },
          {
            title: "Reduced mobility",
            rows: [
              {
                label: "Free",
                value:
                  "General admission and paddock for the person with reduced mobility"
              },
              { label: "Companion", value: "Pays" },
              { label: "Pit walk", value: "Needs its own ticket" }
            ]
          },
          {
            title: "Resale",
            rows: [
              {
                label: "Buy from",
                value: "Ticketmaster Belgium or its official resale"
              },
              {
                label: "The risk",
                value:
                  "Other resale and auction sites can charge more and may sell invalid tickets"
              }
            ]
          }
        ]
      }
    ],
    "fia-wec-hospitality-le-mans-spirit-club": [
      {
        type: "bars",
        title: "Le Mans Spirit Club prices, phase by phase",
        caption:
          "Prices in euros, per package, as listed on the FIA WEC hospitality page. Checked December 15, 2026.",
        groups: [
          {
            title: "Weekend Privilege (qualifying and race day)",
            bars: [
              {
                label: "Early bird, to February 13, 2027",
                value: 1760,
                display: "€1,760"
              },
              {
                label: "Standard, to April 24, 2027",
                value: 1920,
                display: "€1,920"
              },
              {
                label: "Last minute, to May 8, 2027",
                value: 2080,
                display: "€2,080"
              }
            ]
          },
          {
            title: "Ultimate Race Day (Saturday)",
            bars: [
              {
                label: "Early bird, to February 13, 2027",
                value: 1100,
                display: "€1,100"
              },
              {
                label: "Standard, to April 24, 2027",
                value: 1200,
                display: "€1,200"
              },
              {
                label: "Last minute, to May 8, 2027",
                value: 1300,
                display: "€1,300"
              }
            ]
          },
          {
            title: "Legend Qualifying (Friday)",
            bars: [
              {
                label: "Early bird, to February 13, 2027",
                value: 770,
                display: "€770"
              },
              {
                label: "Standard, to April 24, 2027",
                value: 840,
                display: "€840"
              },
              {
                label: "Last minute, to May 8, 2027",
                value: 910,
                display: "€910"
              }
            ]
          }
        ]
      }
    ],
    "getting-there-from-the-uk": [
      {
        type: "cards",
        title: "Three routes to price, and the station",
        columns: 2,
        cards: [
          {
            title: "Verviers, the nearest station",
            eyebrow: "By train",
            photo: {
              circuitSlug: "circuit-de-spa-francorchamps",
              slot: "photo-getting-there",
              alt: "The stone front of Verviers-Central station, with its clock tower and a bus outside"
            },
            rows: [
              {
                label: "Route",
                value:
                  "Eurostar to Brussels, then a Belgian train towards Verviers"
              },
              {
                label: "Last leg",
                value: "To the circuit, priced separately"
              }
            ]
          },
          {
            title: "By road",
            eyebrow: "By car",
            photo: {
              circuitSlug: "circuit-de-spa-francorchamps",
              slot: "photo-overview",
              alt: "Aerial view of Circuit de Spa-Francorchamps winding through the forests and fields of the Ardennes"
            },
            rows: [
              { label: "Route", value: "Eurotunnel or a ferry, then a drive" },
              {
                label: "Alternative",
                value: "A flight to Liège or Brussels, then a hire car or train"
              }
            ],
            note: "We give no journey times here, because the operators and mapping pages set those on the day."
          }
        ]
      }
    ],
    "a-sample-trip-budget": [
      {
        type: "cards",
        title: "Tickets for two adults",
        columns: 2,
        cards: [
          {
            title: "Saturday",
            rows: [
              { label: "General admission", value: "€110" },
              { label: "General admission + paddock", value: "€160" }
            ]
          },
          {
            title: "Weekend",
            rows: [
              { label: "General admission", value: "€130" },
              { label: "General admission + paddock", value: "€200" }
            ]
          }
        ]
      }
    ],
    "pair-it-with-another-race": [
      {
        type: "timeline",
        title: "Three endurance weekends in a row",
        caption:
          "Dates from the FIA WEC ticketing page, as cited in this guide.",
        stops: [
          {
            when: "April 23–25, 2027",
            what: "Silverstone",
            detail: "Three weeks before Spa"
          },
          {
            when: "May 13–15, 2027",
            what: "Spa-Francorchamps",
            detail: "The 6 Hours of Spa",
            highlight: true
          },
          {
            when: "June 6 and 8–13, 2027",
            what: "Le Mans",
            detail: "Four weeks after Spa"
          }
        ]
      }
    ],
    "plan-it-in-six-steps": [
      {
        type: "steps",
        steps: [
          {
            title: "Pick your days",
            text: "Pick your days from the table above."
          },
          {
            title: "Buy only on Ticketmaster Belgium",
            text: "The official and exclusive online ticket partner for the race."
          },
          {
            title: "Add parking or camping on the same site",
            text: "Parking and camping are separate products."
          },
          {
            title: "Book a room and travel",
            text: "On flexible fares if you can."
          },
          {
            title: "Download the tickets",
            text: "Before you leave a phone signal."
          },
          {
            title: "Check the programme for session times",
            text: "In the weeks before the race."
          }
        ]
      }
    ],
    "parking-and-camping": [
      {
        type: "callout",
        tone: "note",
        title: "Sold separately",
        text: "Parking and camping are separate products. Their 2027 prices and access times are on those product pages, not in the entry price."
      }
    ]
  }
}
