import type { GuidePresentation } from "@/lib/guide-presentation"

const PHOENIX = "phoenix-raceway"

/**
 * IndyCar at Phoenix 2027 (the Würth 250). Every figure is from the guide's
 * own copy: Phoenix Raceway's event, parking and family pages and IndyCar's
 * race announcement, as cited there.
 */
export const indycarPhoenix2027PlannerPresentation: GuidePresentation = {
  hero: {
    kind: "venue",
    photo: {
      circuitSlug: PHOENIX,
      indycarSlot: "hero",
      alt: "Phoenix Raceway's oval seen from a hillside, with the infield and desert mountains behind"
    }
  },
  facts: [
    {
      label: "Race",
      value: "March 13, 2027",
      note: "Saturday. The Würth 250, round 2 of 18",
      sources: [
        "Saturday, March 13, 2027",
        "round 2 of the 18-race IndyCar season"
      ]
    },
    {
      label: "Circuit",
      value: "1.6 km (1 mile)",
      note: "An oval in Avondale, Arizona",
      sources: ["a 1.6 km (1 mile) oval in Avondale, Arizona"]
    },
    {
      label: "A Saturday ticket",
      value: "Two races",
      note: "IndyCar, and the NASCAR O'Reilly Auto Parts Series GOVX 200",
      sources: [
        "A Saturday ticket covers both the IndyCar race and the NASCAR O'Reilly Auto Parts Series GOVX 200"
      ]
    },
    {
      label: "Two-day ticket",
      value: "From US$89",
      note: "A holiday offer, valid December 1, 2026 to January 4, 2027",
      sources: ["from US$89, valid December 1, 2026 to January 4, 2027"]
    },
    {
      label: "Parking",
      value: "Free general parking",
      note: "Listed as free, with a tram to Gate 3",
      sources: ["General parking is listed as free with a tram to Gate 3"]
    }
  ],
  afterHeading: {
    "the-race-at-a-glance": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "A Saturday ticket covers both the IndyCar race and the NASCAR O'Reilly Auto Parts Series GOVX 200, and a two-day ticket adds Sunday's NASCAR Cup race."
      },
      {
        type: "timeline",
        title: "The Desert Double with NASCAR",
        caption:
          "The weekend of March 12–14, 2027, as the track sets it out. The IndyCar race starts at 7:00 PM at the track (9:00 PM Eastern) on Saturday, as IndyCar announced on December 15, 2026; NASCAR's start times are not announced yet.",
        stops: [
          {
            when: "Friday, March 12",
            what: "ARCA Menards Series race"
          },
          {
            when: "Saturday, March 13",
            what: "The IndyCar Würth 250 and the NASCAR O'Reilly Auto Parts Series GOVX 200",
            detail: "One Saturday ticket covers both",
            highlight: true
          },
          {
            when: "Sunday, March 14",
            what: "NASCAR Cup Series Straight Talk 500",
            detail: "IndyCar is not on Sunday"
          }
        ]
      }
    ],
    "which-ticket-saturday-only-or-the-two-day-ticket": [
      {
        type: "cards",
        title: "Three ways in",
        columns: 3,
        cards: [
          {
            title: "Saturday only",
            badge: "Price not yet announced",
            eyebrow: "IndyCar and NASCAR",
            photo: {
              circuitSlug: PHOENIX,
              indycarSlot: "getting-there",
              alt: "Fans walking along the paved concourse towards the tall grandstand at Phoenix Raceway"
            },
            rows: [
              {
                label: "Covers",
                value: "NASCAR O'Reilly GOVX 200 and IndyCar Würth 250"
              },
              {
                label: "Good for",
                value:
                  "First-timers who want IndyCar plus a second series for one day"
              },
              {
                label: "IndyCar start",
                value: "7:00 PM at the track (9:00 PM Eastern)"
              }
            ]
          },
          {
            title: "Two-day ticket",
            badge: "From US$89",
            eyebrow: "All three races",
            photo: {
              circuitSlug: PHOENIX,
              indycarSlot: "overview",
              alt: "The Phoenix Raceway oval and infield seen from Monument Hill, with mountains beyond"
            },
            rows: [
              {
                label: "Covers",
                value:
                  "Saturday's two races plus Sunday's NASCAR Cup Straight Talk 500"
              },
              {
                label: "Price",
                value:
                  "From US$89 as a holiday offer, valid December 1, 2026 to January 4, 2027"
              },
              {
                label: "Checkout",
                value: "Confirm the price at checkout"
              }
            ]
          },
          {
            title: "Sunday only",
            eyebrow: "NASCAR Cup race only",
            rows: [
              { label: "IndyCar", value: "IndyCar is not on Sunday" },
              {
                label: "Good for",
                value: "Not an IndyCar ticket"
              }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "Buy from the track",
        text: "Buy only from phoenixraceway.com or the ticket office on 866-408-7223. Tickets bought elsewhere are not covered by the track's Weather Protection Program."
      }
    ],
    "phoenix-raceway-parking-and-getting-in": [
      {
        type: "cards",
        title: "Where to park, and where to meet a ride",
        columns: 2,
        cards: [
          {
            title: "Free general parking",
            eyebrow: "Entries J, K, L and M",
            badge: "Listed as free",
            rows: [
              { label: "Lots", value: "Blue 2–6 and Yellow 6" },
              { label: "To the gate", value: "A tram to Gate 3" },
              { label: "Good for", value: "Budget visitors who arrive early" }
            ],
            note: "Availability varies by event."
          },
          {
            title: "Pass parking",
            eyebrow: "Entries F, G and E",
            rows: [
              {
                label: "What it is",
                value: "Closer lots. A pass is required."
              },
              { label: "Price", value: "March prices not yet announced" },
              {
                label: "Good for",
                value: "Families, mobility needs, short walks"
              }
            ]
          },
          {
            title: "Rideshare, taxi and bus",
            eyebrow: "Entry E, the Purple lot",
            rows: [
              {
                label: "Who",
                value:
                  "Uber, Lyft, taxis, limos and buses pick up and drop off at Entry E"
              },
              { label: "Where", value: "Off Jimmie Johnson Drive" }
            ]
          },
          {
            title: "Accessible parking",
            eyebrow: "Exit 131, Avondale Boulevard",
            rows: [
              {
                label: "What you need",
                value: "A state-issued plate or placard"
              },
              { label: "Spaces", value: "First come, first served" },
              {
                label: "Questions",
                value: "Call the ticket office on 866-408-7223"
              }
            ]
          }
        ]
      },
      {
        type: "cards",
        title: "Which exit",
        columns: 2,
        cards: [
          {
            title: "From I-10, I-17, Loop 101 or Loop 303",
            rows: [
              {
                label: "General parking",
                value:
                  "Exit 126 (Estrella Parkway) or Exit 128 (Litchfield Road)"
              },
              {
                label: "Pass and accessible parking",
                value: "Exit 131 (Avondale Boulevard)"
              }
            ]
          },
          {
            title: "From Loop 202 north",
            rows: [
              { label: "General parking", value: "Exit 76 (Buckeye Road)" },
              {
                label: "Pass and accessible parking",
                value: "Exit 73 (Broadway Road)"
              }
            ]
          }
        ]
      }
    ],
    "what-to-bring-and-what-to-leave-at-home": [
      {
        type: "checklist",
        title: "Grandstand rules",
        groups: [
          {
            heading: "Allowed",
            tone: "yes",
            items: [
              "Two bags per person, each up to 18 x 18 x 14 inches",
              "One soft-sided cooler per person, up to 14 x 14 x 14 inches, with sealed food and ice",
              "Sunscreen"
            ]
          },
          {
            heading: "Not allowed",
            tone: "no",
            items: [
              "Glass and alcohol",
              "Foam or hard coolers",
              "Collapsible chairs",
              "Wagons",
              "Drones"
            ]
          },
          {
            heading: "Our suggestions",
            tone: "note",
            items: ["Ear protection", "Sun protection"]
          }
        ]
      }
    ],
    "planning-from-the-uk": [
      {
        type: "callout",
        tone: "note",
        title: "Times",
        text: "Arizona stays on Mountain Standard Time all year, so the track's times are local times. The Würth 250 starts at 7:00 PM at the track, which is 2:00 AM on Sunday, March 14 in the UK."
      }
    ]
  }
}
