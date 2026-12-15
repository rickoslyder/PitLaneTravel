import type { GuidePresentation } from "@/lib/guide-presentation"

/**
 * Visual data for the Daytona 500 2027 planner. Every label, number and
 * status restates the guide's own copy, which cites the speedway and NASCAR.
 */

const DAYTONA = "daytona-international-speedway"

const FRONTSTRETCH_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-hero",
  alt: "The frontstretch at Daytona International Speedway seen from high in the grandstands, with the word DAYTONA painted on the grass."
} as const

const RACE_DAY_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-overview",
  alt: "Packed frontstretch grandstands at Daytona International Speedway on the day of the Daytona 500."
} as const

const FACADE_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-getting-there",
  alt: "The outside of the frontstretch building at Daytona International Speedway, with its name in large letters above palm trees."
} as const

const PRACTICE_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-guide-practice",
  alt: "Stock cars on the frontstretch at Daytona International Speedway during final practice, below the checkered seats."
} as const

const VICTORY_LANE_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-guide-victory-lane",
  alt: "The winning team celebrating in Victory Lane at Daytona International Speedway after the Daytona 500."
} as const

const LAKE_LLOYD_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-guide-lake-lloyd",
  alt: "Lake Lloyd in the infield at Daytona International Speedway, with the speedway's grandstands on the far shore."
} as const

const NIGHT_PHOTO = {
  circuitSlug: DAYTONA,
  slot: "photo-guide-night",
  alt: "Daytona International Speedway lit up at night, seen from the frontstretch grandstands."
} as const

export const daytona5002027Presentation: GuidePresentation = {
  facts: [
    {
      label: "Race",
      value: "Sunday",
      note: "February 21, 2027",
      sources: ["Sunday, February 21, 2027"]
    },
    {
      label: "Speedweeks",
      value: "9 days",
      note: "February 13 to 21, 2027",
      sources: ["February 13 to 21, 2027", "nine days"]
    },
    {
      label: "Tickets",
      value: "On sale now",
      note: "Through the track's Ticketmaster store",
      sources: ["Tickets are on sale for every race day"]
    },
    {
      label: "Infield camping",
      value: "Sold out",
      note: "All nine campgrounds. Waitlist open",
      sources: ["every Speedweeks campground is sold out"]
    },
    {
      label: "Start time",
      value: "Not announced yet",
      note: "Checked December 15, 2026",
      sources: [
        "no start time has been announced yet",
        "Checked December 15, 2026"
      ]
    },
    {
      label: "UK viewers",
      value: "5 hours ahead",
      note: "Premier Sports is NASCAR's listed broadcaster",
      sources: [
        "Daytona is five hours behind the UK",
        "NASCAR lists Premier Sports"
      ]
    }
  ],
  afterHeading: {
    "speedweeks-2027-day-by-day": [
      {
        type: "days",
        title: "Pick a day of Speedweeks",
        ticketLabel: "Tickets",
        days: [
          {
            id: "clash",
            label: "Saturday, February 13: The Clash",
            tab: "Sat, Feb 13",
            summary: "The Wheatley Vodka Clash, a 70-lap exhibition",
            sees: [
              {
                label: "On track",
                value: "70 laps, with a competition caution on lap 30"
              },
              {
                label: "The day before",
                value: "Practice and qualifying on Friday, February 12"
              },
              { label: "The field", value: "21 eligible drivers" }
            ],
            prices: [
              { label: "Saturday reserved seat", value: "On sale" },
              { label: "Includes", value: "Hard Rock Bet Fanzone access" }
            ],
            note: "The Clash is not part of the two-day or four-day packages. It has its own ticket."
          },
          {
            id: "qualifying",
            label: "Wednesday, February 17: Qualifying",
            tab: "Wed, Feb 17",
            summary: "Daytona 500 Qualifying Presented by Busch Light",
            sees: [
              {
                label: "On track",
                value: "Drivers battle for a front-row starting spot"
              }
            ],
            prices: [{ label: "Single-day ticket", value: "On sale" }],
            note: "Not part of the two-day or four-day packages."
          },
          {
            id: "duels",
            label: "Thursday, February 18: The Duels",
            tab: "Thu, Feb 18",
            summary: "The Duel at Daytona, two 150-mile qualifying races",
            sees: [
              {
                label: "On track",
                value: "Two races that set the starting field for the 500"
              }
            ],
            prices: [
              { label: "Single-day ticket", value: "On sale" },
              { label: "Also in", value: "The four-day package" }
            ]
          },
          {
            id: "trucks",
            label: "Friday, February 19: The Trucks",
            tab: "Fri, Feb 19",
            summary: "NASCAR Craftsman Truck Series night race",
            sees: [
              { label: "On track", value: "250 miles and 100 laps" },
              {
                label: "Kids 12 and under",
                value: "Free in general admission seating areas"
              }
            ],
            prices: [
              { label: "Single-day ticket", value: "On sale" },
              { label: "Also in", value: "The four-day package" }
            ]
          },
          {
            id: "saturday",
            label: "Saturday, February 20: Support races",
            tab: "Sat, Feb 20",
            summary:
              "NASCAR O'Reilly Auto Parts Series and ARCA Menards Series",
            sees: [{ label: "On track", value: "Two races back to back" }],
            prices: [
              {
                label: "Single-day ticket",
                value: "None listed on the track's Speedweeks page"
              },
              { label: "Sold in", value: "The two-day and four-day packages" }
            ]
          },
          {
            id: "daytona-500",
            label: "Sunday, February 21: The Daytona 500",
            tab: "Sun, Feb 21",
            summary: "The Daytona 500, 500 miles and 200 laps",
            sees: [
              {
                label: "Before the race",
                value: "Pre-race show by Thomas Rhett"
              },
              { label: "Seats", value: "Every guest needs a reserved seat" }
            ],
            prices: [
              { label: "Single-day ticket", value: "On sale" },
              { label: "Also in", value: "The two-day and four-day packages" }
            ]
          }
        ]
      }
    ],
    "which-day-to-go": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "One day: Sunday, February 21 for the 500 itself. Staying longer: Thursday to Sunday in one seat, which the four-day package covers. On a budget: Wednesday, February 17 for qualifying, or Friday, February 19 for the Trucks, when kids 12 and under go free in general admission."
      }
    ],
    "which-ticket-to-buy": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Buy from the track. A Sunday ticket covers the 500 only. The two-day package adds Saturday, and the four-day package adds Thursday and Friday too. Saturday has no single-day ticket on the track's Speedweeks page."
      },
      {
        type: "cards",
        title: "The ticket types side by side",
        columns: 3,
        cards: [
          {
            title: "Sunday: the Daytona 500",
            eyebrow: "Single day",
            badge: "On sale now",
            photo: RACE_DAY_PHOTO,
            rows: [
              { label: "Date", value: "Sunday, February 21, 2027" },
              { label: "Covers", value: "One reserved seat for the 500" }
            ],
            note: "Every guest needs a reserved seat, whatever their age."
          },
          {
            title: "Two-day package",
            badge: "On sale now",
            rows: [
              { label: "Dates", value: "Saturday and Sunday" },
              {
                label: "Covers",
                value: "The 500 and the O'Reilly and ARCA doubleheader"
              }
            ],
            note: "Saturday comes inside this package or the four-day one."
          },
          {
            title: "Four-day package",
            badge: "On sale now",
            photo: FRONTSTRETCH_PHOTO,
            rows: [
              { label: "Dates", value: "Thursday to Sunday" },
              {
                label: "Covers",
                value: "The Duel, the Trucks, the doubleheader and the 500"
              }
            ],
            note: "One reserved seat for all four days."
          },
          {
            title: "Wednesday: qualifying",
            eyebrow: "Single day",
            badge: "On sale now",
            photo: PRACTICE_PHOTO,
            rows: [
              { label: "Date", value: "Wednesday, February 17, 2027" },
              {
                label: "On track",
                value: "Daytona 500 Qualifying Presented by Busch Light"
              }
            ]
          },
          {
            title: "Thursday: the Duels",
            eyebrow: "Single day",
            badge: "On sale now",
            photo: NIGHT_PHOTO,
            rows: [
              { label: "Date", value: "Thursday, February 18, 2027" },
              { label: "On track", value: "Two 150-mile qualifying races" },
              { label: "Also in", value: "The four-day package" }
            ]
          },
          {
            title: "Friday: the Trucks",
            eyebrow: "Single day",
            badge: "On sale now",
            rows: [
              { label: "Date", value: "Friday, February 19, 2027" },
              {
                label: "On track",
                value: "The NASCAR Craftsman Truck Series night race"
              },
              {
                label: "Kids 12 and under",
                value: "Free in general admission seating areas"
              }
            ]
          }
        ]
      }
    ],
    "add-ons-fanzone-parking-scanners-and-hospitality": [
      {
        type: "cards",
        title: "Three ways to upgrade a seat",
        columns: 3,
        cards: [
          {
            title: "Hard Rock Bet Fanzone and Pre-Race Access",
            eyebrow: "Add-on",
            rows: [
              {
                label: "What you get",
                value:
                  "Sign the start/finish line and watch driver introductions"
              },
              { label: "You need", value: "A same-day admission ticket" },
              { label: "Sold as", value: "One day, or the four-day pass" }
            ]
          },
          {
            title: "NASCAR ONE: Rookie Stripe",
            eyebrow: "VIP experience, Sunday",
            rows: [
              {
                label: "Includes",
                value:
                  "A scanner, an MRN coaching session and a driver meet and greet"
              },
              { label: "Age", value: "18 or older" },
              { label: "Admission", value: "Not included" }
            ]
          },
          {
            title: "DAYTONA 500 Club",
            eyebrow: "Hospitality",
            photo: VICTORY_LANE_PHOTO,
            rows: [
              { label: "Where", value: "Behind pit road" },
              { label: "Includes", value: "Mobil 1 Victory Lane access" },
              {
                label: "Sold as",
                value: "Four days, two days, or Thursday or Friday"
              }
            ]
          }
        ]
      }
    ],
    "camping-and-rvs-at-speedweeks": [
      {
        type: "callout",
        tone: "answer",
        title: "Sold out",
        text: "Every campground is sold out, so join the waitlist. The track says availability is not guaranteed."
      },
      {
        type: "cards",
        title: "Three different Speedweeks campgrounds",
        columns: 3,
        cards: [
          {
            title: "Orange Campgrounds",
            eyebrow: "Tents and cars",
            rows: [
              { label: "Where", value: "Inside Turns 3 and 4" },
              {
                label: "Vehicle size",
                value: "Up to 8 feet high and 15 feet long"
              },
              {
                label: "Not allowed",
                value: "Motorhomes, box trucks or fifth wheels"
              }
            ]
          },
          {
            title: "The Shores at Lake Lloyd",
            eyebrow: "Infield, on the water",
            photo: LAKE_LLOYD_PHOTO,
            rows: [
              { label: "Where", value: "Infield, on the lake" },
              {
                label: "The view",
                value: "Across Lake Lloyd to the backstretch"
              }
            ]
          },
          {
            title: "Park West RV",
            eyebrow: "Outside the turns",
            rows: [
              {
                label: "Where",
                value: "On speedway property, outside Turns 1 and 2"
              },
              { label: "Suits", value: "Frontstretch ticket holders" },
              { label: "Tents", value: "Not permitted" }
            ]
          }
        ]
      }
    ],
    "where-to-stay": [
      {
        type: "cards",
        title: "Where the track points you first",
        columns: 3,
        cards: [
          {
            title: "Fairfield Inn and Suites",
            eyebrow: "At ONE DAYTONA",
            rows: [
              { label: "Rooms", value: "105" },
              { label: "Brand", value: "Marriott" },
              { label: "Breakfast", value: "Complimentary" }
            ]
          },
          {
            title: "The DAYTONA, Autograph Collection",
            eyebrow: "At ONE DAYTONA",
            photo: FACADE_PHOTO,
            rows: [
              { label: "Rooms", value: "144" },
              {
                label: "Food and drink",
                value: "Sir Malcolm restaurant and The Blue Flame bar"
              }
            ]
          },
          {
            title: "On Location travel packages",
            eyebrow: "Official provider",
            rows: [
              {
                label: "Can include",
                value: "Hotel, tickets, hospitality and transport to the track"
              },
              { label: "Book through", value: "The track's hotel page" }
            ]
          }
        ]
      }
    ],
    "what-to-bring-and-what-to-leave-at-home": [
      {
        type: "callout",
        tone: "answer",
        title: "Quick answer",
        text: "Bring your own food and drink in one soft-sided cooler. Leave glass, umbrellas and hard-sided coolers at home. The same bag rules apply in the Fanzone."
      }
    ],
    "planning-from-the-uk": [
      {
        type: "callout",
        tone: "note",
        title: "Five hours behind the UK",
        text: "Add five hours to the start time once NASCAR publishes it. Daytona is on Eastern Standard Time in February and the UK is on Greenwich mean time."
      }
    ]
  }
}
