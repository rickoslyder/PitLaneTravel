import { unknownCoverage } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, priceRange, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarFanTip,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Kansas Speedway: the 2027 IndyCar at Kansas race page, then the circuit's
 * IndyCar guide. Prices and what is on sale are as of December 7, 2026, and
 * the schedule is provisional.
 */

const CHECKED_ON = "2026-12-07"

const SPEEDWAY = "https://www.kansasspeedway.com/"
const SPRING_WEEKEND = "https://www.kansasspeedway.com/events/nos-spring/"
const PARKING =
  "https://www.kansasspeedway.com/accordions/parking-directions-rideshare/"
const FAQS = "https://www.kansasspeedway.com/faqs/"
const TRANSPORTATION = "https://www.kansasspeedway.com/transportation/"
const RIDE_SHARE_MAP_2026 =
  "https://www.kansasspeedway.com/wp-content/uploads/sites/1036/2026/09/15/KSC-26-1993969-Ride-Share-amp-Hotel-Shuttle-Map-F.pdf"
const MAPS = "https://www.kansasspeedway.com/maps/"
const TRACK_HISTORY = "https://www.kansasspeedway.com/track-history/"
const INDYCAR_KANSAS_2027 =
  "https://www.indycar.com/news/2026/11/11-24-kansas-2027"
const NASCAR_WEEKEND =
  "https://www.nascar.com/news-media/2026/11/24/kansas-speedway-2027-indycar-nascar-weekend-schedule/"
const HONDA_2010_REPORT =
  "https://hondanews.com/en-US/releases/release-34edea4c57a7a902a0337f004c34ba1d-road-runner-turbo-indy-300-race-report"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"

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

/** The race title as the race page shows it. Open: no official race name yet. */
export const KANSAS_2027_DISPLAY_TITLE = "IndyCar at Kansas 2027"

/** Open: the FanWalk line, which follows the spring weekend listing. */
export const KANSAS_FANWALK_TEXT =
  "from US$15 (current listing on the spring weekend page). It is only valid with grandstand admission, and only on days that are not NASCAR Cup Series race days. Saturday, May 8 is one of those days."

/** Open: the premium parking line. */
export const KANSAS_PREMIUM_PARKING_TEXT =
  "from US$35 (current listing on the FAQ)."

const RACE_PAGE: IndyCarRacePage = {
  title: KANSAS_2027_DISPLAY_TITLE,
  statusText:
    "IndyCar returns to Kansas Speedway on Saturday, May 8, 2027. Race starts 2:00 PM at the track (3:00 PM ET). Practice, qualifying and gate times, and grandstand prices, are not published yet.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar races at Kansas Speedway on Saturday, May 8, 2027. It is round 6 of 18 on the 2027 calendar and the first IndyCar race at the speedway since 2010.",
          "The race shares a weekend with NASCAR. Saturday, May 8 also has a NASCAR Truck Series race. The race is on FOX.",
          "The race slots in between Long Beach (April 18) and the Indianapolis road course (May 15). To make room for Kansas, the Indy 500 Open Test moved to Thursday and Friday, April 29–30, 2027."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar at Kansas Speedway. Round 6 of 18.",
        wide: true,
        sourceUrl: INDYCAR_KANSAS_2027
      },
      {
        label: "Venue",
        text: "Kansas Speedway, Kansas City, Kansas",
        wide: true,
        sourceUrl: SPEEDWAY
      },
      {
        label: "Race weekend",
        text: "Friday, May 7 to Sunday, May 9, 2027 (a joint weekend with NASCAR)",
        wide: true,
        sourceUrl: NASCAR_WEEKEND
      },
      {
        label: "IndyCar race day",
        text: "Saturday, May 8, 2027",
        sourceUrl: INDYCAR_KANSAS_2027
      },
      {
        label: "Race start",
        text: "2:00 PM at the track (3:00 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      { label: "Distance", text: "Not announced yet" },
      { label: "On TV", text: "FOX", sourceUrl: INDYCAR_KANSAS_2027 },
      {
        label: "Track",
        text: "1.5-mile (2.4 km) tri-oval",
        sourceUrl: TRACK_HISTORY
      },
      {
        label: "Tickets",
        text: "Grandstand prices: Not listed yet",
        wide: true,
        sourceUrl: SPEEDWAY
      },
      {
        label: "Parking",
        text: "Free general parking (the FAQ says it is always free). Premium parking from US$35 (current listing).",
        wide: true,
        sourceUrl: FAQS
      },
      {
        label: "Last IndyCar race here",
        text: "May 1, 2010",
        sourceUrl: HONDA_2010_REPORT
      }
    ],
    note: [
      link("Find tickets", SPEEDWAY),
      " on the speedway's official site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: NASCAR_WEEKEND,
    blocks: [
      {
        paragraphs: [
          "The race start is published: IndyCar's schedule lists 3:00 PM ET, which is 2:00 PM at the track. Practice, qualifying and gate times aren't announced. NASCAR says tune-in times will follow \"in the coming weeks\"."
        ]
      },
      {
        days: [
          {
            date: "2027-05-07",
            dateText: "Friday, May 7",
            items: [{ text: "ARCA race" }]
          },
          {
            date: "2027-05-08",
            dateText: "Saturday, May 8",
            items: [
              {
                time: "2:00 PM",
                text: "Race. IndyCar's schedule lists the start at 3:00 PM ET, which is 2:00 PM at the track."
              },
              { text: "A NASCAR Truck Series race. Time: Not listed yet." }
            ]
          },
          {
            date: "2027-05-09",
            dateText: "Sunday, May 9",
            items: [{ text: "NASCAR Cup Series race (the AdventHealth 400)" }]
          }
        ]
      },
      {
        paragraphs: [
          "Gate times, practice and qualifying times: Not listed yet."
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: SPEEDWAY,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, Kansas Speedway, through its own site. Tickets are on sale, but the speedway's pages don't list a price for the May 8 grandstand seats yet."
        ]
      },
      {
        paragraphs: [{ lead: "Grandstand tickets:", text: "Not listed yet." }]
      },
      {
        paragraphs: [
          "Add-ons and parking from the speedway's general FAQ and its spring weekend page (the page that lists IndyCar on Saturday, May 8):"
        ]
      },
      {
        list: {
          items: [
            { lead: "FanWalk:", text: KANSAS_FANWALK_TEXT },
            { lead: "Premium parking:", text: KANSAS_PREMIUM_PARKING_TEXT },
            {
              lead: "General parking:",
              text: "free. The FAQ says it is always free."
            },
            {
              lead: "GOVX discount:",
              text: "15% (current listing on the spring weekend page)."
            }
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Children:",
            text: "The FAQ says children aged 12 and under are free with an accompanying adult for the NASCAR Truck Series and the NASCAR O'Reilly Auto Parts Series. It doesn't say whether that covers IndyCar day. Not listed yet."
          }
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: MAPS,
    blocks: [
      { paragraphs: ["Grandstands run along the frontstretch."] },
      {
        list: {
          items: [
            { lead: "Lower grandstands:", text: "sections 101–160." },
            { lead: "Upper grandstands:", text: "sections 200–254." },
            { lead: "Seats:", text: "every grandstand seat has a back." },
            { lead: "Gates:", text: "A (east), B (centre) and C (west)." }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: price and view for each section, and which sections the IndyCar ticket covers."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: FAQS,
    blocks: [
      { paragraphs: ["From the speedway's FAQ (an all-event page):"] },
      {
        list: {
          items: [
            {
              lead: "Bags:",
              text: "up to 46 × 46 × 36 cm (18 × 18 × 14 inches). Two per person."
            },
            {
              lead: "Cooler:",
              text: "one soft-sided cooler per person, up to 36 × 36 × 36 cm (14 × 14 × 14 inches)."
            },
            {
              lead: "Food and drink:",
              text: "allowed. Alcohol is allowed in your cooler. No glass."
            },
            { lead: "Seat cushions:", text: "allowed, without metal." },
            {
              lead: "Umbrellas:",
              text: "allowed, but not open in the grandstands."
            },
            {
              lead: "Not allowed:",
              text: "hard coolers, collapsible chairs, tripods and drones."
            },
            {
              lead: "Payment:",
              text: "the speedway is cashless. Cash is not accepted."
            }
          ]
        }
      },
      { paragraphs: ["Mobile tickets and guest Wi-Fi: Not listed yet."] }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      {
        paragraphs: [
          "From the speedway's FAQ and its parking and directions page:"
        ]
      },
      {
        tips: [
          tip(
            "Parking is on grass lots.",
            "General parking is free and first come, first served. How early to arrive: Not listed yet.",
            "Kansas Speedway FAQ",
            FAQS
          ),
          tip(
            "Need help?",
            "Text KSFAN, then your location and the issue, to 69050.",
            "Kansas Speedway FAQ",
            FAQS
          ),
          tip(
            "Rideshare:",
            "use the Transportation Plaza near Gate C.",
            "Kansas Speedway parking, directions and rideshare",
            PARKING
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar at Kansas",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above. IndyCar hasn't raced at Kansas since 2010, so these tips are from fans at NASCAR weekends at Kansas.",
    cards: [
      {
        title: "Sun",
        text: 'A fan at the NASCAR Cup weekend in April 2026, writing about the Sunday morning on-track fan walk, said, "This was also the time that I would start to get an extreme sunburn."',
        reports: [
          {
            label:
              "A fan's account, April 2026, from fans at NASCAR weekends at Kansas",
            links: [
              link(
                "The Spartan Spin",
                "https://spartanspin.com/11417/showcase/nascar-kansas-speedway-experience/"
              )
            ]
          }
        ]
      },
      {
        title: "Getting around from the infield",
        text: 'The same fan, camping in the Turn 4 infield at that NASCAR weekend, said that to reach the grandstands, "we had to walk all the way across the infield to go to a pedestrian tunnel that goes under turn one, which was a little over a half mile." A little over half a mile is a little over 0.8 km.',
        reports: [
          {
            label:
              "A fan's account, April 2026, from fans at NASCAR weekends at Kansas",
            links: [
              link(
                "The Spartan Spin",
                "https://spartanspin.com/11417/showcase/nascar-kansas-speedway-experience/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 1 fan at a NASCAR weekend at Kansas, April 2026. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: HONDA_2010_REPORT,
    blocks: [
      {
        paragraphs: [
          "IndyCar did not race at Kansas in 2026. The last IndyCar race here was on Saturday, May 1, 2010: the Road Runner Turbo Indy 300, 200 laps."
        ]
      },
      {
        table: {
          columns: ["2010 result", "Driver"],
          rows: [
            [
              "1",
              "Scott Dixon. He led 167 laps and averaged 265.1 km/h (164.741 mph)."
            ],
            ["2", "Dario Franchitti"],
            ["3", "Tony Kanaan"],
            ["4", "Helio Castroneves"],
            ["5", "Ryan Hunter-Reay"]
          ]
        }
      },
      {
        paragraphs: [
          "Kansas hosted two of the 10 closest finishes in IndyCar history: Buddy Rice by 0.0051 seconds in 2004, and Tony Kanaan by 0.012 seconds in 2005.",
          "On November 20, 2026, IndyCar ran an aero test at Kansas. Pato O'Ward and Will Power did 257 combined laps, the first IndyCar laps at the speedway since 2010."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Kansas?",
      answer:
        "Saturday, May 8, 2027. The race weekend is May 7–9, 2027, shared with NASCAR."
    },
    {
      question: "What time does the race start?",
      answer:
        "2:00 PM at the track on Saturday, May 8, 2027 (3:00 PM ET), as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        "Not listed yet. The speedway hasn't published grandstand prices for May 8."
    },
    {
      question: "Is parking free?",
      answer:
        "Yes. The FAQ says general parking is always free. Premium parking is from US$35 (current listing)."
    },
    {
      question: "Can I bring a cooler?",
      answer:
        "Yes. One soft-sided cooler per person, up to 36 × 36 × 36 cm (14 × 14 × 14 inches). Alcohol is allowed in it. No glass."
    },
    {
      question: "Can I bring a chair?",
      answer:
        "Collapsible chairs aren't allowed. Seat cushions without metal are."
    },
    {
      question: "When did IndyCar last race at Kansas?",
      answer: "On May 1, 2010. Scott Dixon won."
    },
    {
      question: "Which TV channel shows the race?",
      answer: "FOX."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "IndyCar",
        text: [
          source(
            "Kansas returns to the IndyCar calendar for 2027, November 24, 2026",
            INDYCAR_KANSAS_2027
          ),
          ", ",
          {
            text: "2027 schedule (race start), checked December 21, 2026",
            url: INDYCAR_SCHEDULE,
            checkedOn: "2026-12-21"
          }
        ]
      },
      {
        publisher: "NASCAR",
        text: [
          source(
            "Kansas Speedway 2027 IndyCar and NASCAR weekend schedule, November 24, 2026",
            NASCAR_WEEKEND
          )
        ]
      },
      {
        publisher: "Kansas Speedway",
        text: [
          source("official site", SPEEDWAY),
          ", ",
          source("spring race weekend page", SPRING_WEEKEND),
          ", ",
          source("parking, directions and rideshare", PARKING),
          ", ",
          source("FAQ", FAQS),
          " and ",
          source("maps", MAPS)
        ]
      },
      {
        publisher: "Honda",
        text: [
          source(
            "Road Runner Turbo Indy 300 race report, May 1, 2010",
            HONDA_2010_REPORT
          )
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Kansas Speedway" },
      {
        label: "Where",
        text: "400 Speedway Blvd, Kansas City, Kansas 66111",
        wide: true,
        sourceUrl: PARKING
      },
      {
        label: "Layout",
        text: "1.5-mile (2.4 km) tri-oval",
        sourceUrl: TRACK_HISTORY
      },
      {
        label: "Banking",
        text: "17–20 degrees in the turns",
        sourceUrl: TRACK_HISTORY
      },
      {
        label: "Size",
        text: "Over 1,200 acres (about 490 hectares)",
        sourceUrl: TRACK_HISTORY
      },
      {
        label: "Race in 2027",
        text: "IndyCar at Kansas, Saturday, May 8",
        wide: true,
        sourceUrl: INDYCAR_KANSAS_2027
      },
      {
        label: "Gates",
        text: "A (east), B (centre) and C (west)",
        sourceUrl: MAPS
      },
      {
        label: "Nearest airport",
        text: "Kansas City International Airport (MCI), about 23 miles (37.4 km)",
        wide: true
      }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    sourceUrl: TRACK_HISTORY,
    blocks: [
      {
        list: {
          items: [
            { lead: "Layout:", text: "a 1.5-mile (2.4 km) tri-oval." },
            {
              lead: "Banking:",
              text: "17–20 degrees in the turns, 9–11 degrees on the frontstretch and 5 degrees on the backstretch."
            },
            { lead: "Size:", text: "over 1,200 acres (about 490 hectares)." },
            {
              lead: "Grandstands:",
              text: "lower sections 101–160 and upper sections 200–254, along the frontstretch."
            },
            { lead: "Seats:", text: "every grandstand seat has a back." },
            { lead: "Race distance:", text: "Not announced yet." },
            { lead: "Capacity:", text: "Not listed yet." },
            {
              lead: "Last IndyCar race here:",
              text: "May 1, 2010. Scott Dixon won."
            },
            {
              lead: "Track map:",
              text: [link("speedway maps", MAPS), " (opens in a new tab)."]
            }
          ]
        }
      }
    ]
  },
  gettingThere: {
    key: "getting-there",
    title: "Getting there",
    sourceUrl: PARKING,
    blocks: [
      {
        paragraphs: ["Address: 400 Speedway Blvd, Kansas City, Kansas 66111."]
      },
      {
        list: {
          title: "Driving and parking",
          items: [
            "The arrival and parking rules below are the speedway's usual race-day rules. An IndyCar plan for 2027 is not published yet.",
            {
              lead: "From I-70:",
              text: "take exit 410 (110th Street). Usually, you are routed to Speedway Boulevard, and attendants direct you to Talladega Drive."
            },
            {
              lead: "Other approaches:",
              text: "State Avenue, and I-435 and Parallel Parkway. Usually, from east of I-435 you take State Avenue west. From I-435, expect delays: officials close the State Avenue exit when it backs up, so the speedway recommends the Parallel Parkway exit, then 110th Street (turn left near Target and JCPenney) back to State Avenue."
            },
            {
              lead: "Parking:",
              text: "free grass lots, first come, first served. Usually, you use all lanes on State Avenue, and entry gates close from east to west as the lots fill. Do not park south of Speedway Boulevard. How early to arrive: Not listed yet."
            },
            {
              lead: "Premium parking passes:",
              text: "usually physical only, with no digital passes. They are mailed up to three weeks before the race, and after that they are sold in person at the box office at 400 Speedway Blvd."
            }
          ]
        }
      },
      {
        list: {
          items: [
            {
              lead: "Rideshare:",
              text: "the Transportation Plaza near Gate C. Usually, taxis, hotel shuttles and rideshare cars come in from Village West Parkway onto Martinsville Drive, then west on Daytona Drive and right onto Talladega Drive."
            },
            {
              lead: "Airport:",
              text: "Kansas City International Airport (MCI). Hire a car, or take a taxi or rideshare. The road distance from the airport to the speedway: about 23 miles (37.4 km), about 32 minutes by road."
            },
            {
              lead: "Train or bus:",
              text: "usually there is no dedicated race-day transit to the speedway. Check RideKC for race-day service before you travel."
            }
          ]
        }
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: FAQS,
    blocks: [
      {
        paragraphs: [
          "Gate A is on the east side, Gate B in the centre and Gate C on the west.",
          "General parking is free. The FAQ says it is always free. Premium parking is from US$35 (current listing)."
        ]
      },
      {
        list: {
          title: "Rideshare",
          items: [
            "Rideshare drop-off and pick-up is at the Transportation Plaza near Gate C.",
            "Usually, taxis, hotel shuttles and rideshare cars come in from Village West Parkway onto Martinsville Drive, then west on Daytona Drive and right onto Talladega Drive. After the race they leave via Daytona Drive east to Martinsville Drive, following the traffic attendants."
          ]
        }
      },
      {
        list: {
          title: "After the race",
          items: [
            "Usually, if you park in the Legends shopping area, you cannot cross State Avenue until the traffic clears, so the speedway recommends its own lots.",
            "Usually, Guest Services golf carts wait on Daytona Drive at the walkways from ticket gates A, B and C, and run to the red and white tents on California Drive.",
            "Usually, speedway trams take camping guests to the grandstands all weekend."
          ]
        }
      },
      {
        paragraphs: [
          "The speedway is cashless.",
          "Shuttles and an IndyCar-day traffic plan: Not listed yet."
        ]
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    blocks: [
      {
        paragraphs: [
          "The speedway has no official hotel list. Drive times to the speedway from each area: Not listed yet."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Village West and Legends (Kansas City, KS):",
              text: "the speedway's own district. Hotel shuttles and rideshare use the Transportation Plaza near Gate C."
            },
            {
              lead: "Downtown Kansas City, Kansas:",
              text: "a car or rideshare is the practical way to the race."
            },
            {
              lead: "Downtown Kansas City, Missouri (Power & Light):",
              text: "the largest hotel base in the area."
            }
          ]
        }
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
      question: "Where is Kansas Speedway?",
      answer: "At 400 Speedway Blvd, Kansas City, Kansas 66111."
    },
    {
      question: "How far is the circuit from the airport?",
      answer: "About 23 miles (37.4 km), about 32 minutes by road."
    },
    {
      question: "Which highway exit do I take?",
      answer:
        "I-70 exit 410 (110th Street). State Avenue and I-435 with Parallel Parkway also lead to the speedway."
    },
    {
      question: "Is parking free?",
      answer:
        "Yes. The FAQ says general parking is always free. It is on grass lots, first come, first served. Premium parking is from US$35 (current listing)."
    },
    { question: "How early should I arrive?", answer: "Not listed yet." },
    {
      question: "Where do rideshares stop?",
      answer: "At the Transportation Plaza near Gate C."
    },
    {
      question: "How big is the track?",
      answer: "A 1.5-mile (2.4 km) tri-oval."
    },
    { question: "Is there a lap record?", answer: "Not listed yet." }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Kansas Speedway",
        text: [
          source("parking, directions and rideshare", PARKING),
          ", ",
          source("FAQ", FAQS),
          ", ",
          source("transportation", TRANSPORTATION),
          ", ",
          source(
            "2026 ride-share and hotel-shuttle map (PDF)",
            RIDE_SHARE_MAP_2026
          ),
          ", ",
          source("maps", MAPS),
          " and ",
          source("track history", TRACK_HISTORY)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source(
            "Kansas returns to the IndyCar calendar for 2027, November 24, 2026",
            INDYCAR_KANSAS_2027
          )
        ]
      },
      {
        publisher: "Honda",
        text: [
          source(
            "Road Runner Turbo Indy 300 race report, May 1, 2010",
            HONDA_2010_REPORT
          )
        ]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const START_TIME = {
  text: factText(RACE_PAGE.atAGlance, "Race start"),
  provisional: true
}

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: START_TIME,
    scheduleProvisional: true,
    lowestPrice: { amount: null, currency: "USD", blankReason: "checkout_only" }
  },
  heroDateText: "May 7–9, 2027",
  placeText: "Kansas City, Kansas, USA",
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "IndyCar race day"),
      meta: START_TIME.text,
      state: "warn"
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: "May 7–9, 2027",
      meta: "A joint weekend with NASCAR"
    },
    {
      icon: "gauge",
      label: "Track",
      value: factText(RACE_PAGE.atAGlance, "Track"),
      meta: factText(CIRCUIT_GUIDE.atAGlance, "Banking")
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
      icon: "parking",
      label: "Parking",
      value: "Free general parking",
      meta: "The FAQ says it is always free. Premium parking from US$35 (current listing)."
    },
    {
      icon: "flag",
      label: "Last IndyCar race here",
      value: factText(RACE_PAGE.atAGlance, "Last IndyCar race here")
    },
    {
      icon: "flag",
      label: "On TV",
      value: factText(RACE_PAGE.atAGlance, "On TV")
    }
  ],
  tileRowLabels: [
    "IndyCar race day",
    "Race weekend",
    "Track",
    "Distance",
    "Tickets",
    "Parking",
    "Last IndyCar race here",
    "On TV",
    "Race start"
  ],
  trackCaption: factText(RACE_PAGE.atAGlance, "Track"),
  priceCards: [
    {
      title: "FanWalk",
      covers: unknownCoverage,
      price: priceRange(KANSAS_FANWALK_TEXT).low,
      from: true,
      summary:
        "Only valid with grandstand admission, and only on days that are not NASCAR Cup Series race days.",
      includes: [
        { included: true, text: "Saturday, May 8 is one of those days." }
      ],
      foot: "Current listing on the spring weekend page."
    },
    {
      title: "Premium parking",
      covers: unknownCoverage,
      price: priceRange(KANSAS_PREMIUM_PARKING_TEXT).low,
      from: true,
      summary: "General parking is free. The FAQ says it is always free.",
      includes: [],
      foot: "Current listing on the FAQ."
    }
  ],
  sellerCta: "Buy from the speedway",
  seating: null,
  mapKey: [
    {
      title: "Transportation Plaza",
      text: "Rideshare drop-off and pick-up, near Gate C."
    },
    { title: "Gates", text: "A (east), B (centre) and C (west)." },
    { title: "Parking", text: "Free grass lots, first come, first served." }
  ],
  airports: [
    {
      code: "MCI",
      name: "Kansas City International Airport",
      distanceKm: 37.4,
      notes: [
        "About 32 minutes by road.",
        "Hire a car, or take a taxi or rideshare."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Village West and Legends (Kansas City, KS)",
      distanceKm: null,
      note: "The speedway's own district. Hotel shuttles and rideshare use the Transportation Plaza near Gate C."
    },
    {
      name: "Downtown Kansas City, Kansas",
      distanceKm: null,
      note: "A car or rideshare is the practical way to the race."
    },
    {
      name: "Downtown Kansas City, Missouri (Power & Light)",
      distanceKm: null,
      note: "The largest hotel base in the area."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "Driving and parking"),
    travelMode(CIRCUIT_GUIDE.gettingAround, "rideshare", "Rideshare"),
    travelMode(CIRCUIT_GUIDE.gettingAround, "bus", "After the race")
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1)
  ]
}

export const KANSAS_SPEEDWAY: IndyCarVenue = {
  slug: "kansas-speedway",
  name: "Kansas Speedway",
  status: "built",
  eventName: KANSAS_2027_DISPLAY_TITLE,
  weekend: { start: "2027-05-07", end: "2027-05-09" },
  raceDays: ["2027-05-08"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
