import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * MotoGP 2027 for first-timers. Every figure is from the guide's own copy:
 * MotoGP's calendar announcement, format note, start times release, ticket
 * store, Premier packages page and planning page, and the circuits' pages, as
 * cited there.
 */
export const motogp2027FirstTimerPresentation: GuidePresentation = {
  hero: {
    kind: "venues",
    title: "Six rounds to shortlist",
    caption:
      "Dates on the official MotoGP calendar as of November 28, 2026. Read the circuit's own ticket terms before you pay.",
    venues: [
      {
        photo: {
          circuitSlug: "silverstone-circuit",
          alt: "The Wing pit building at Silverstone, with a red Formula 1 car passing on the pit straight"
        },
        eyebrow: "Great Britain",
        title: "Silverstone",
        badge: "Least travel from the UK",
        rows: [{ label: "Dates", value: "August 13–15" }],
        href: "/races/grand-prix-of-great-britain-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "circuito-de-jerez-angel-nieto",
          raceSlug: "grand-prix-of-spain-2027-motogp-2027",
          alt: "MotoGP riders racing at the Jerez circuit"
        },
        eyebrow: "Spain",
        title: "Jerez",
        badge: "A camping tradition",
        rows: [{ label: "Dates", value: "May 7–9" }],
        href: "/races/grand-prix-of-spain-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "autodromo-internazionale-del-mugello",
          raceSlug: "grand-prix-of-italy-2027-motogp-2027",
          alt: "MotoGP riders on track at the Mugello circuit"
        },
        eyebrow: "Italy",
        title: "Mugello",
        badge: "A camping tradition",
        rows: [{ label: "Dates", value: "May 28–30" }],
        href: "/races/grand-prix-of-italy-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "chang-international-circuit",
          alt: "View from under a grandstand roof over the empty main straight and infield at Chang International Circuit in Buriram"
        },
        eyebrow: "Season opener",
        title: "Thailand, Buriram",
        badge: "Long haul",
        rows: [
          { label: "Dates", value: "March 5–7" },
          { label: "Circuit", value: "Chang International Circuit" }
        ],
        href: "/races/grand-prix-of-thailand-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "lusail-international-circuit",
          alt: "The illuminated Losail International Circuit title board on the gantry above the empty main straight and grandstand at night"
        },
        eyebrow: "A night race",
        title: "Qatar, Lusail",
        rows: [{ label: "Dates", value: "March 12–14" }],
        href: "/races/grand-prix-of-qatar-2027-motogp-2027"
      },
      {
        photo: {
          circuitSlug: "circuit-de-barcelona-catalunya",
          slot: "photo-hero",
          alt: "The main straight and pit lane at Circuit de Barcelona-Catalunya, with sponsor gantries over the empty track, grandstands on both sides and the timing tower"
        },
        eyebrow: "A city-and-circuit trip",
        title: "Barcelona",
        rows: [
          { label: "Dates", value: "June 11–13" },
          { label: "Clashes with", value: "The 24 Hours of Le Mans" }
        ],
        href: "/races/grand-prix-of-catalunya-2027-motogp-2027"
      }
    ]
  },
  facts: [
    {
      label: "Rounds",
      value: "22",
      note: "From Thailand on March 7 to Valencia on November 28",
      sources: ["22 Grands Prix, starting at Chang International Circuit"]
    },
    {
      label: "What's new",
      value: "850cc bikes",
      note: "Pirelli tyres, and Friday qualifying for the Sprint",
      sources: [
        "New 850cc bikes, and Pirelli as the tyre supplier",
        "A new-look weekend, with a Friday afternoon qualifying session for the Sprint"
      ]
    },
    {
      label: "Opens",
      value: "March 5–7, 2027",
      note: "Chang International Circuit, Buriram, Thailand",
      sources: [
        "starting at Chang International Circuit in Buriram, Thailand, on March 5–7"
      ]
    },
    {
      label: "Finale",
      value: "November 26–28, 2027",
      note: "Circuit Ricardo Tormo, Valencia",
      sources: [
        "finishing at Circuit Ricardo Tormo in Valencia on November 26–28 (race day November 28)"
      ]
    },
    {
      label: "UK round",
      value: "August 13–15, 2027",
      note: "Silverstone: the least travel from the UK",
      sources: ["The British round is at Silverstone on August 13–15, 2027"]
    }
  ],
  afterHeading: {
    "what-changes-in-2027": [
      {
        type: "cards",
        title: "The new era in four cards",
        columns: 2,
        cards: [
          {
            title: "New 850cc bikes",
            eyebrow: "The machines",
            rows: [
              { label: "Engines", value: "New 850cc bikes" },
              { label: "Tyres", value: "Pirelli as the tyre supplier" }
            ]
          },
          {
            title: "A new-look weekend",
            eyebrow: "The format",
            rows: [
              {
                label: "Change",
                value: "A Friday afternoon qualifying session for the Sprint"
              },
              {
                label: "Result",
                value:
                  "The Saturday Sprint and the Sunday Grand Prix have their own grids at every round"
              }
            ]
          },
          {
            title: "22 Grands Prix",
            eyebrow: "The calendar",
            rows: [
              {
                label: "Starts",
                value:
                  "At Chang International Circuit in Buriram, Thailand, on March 5–7"
              },
              {
                label: "Finishes",
                value: "At Circuit Ricardo Tormo in Valencia on November 26–28"
              }
            ]
          },
          {
            title: "Two new venues",
            eyebrow: "First time in 2027",
            rows: [
              {
                label: "Argentina",
                value:
                  "Autódromo Oscar y Juan Gálvez, near Buenos Aires, returns for the first time since 1999"
              },
              {
                label: "Australia",
                value: "The new Adelaide Street Circuit"
              }
            ]
          }
        ]
      }
    ],
    "a-motogp-weekend-day-by-day": [
      {
        type: "days",
        title: "A MotoGP weekend, day by day",
        days: [
          {
            id: "friday",
            label: "Friday",
            summary: "Practice, then qualifying for the Sprint",
            sees: [
              { label: "Free Practice 1", value: "45 minutes" },
              { label: "Free Practice 2", value: "30 minutes" },
              {
                label: "Sprint qualifying",
                value:
                  "15 minutes, for every rider. It sets the grid for Saturday's Sprint"
              }
            ],
            note: "FP2 is not timed for entry into any later session."
          },
          {
            id: "saturday",
            label: "Saturday",
            summary: "Qualifying for the Grand Prix, then the Sprint",
            sees: [
              { label: "Free Practice 3", value: "20 minutes" },
              { label: "Qualifying 1", value: "15 minutes, all riders" },
              {
                label: "Qualifying 2",
                value: "15 minutes, the top 12 from Q1"
              },
              {
                label: "The MotoGP Sprint",
                value:
                  "In the afternoon, from the Friday Sprint-qualifying grid"
              }
            ]
          },
          {
            id: "sunday",
            label: "Sunday",
            summary: "Moto3 and Moto2 races, then the Grand Prix",
            sees: [
              { label: "First", value: "The Moto3 and Moto2 races" },
              {
                label: "Then",
                value:
                  "The MotoGP Grand Prix, from the Saturday qualifying grid"
              },
              {
                label: "Before the Grand Prix",
                value:
                  "Ten minutes of sighting laps. There is no traditional Sunday warm-up"
              }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "Clock times",
        text: "MotoGP published the 2027 start times on December 11, 2026. At most rounds the MotoGP Grand Prix starts at 15:00 local time on Sunday. See the timetable and the round-by-round table below, and check your round's official event page before you travel."
      }
    ],
    "how-tickets-work": [
      {
        type: "cards",
        title: "MotoGP Premier packages",
        columns: 3,
        cards: [
          {
            title: "Rookie",
            eyebrow: "Official package",
            rows: [
              {
                label: "Includes",
                value: "An exclusive pit lane walk and a guided paddock tour"
              }
            ]
          },
          {
            title: "Rider",
            eyebrow: "Official package",
            rows: [{ label: "Includes", value: "A guided track tour" }]
          },
          {
            title: "Hero",
            eyebrow: "Official package",
            rows: [
              {
                label: "Includes",
                value: "A team garage experience and a MotoGP rider appearance"
              }
            ]
          },
          {
            title: "Champion",
            eyebrow: "Official package",
            rows: [
              {
                label: "Includes",
                value:
                  "Paddock insider access and a photo on the winners' podium"
              }
            ]
          },
          {
            title: "Legend",
            eyebrow: "Official package",
            rows: [
              {
                label: "Includes",
                value:
                  "A paddock tour, a World Champions Trophy photo opportunity and a day of premium hospitality"
              }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "Read two sets of terms",
        text: "Read the store's terms, and the circuit's own ticket terms. Entry conditions are set and policed by that circuit operator."
      }
    ],
    "which-round-first": [
      {
        type: "timeline",
        title: "The season, round by round",
        caption:
          "Dates on the official MotoGP calendar as of November 28, 2026.",
        stops: [
          {
            when: "March 5–7",
            what: "Thailand, Buriram",
            detail: "The new-rules season opener",
            highlight: true
          },
          {
            when: "March 12–14",
            what: "Qatar, Lusail",
            detail: "A night race"
          },
          { when: "April 9–11", what: "Argentina, Buenos Aires" },
          { when: "May 7–9", what: "Jerez" },
          { when: "May 28–30", what: "Mugello" },
          {
            when: "June 11–13",
            what: "Barcelona",
            detail: "Overlaps the 24 Hours of Le Mans"
          },
          {
            when: "August 13–15",
            what: "Silverstone",
            detail: "The least travel from the UK",
            highlight: true
          },
          {
            when: "November 12–14",
            what: "Adelaide",
            detail: "A new street circuit"
          },
          {
            when: "November 26–28",
            what: "Valencia",
            detail: "The season finale"
          }
        ]
      }
    ],
    "grandstand-or-general-admission": [
      {
        type: "cards",
        title: "General admission or a grandstand",
        columns: 2,
        cards: [
          {
            title: "General admission",
            eyebrow: "Atmosphere, and room to move",
            rows: [
              {
                label: "Best for",
                value: "Atmosphere and the freedom to move between corners"
              },
              {
                label: "Check",
                value: "Some general admission areas are hills or mounds"
              }
            ]
          },
          {
            title: "A grandstand",
            eyebrow: "A fixed view",
            rows: [
              {
                label: "Best for",
                value:
                  "A fixed view, a reserved seat, and a roof where the circuit says the stand has one"
              },
              { label: "Check", value: "Some stands are uncovered" }
            ]
          }
        ]
      },
      {
        type: "callout",
        tone: "note",
        title: "Read the listing: the Qatar example",
        text: "Lusail's 2027 three-day ticket includes both Main Grandstand seating and Lusail Hill general admission, so the usual stand-or-hillside choice does not apply in the same way there."
      }
    ],
    "getting-there-and-sleeping": [
      {
        type: "cards",
        title: "Two kinds of circuit trip",
        columns: 2,
        cards: [
          {
            title: "A rural circuit",
            eyebrow: "Silverstone, Jerez and Mugello",
            rows: [
              {
                label: "Plan for",
                value:
                  "The last mile: a hire car, an official shuttle, or a walk from a campsite"
              }
            ]
          },
          {
            title: "A city-and-circuit trip",
            eyebrow: "Barcelona",
            rows: [
              {
                label: "Getting there",
                value: "Easier on public transport"
              }
            ]
          }
        ]
      }
    ],
    "what-to-pack": [
      {
        type: "checklist",
        title: "Keep it simple",
        groups: [
          {
            heading: "Pack",
            tone: "yes",
            items: [
              "Ear protection, especially for children",
              "Waterproofs",
              "Sun cream"
            ]
          },
          {
            heading: "Before you travel",
            tone: "note",
            items: [
              "Save the official event page for your round, or sync the official MotoGP calendar"
            ]
          }
        ]
      }
    ]
  }
}
