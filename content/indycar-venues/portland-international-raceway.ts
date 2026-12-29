import { unknownCoverage } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarFanTip,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarTravelMode,
  IndyCarVenue
} from "./types"

/**
 * Portland International Raceway: the 2027 IndyCar at Portland race page,
 * then the circuit's IndyCar guide. 2027 tickets are not on sale. Every
 * price here is a 2026 price, shown for reference, as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const PRICING = "https://raceportland.com/indycar/tickets-2/indycar-pricing"
const RENEWALS_2026 =
  "https://raceportland.com/indycar/tickets-2/renewals-information"
const ON_SALE_2026 =
  "https://www.raceportland.com/news/latest-news/541-tickets-go-on-sale-tomorrow-for-2026-indycar-race-weekend-at-portland-international-raceway"
const TRAVEL_OPTIONS = "https://www.raceportland.com/plan/travel-options"
const TRIMET_PARK_AND_RIDE = "https://trimet.org/parkandride/index.htm"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Portland"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_TICKETS_2026 =
  "https://www.indycar.com/news/2026/04/04-16-portland-tickets"
const INDYCAR_RACE_2026 =
  "https://www.indycar.com/news/2026/08/08-09-nics-portland-race"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })
const cells = (row: string) => row.split(" | ")
const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
): IndyCarFanTip => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

/** The race title as the race page shows it. */
export const PORTLAND_2027_DISPLAY_TITLE = "IndyCar at Portland 2027"

/** Open: the official race name, as the organiser's site titles it. */
export const PORTLAND_OFFICIAL_NAME = "OnlyBulls Grand Prix of Portland"

const RACE_PAGE: IndyCarRacePage = {
  title: PORTLAND_2027_DISPLAY_TITLE,
  statusText:
    "2027 tickets are not on sale yet and no prices are announced. Race starts 11:30 AM at the track (2:30 PM ET) on Sunday, August 1, 2027. Every price on this page is a 2026 price, shown for reference.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar races at Portland International Raceway on Sunday, August 1, 2027. The race weekend runs from Friday, July 30 to Sunday, August 1.",
          "The raceway is city-owned, with a light-rail stop outside the gates. Green Savoree Portland, LLC runs the event.",
          "2027 tickets are not on sale yet; the organiser has an email sign-up. The race starts at 11:30 AM at the track (2:30 PM ET); practice, qualifying and gate times are not yet published for 2027."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar at Portland",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Official name",
        text: `${PORTLAND_OFFICIAL_NAME} (the title on the organiser's site; IndyCar's 2027 page shows the venue name)`,
        wide: true,
        sourceUrl: PRICING
      },
      {
        label: "Circuit",
        text: "Portland International Raceway, Portland, Oregon",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race weekend",
        text: "Friday, July 30 to Sunday, August 1, 2027",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race day",
        text: "Sunday, August 1, 2027",
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race start",
        text: "11:30 AM at the track (2:30 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not announced yet. In 2026 it was 110 laps.",
        wide: true,
        sourceUrl: INDYCAR_RACE_2026
      },
      {
        label: "Tickets",
        text: "2027: not on sale yet. No date or prices yet.",
        wide: true,
        sourceUrl: PRICING
      },
      {
        label: "Organiser",
        text: "Green Savoree Portland, LLC",
        wide: true,
        sourceUrl: PRICING
      },
      {
        label: "Getting there",
        text: "MAX light rail, Yellow Line, to Delta Park/Vanport. The stop is outside the gates.",
        wide: true,
        sourceUrl: TRAVEL_OPTIONS
      }
    ],
    note: [
      link("See ticket news", PRICING),
      " on the organiser's official site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: PRICING,
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not yet published for 2027."
        ]
      },
      {
        days: [
          {
            date: "2027-07-30",
            dateText: "Friday, July 30",
            items: [{ text: "Not listed yet" }]
          },
          {
            date: "2027-07-31",
            dateText: "Saturday, July 31",
            items: [{ text: "Not listed yet" }]
          },
          {
            date: "2027-08-01",
            dateText: "Sunday, August 1",
            items: [
              {
                time: "11:30 AM",
                text: "Race. IndyCar's schedule lists the start at 2:30 PM ET, which is 11:30 AM at the track."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 weekend, for reference only.",
            text: "These are 2026 times in Pacific Time. They aren't a promise for 2027."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "Programme"],
          rows: [
            cells(
              "Friday, August 7, 2026 | Gates 8:30 AM–6:00 PM. IndyCar practice 1, 2:35 PM–3:55 PM."
            ),
            cells(
              "Saturday, August 8, 2026 | Gates 8:30 AM–8:00 PM. IndyCar practice 2, 10:05 AM–11:25 AM. IndyCar qualifying, 4:05 PM–5:25 PM. ARCA West race, 6:00 PM."
            ),
            cells(
              "Sunday, August 9, 2026 | Gates 8:30 AM–4:00 PM. Warm-up 10:05 AM. INDY NXT race 11:08 AM. Driver introductions 12:30 PM. IndyCar race 1:27 PM, 110 laps."
            )
          ]
        }
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: PRICING,
    blocks: [
      {
        paragraphs: [
          "2027 tickets aren't on sale yet. The organiser's pricing page offers an email sign-up. No date or prices are announced."
        ]
      },
      {
        paragraphs: [
          {
            lead: "2026 prices, for reference only.",
            text: "All figures are in US dollars and are 2026 prices, not 2027 prices."
          }
        ]
      },
      {
        table: {
          columns: ["Ticket (2026)", "Price"],
          rows: [
            cells("3-day Gold: Grandstand K, Paddock Pass included | US$165"),
            cells("3-day Silver: Grandstands C2, C3 and C4 | US$130"),
            cells("3-day Bronze: Grandstands G, H and J | US$90"),
            cells("3-day general admission | US$85"),
            cells("Single-day general admission | From US$25"),
            cells("Single-day grandstand | From US$70"),
            cells("Pit Pass | US$150"),
            cells("Paddock Pass | US$75"),
            cells("RV Club | US$1,300 or US$1,100")
          ]
        }
      },
      {
        list: {
          title: "Good to know, from 2026:",
          items: [
            "Children aged 12 and under were free in general admission and the paddock.",
            "There were no online order fees.",
            "Renewals ran March 24 to April 13, 2026. Upgrade day was April 14. Public on-sale was April 17, 2026, with single-day tickets later. This is the 2026 pattern, not a promise for 2027."
          ]
        }
      },
      {
        paragraphs: [
          { lead: "2027 prices and on-sale date:", text: "Not listed yet." }
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    blocks: [
      {
        paragraphs: [
          "The organiser's seating guide was written in 2019. Section names and views may have changed, so check them when 2027 tickets go on sale."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Grandstand K:",
              text: "at the Shelton Chicane. The organiser's guide says it sells out first. In 2026 it came with a Paddock Pass that included infield parking."
            },
            {
              lead: "Grandstands C2, C3 and C4:",
              text: "a view of Turns 1 to 6."
            },
            {
              lead: "Grandstands G, H and J:",
              text: "the start and finish area."
            },
            {
              lead: "General admission:",
              text: "the hill at Turn 11, areas near Turns 9 to 12 and Turns 4 to 8, and the backstretch."
            }
          ]
        }
      },
      { paragraphs: ["Not listed yet: 2027 section names, views and prices."] }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    blocks: [
      {
        paragraphs: [
          "From the raceway's Know Before You Go and fan FAQ pages (2026 guidance):"
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Coolers:",
              text: "soft or hard coolers are allowed. No glass and no alcohol."
            },
            {
              lead: "Chairs and cushions:",
              text: "folding chairs and seat cushions are allowed. Stadium seats aren't."
            },
            { lead: "Strollers:", text: "allowed." },
            {
              lead: "Not allowed:",
              text: "large bags, drones, camcorders and lenses over 25 cm (10 inches)."
            },
            {
              lead: "Alcohol:",
              text: "21 and over. The raceway is a city park, so no outside alcohol."
            },
            { lead: "Pets:", text: "allowed, with rules." },
            { lead: "Camping:", text: "only in the RV Club." },
            { lead: "Lost and found:", text: "the Rose Cup Room." }
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      {
        paragraphs: [
          "From the raceway's own pages. This is 2026 guidance, so check it again when 2027 details are published."
        ]
      },
      {
        tips: [
          tip(
            "Take the MAX.",
            "The Yellow Line stops at Delta Park/Vanport, outside the gates.",
            "Portland International Raceway travel options",
            TRAVEL_OPTIONS
          ),
          tip(
            "Book the chicane grandstand early.",
            "The organiser's guide says Grandstand K sells out first.",
            "Portland International Raceway IndyCar page",
            PRICING
          ),
          tip(
            "Infield parking has fixed times.",
            "In 2026 the infield parking route (for Grandstand K with a Paddock Pass) was only open at the Turn 7 and 8 track-crossing times. There is no vehicle bridge.",
            "Portland International Raceway travel options",
            TRAVEL_OPTIONS
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar at Portland",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Where to sit: the backstretch general-admission area",
        text: "A fan said of the backstretch general-admission area, \"Hardly anyone chooses that GA location. You can't see much of the track, there is no monitor, and it's out in the blazing sunshine with no nearby concessions or restrooms.\"",
        reports: [
          {
            label: "A fan on TrackForum, 2025",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7357253-positive-news-about-portland-gp-attendance-numbers?p=7357357#post7357357"
              )
            ]
          }
        ]
      },
      {
        title: "Where to sit: the chicane",
        text: "A long-time fan at the 2025 race said, \"The chicane is pretty popular and there's a tv screen across from us so we don't miss anything.\"",
        reports: [
          {
            label: "A fan on Racing Forums, August 2025",
            links: [
              link(
                "Racing Forums",
                "https://racing-forums.com/threads/2025-grand-prix-of-portland.77615/page-2"
              )
            ]
          }
        ]
      },
      {
        title: "Paddock",
        text: 'A first-timer at the 2024 race said, "The access in the paddock was unreal. Getting so close to the cars and drivers."',
        reports: [
          {
            label: "A fan on Reddit, approx. late August 2024",
            links: [
              link(
                "r/INDYCAR",
                "https://www.reddit.com/r/INDYCAR/comments/1f28h2f/my_first_indycar_event/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 3 fans on TrackForum, Racing Forums and Reddit, approx. August 2024 to August 2025. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: INDYCAR_RACE_2026,
    blocks: [
      {
        paragraphs: [
          `The ${PORTLAND_OFFICIAL_NAME} was round 13, on Sunday, August 9, 2026. It ran 110 laps.`
        ]
      },
      {
        table: {
          columns: ["2026 result", "Driver"],
          rows: [
            [
              "1",
              "Alex Palou (Chip Ganassi Racing), from second on the grid. 1:55:03.4235, 4.1167 seconds ahead."
            ],
            ["2", "Felix Rosenqvist (Meyer Shank Racing), from pole"],
            ["3", "Will Power"],
            ["4", "Rinus VeeKay"],
            ["5", "Kyle Kirkwood"]
          ]
        }
      },
      {
        paragraphs: [
          "There was one caution, for two laps, and nine lead changes. Palou led 60 laps. Marcus Armstrong was the only retirement, after 33 laps."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Portland?",
      answer:
        "Sunday, August 1, 2027. The race weekend is July 30 to August 1, 2027."
    },
    {
      question: "Are 2027 tickets on sale?",
      answer:
        "Not yet. 2027 tickets are not on sale yet; the organiser has an email sign-up."
    },
    {
      question: "How much are tickets?",
      answer:
        "Not listed yet for 2027. In 2026, single-day general admission started at US$25 and a 3-day grandstand ticket started at US$90."
    },
    {
      question: "What time does the race start?",
      answer:
        "11:30 AM at the track on Sunday, August 1, 2027 (2:30 PM ET), as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027. In 2026 the race started at 1:27 PM Pacific Time."
    },
    {
      question: "Can I bring a cooler?",
      answer:
        "Yes, soft or hard. No glass and no alcohol. This was the 2026 guidance."
    },
    {
      question: "Can children get in free?",
      answer:
        "In 2026, children aged 12 and under were free in general admission and the paddock. 2027 terms: Not listed yet."
    },
    {
      question: "How do I get there without a car?",
      answer:
        "Take the MAX Yellow Line to Delta Park/Vanport. The stop is outside the gates. From downtown it takes about 25 minutes."
    },
    {
      question: "Can I camp?",
      answer:
        "Camping is only in the RV Club. 2026 prices were US$1,300 or US$1,100."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Portland International Raceway",
        text: [source("IndyCar pricing, 2027 status", PRICING)]
      },
      {
        publisher: "Portland International Raceway",
        text: [source("Renewals information, 2026", RENEWALS_2026)]
      },
      {
        publisher: "Portland International Raceway",
        text: [
          source(
            "Tickets go on sale tomorrow for the 2026 IndyCar race weekend",
            ON_SALE_2026
          )
        ]
      },
      {
        publisher: "Portland International Raceway",
        text: [source("Travel options", TRAVEL_OPTIONS)]
      },
      {
        publisher: "IndyCar",
        text: [
          {
            text: "2027 schedule (race start), checked December 21, 2026",
            url: INDYCAR_SCHEDULE,
            checkedOn: "2026-12-21"
          },
          ", ",
          source("Portland 2027 event page", INDYCAR_EVENT_2027)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("2026 Portland tickets, April 16, 2026", INDYCAR_TICKETS_2026)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("Palou wins at Portland, August 9, 2026", INDYCAR_RACE_2026)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Portland International Raceway" },
      {
        label: "Where",
        text: "1940 N Victory Blvd, Portland, Oregon",
        wide: true,
        sourceUrl: TRAVEL_OPTIONS
      },
      {
        label: "Length",
        text: "2 miles (3.17 km), 12 turns",
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Opened",
        text: "The early 1960s",
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Owner",
        text: "City of Portland (Portland Parks and Recreation)",
        wide: true
      },
      {
        label: "Race in 2027",
        text: "IndyCar at Portland, Sunday, August 1",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Nearest rail stop",
        text: "MAX Yellow Line, Delta Park/Vanport, outside the gates",
        wide: true,
        sourceUrl: TRAVEL_OPTIONS
      },
      {
        label: "Nearest airport",
        text: "Portland International Airport (PDX), about 11 miles (18.1 km)",
        wide: true
      }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    sourceUrl: INDYCAR_EVENT_2027,
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Length:",
              text: "2 miles (3.17 km), as published by IndyCar. The organiser gives 1.964 miles."
            },
            { lead: "Turns:", text: "12." },
            {
              lead: "Opened:",
              text: "the early 1960s. The organiser says 1960 and IndyCar says 1961. The site was formerly Vanport."
            },
            {
              lead: "Chicane:",
              text: "the Shelton Chicane is at the end of the front straight."
            },
            { lead: "Turn 7:", text: "a hard-braking right-hander." },
            {
              lead: "History:",
              text: "in 1997, Blundell won by 0.027 seconds."
            },
            {
              lead: "Race distance:",
              text: "not announced for 2027. In 2026 it was 110 laps."
            },
            { lead: "Lap record:", text: "Not listed yet." }
          ]
        }
      }
    ]
  },
  gettingThere: {
    key: "getting-there",
    title: "Getting there",
    sourceUrl: TRAVEL_OPTIONS,
    blocks: [
      { paragraphs: ["Address: 1940 N Victory Blvd, Portland, Oregon."] },
      {
        list: {
          title: "By road",
          items: [
            "Just west of I-5. Use exit 306B for Beaches and accessible parking, or exit 307 for Broadacre and the infield."
          ]
        }
      },
      {
        list: {
          title: "MAX light rail",
          items: [
            {
              lead: "MAX light rail:",
              text: "take the Yellow Line to Delta Park/Vanport. The stop is outside the gates, under 160 m (0.1 miles) from the main gate."
            },
            {
              lead: "From downtown:",
              text: "about 25 minutes by MAX. Change to the Yellow Line at Rose Quarter Transit Center from other lines."
            }
          ]
        }
      },
      {
        list: {
          title: "Park and Ride",
          items: [
            "TriMet has free Park and Rides across the MAX network. The closest is Delta Park/Vanport Park and Ride at 1940 N Victory Blvd, with 304 spaces."
          ]
        }
      },
      {
        list: {
          items: [
            {
              lead: "Airport:",
              text: "Portland International Airport (PDX), about 11 miles (18.1 km), about 35 minutes by road. By light rail, take the MAX Red Line to Gateway or Rose Quarter, then change to the MAX Yellow Line to Delta Park/Vanport. You can also take a car or rideshare."
            }
          ]
        }
      },
      {
        paragraphs: ["Distances by road are map figures, not official figures."]
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: TRAVEL_OPTIONS,
    blocks: [
      {
        paragraphs: [
          "The raceway hasn't published its 2027 parking plan. For 2026:"
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Lots:",
              text: "Beaches, Broadacre and accessible parking. In 2026, Broadacre Parking was outside the Main Entry and paid on arrival."
            },
            {
              lead: "Infield parking:",
              text: "for Grandstand K with a Paddock Pass, and sold out in 2026. Entry was only at the Turn 7 and 8 track-crossing times. There is no vehicle bridge."
            },
            { lead: "MAX:", text: "the Yellow Line stop is outside the gates." }
          ]
        }
      },
      {
        paragraphs: [
          "For 2027: parking, prices and any shuttles are not listed yet."
        ]
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    sourceUrl: TRAVEL_OPTIONS,
    blocks: [
      {
        paragraphs: ["Pick an area, then check how you'll get to the circuit."]
      },
      {
        list: {
          items: [
            {
              lead: "Hayden Island:",
              text: "about 2.0 miles (3.2 km) from the track. The organiser's travel page names an official hotel partner here, the Holiday Inn Portland-Columbia Riverfront, about 2 miles (3 km) from the track."
            },
            { lead: "Downtown Portland:", text: "about 25 minutes by MAX." }
          ]
        }
      },
      {
        paragraphs: [
          "Other hotel names, rates and availability: not listed yet."
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    blocks: [{ paragraphs: ["Seats and prices are on the race page above."] }]
  },
  faq: [
    {
      question: "Where is Portland International Raceway?",
      answer: "At 1940 N Victory Blvd, Portland, Oregon, just west of I-5."
    },
    {
      question: "How do I get there by train?",
      answer:
        "Take the MAX Yellow Line to Delta Park/Vanport. It stops outside the gates."
    },
    {
      question: "How long does it take from downtown?",
      answer: "About 25 minutes by MAX."
    },
    {
      question: "How far is the airport?",
      answer: "About 11 miles (18.1 km), about 35 minutes by road."
    },
    {
      question: "Which I-5 exit do I use?",
      answer:
        "Exit 306B for Beaches and accessible parking. Exit 307 for Broadacre and the infield."
    },
    {
      question: "How long is the track?",
      answer: "2 miles (3.17 km), with 12 turns."
    },
    { question: "Is there a lap record?", answer: "Not listed yet." }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Portland International Raceway",
        text: [source("Travel options", TRAVEL_OPTIONS)]
      },
      {
        publisher: "Portland International Raceway",
        text: [source("IndyCar pricing, 2027 status", PRICING)]
      },
      {
        publisher: "TriMet",
        text: [source("Park and Ride", TRIMET_PARK_AND_RIDE)]
      },
      {
        publisher: "IndyCar",
        text: [source("Portland 2027 event page", INDYCAR_EVENT_2027)]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const START_TIME = {
  text: factText(RACE_PAGE.atAGlance, "Race start"),
  provisional: true
}

/** The race weekend card: the 2026 parking, said to be for reference only. */
const RACE_WEEKEND_CARD: IndyCarTravelMode = {
  id: "race-weekend",
  icon: "parking",
  title: CIRCUIT_GUIDE.gettingAround.title,
  intro: String(paragraphsOf(CIRCUIT_GUIDE.gettingAround)[0]),
  items: CIRCUIT_GUIDE.gettingAround.blocks.flatMap(block =>
    "list" in block ? block.list.items : []
  ),
  sourceUrl: CIRCUIT_GUIDE.gettingAround.sourceUrl
}

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: START_TIME,
    scheduleProvisional: true,
    lowestPrice: { amount: null, currency: "USD", blankReason: "not_on_sale" }
  },
  heroDateText: "July 30–August 1, 2027",
  placeText: "Portland, Oregon, USA",
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "Race day"),
      meta: START_TIME.text,
      state: "warn"
    },
    {
      icon: "flag",
      label: "Official name",
      value: PORTLAND_OFFICIAL_NAME,
      meta: "The title on the organiser's site. IndyCar's 2027 page shows the venue name."
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: factText(RACE_PAGE.atAGlance, "Race weekend")
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Road course, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`
    },
    {
      icon: "flag",
      label: "Distance",
      value: factText(RACE_PAGE.atAGlance, "Distance"),
      state: "pending"
    },
    {
      icon: "ticket",
      label: "Tickets",
      value: factText(RACE_PAGE.atAGlance, "Tickets"),
      state: "pending"
    },
    {
      icon: "plane",
      label: "Nearest airport",
      value: "Portland International Airport (PDX)",
      meta: "About 11 miles (18.1 km)"
    },
    {
      icon: "train",
      label: "Getting there",
      value: factText(RACE_PAGE.atAGlance, "Getting there")
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Distance",
    "Tickets",
    "Getting there",
    "Race start",
    "Official name"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "2027 tickets",
      covers: unknownCoverage,
      price: null,
      blankReason: "not_on_sale",
      summary:
        "2027 tickets are not on sale yet. The organiser's pricing page offers an email sign-up. No date or prices are announced.",
      includes: []
    }
  ],
  sellerCta: "See ticket news",
  seating: null,
  mapKey: [
    {
      title: "Delta Park/Vanport station",
      text: "MAX Yellow Line. The stop is outside the gates, under 160 m (0.1 miles) from the main gate."
    },
    { title: "I-5 exit 306B", text: "For Beaches and accessible parking." },
    { title: "I-5 exit 307", text: "For Broadacre and the infield." }
  ],
  airports: [
    {
      code: "PDX",
      name: "Portland International Airport",
      distanceKm: 18.1,
      notes: [
        "About 35 minutes by road.",
        "By light rail, take the MAX Red Line to Gateway or Rose Quarter, then change to the MAX Yellow Line to Delta Park/Vanport. You can also take a car or rideshare."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Hayden Island",
      distanceKm: 3.2,
      note: "The organiser's travel page names an official hotel partner here, the Holiday Inn Portland-Columbia Riverfront, about 2 miles (3 km) from the track."
    },
    {
      name: "Downtown Portland",
      distanceKm: null,
      note: "About 25 minutes by MAX."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "By road"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "train", "MAX light rail"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "parking", "Park and Ride"),
    RACE_WEEKEND_CARD
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround).slice(1),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1)
  ]
}

export const PORTLAND_INTERNATIONAL_RACEWAY: IndyCarVenue = {
  slug: "portland-international-raceway",
  name: "Portland International Raceway",
  status: "built",
  eventName: PORTLAND_2027_DISPLAY_TITLE,
  weekend: { start: "2027-07-30", end: "2027-08-01" },
  raceDays: ["2027-08-01"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
