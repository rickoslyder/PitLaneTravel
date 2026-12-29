import { unknownCoverage } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, priceRange, travelMode } from "./template-data"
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
 * World Wide Technology Raceway: the 2027 IndyCar at Gateway race page, then
 * the circuit's IndyCar guide. Prices and what is on sale are as of
 * December 7, 2026, and the schedule is provisional.
 */

const CHECKED_ON = "2026-12-07"

const RACEWAY = "https://wwtraceway.com/"
const RACE_2027 =
  "https://wwtraceway.com/ntt-indycar-series-returns-to-world-wide-technology-raceway-june-12-13-2027/"
const ON_SALE_2027 =
  "https://wwtraceway.com/tickets-on-sale-for-2027-nascar-indycar-and-nhra-events-at-world-wide-technology-raceway/"
const INDY_NXT_2027 =
  "https://wwtraceway.com/indy-nxt-by-firestone-set-for-2027-return-to-world-wide-technology-raceway/"
const GATE_GUIDELINES = "https://wwtraceway.com/gatewaymsp-gate-guidelines/"
const SEATING_CHART = "https://wwtraceway.com/seating-chart/"
const ON_SALE_2025 =
  "https://wwtraceway.com/tickets-on-sale-beginning-today-for-2025-bommarito-automotive-group-500-indycar-weekend/"
const SCHEDULE_2026 =
  "https://wwtraceway.com/bommarito-automotive-group-500-june-indycar-race-weekend-schedule-released/"
const FREE_FRIDAY_2026 =
  "https://wwtraceway.com/free-friday-presented-by-discover-downstate-illinois-opens-bommarito-automotive-group-500-indycar-weekend/"
const ROUTES_2026 = "https://wwtraceway.com/indycar-race-day-routes/"
const RACE_REPORT_2026 =
  "https://wwtraceway.com/newgarden-surges-to-record-sixth-bommarito-automotive-group-500-victory/"
const MAP_DIRECTIONS = "https://wwtraceway.com/map-directions/"
const CAMPING = "https://wwtraceway.com/camping-amenities/"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/WWTR"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/WWTR"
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

/**
 * The race title as the race page shows it. Open: the raceway has not
 * announced its 2027 title, so the page uses the place name.
 */
export const GATEWAY_2027_DISPLAY_TITLE = "IndyCar at Gateway 2027"

/** Open: the 2027 ticket price line, as the official seller's listing shows it. */
export const GATEWAY_TICKET_PRICE_TEXT = "Tickets from US$45 (current listing)."

/** Open: the 2027 parking or camping price line. */
export const GATEWAY_PARKING_PRICE_TEXT =
  "Parking or camping from US$79 (current listing)."

/** What the page says where a race name would go. The 2027 title is not announced. */
export const GATEWAY_OFFICIAL_NAME_TEXT = "Title to be announced"

const RACE_PAGE: IndyCarRacePage = {
  title: GATEWAY_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale since November 14, 2026. Prices are not published yet. Race starts 7:00 PM at the track (8:00 PM ET) on Sunday, June 13, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar returns to World Wide Technology Raceway, also called Gateway, in Madison, Illinois, on Sunday, June 13, 2027. It is a single race, run at night and shown on FOX. It falls two weeks after the Indy 500.",
          "The raceway lists events from June 12. INDY NXT by Firestone returns as a support series. The raceway will announce the rest of the support programme and the entertainment later."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar at Gateway. A single race.",
        wide: true,
        sourceUrl: RACE_2027
      },
      {
        label: "Circuit",
        text: "World Wide Technology Raceway, Madison, Illinois",
        wide: true,
        sourceUrl: RACEWAY
      },
      {
        label: "Race weekend",
        text: "Events from June 12, 2027",
        wide: true,
        sourceUrl: RACE_2027
      },
      {
        label: "Race day",
        text: "Sunday, June 13, 2027",
        sourceUrl: RACE_2027
      },
      {
        label: "Race start",
        text: "7:00 PM at the track (8:00 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not announced yet. In 2026 it was 260 laps (523 km, 325 miles).",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2026
      },
      {
        label: "Support series",
        text: "INDY NXT by Firestone. More: Not listed yet.",
        wide: true,
        sourceUrl: INDY_NXT_2027
      },
      {
        label: "Tickets",
        text: "On sale since November 14, 2026. From US$45 (current listing).",
        wide: true,
        sourceUrl: ON_SALE_2027
      },
      {
        label: "On TV",
        text: "FOX, as a night race",
        wide: true,
        sourceUrl: RACE_2027
      },
      {
        label: "Ticket office",
        text: "+1 618 215 8888, ext. 1",
        sourceUrl: RACEWAY
      }
    ],
    note: [
      link("Find tickets", RACEWAY),
      " on the raceway's official site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: RACE_2027,
    blocks: [
      {
        paragraphs: [
          "The race start is published: IndyCar's schedule lists 8:00 PM ET, which is 7:00 PM at the track. The raceway's own timetable, with practice, qualifying and gate times, is \"announced at a later date\". The raceway lists events from June 12 and the race on Sunday, June 13."
        ]
      },
      {
        days: [
          {
            date: "2027-06-12",
            dateText: "Events from June 12",
            items: [{ text: "Not listed yet" }]
          },
          {
            date: "2027-06-13",
            dateText: "Sunday, June 13",
            items: [
              {
                time: "7:00 PM",
                text: "Race at night. IndyCar's schedule lists the start at 8:00 PM ET, which is 7:00 PM at the track."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 weekend, for reference only.",
            text: "These are 2026 times in Central Time. They aren't a promise for 2027."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "Programme"],
          rows: [
            cells(
              "Friday, June 5, 2026 | From 5:00 PM: Free Friday. Guided track walk, garage preview 5:00 PM–7:00 PM and a campground concert."
            ),
            cells(
              "Saturday, June 6, 2026 | IndyCar practice 11:30 AM. INDY NXT practice 2:05 PM. IndyCar qualifying 3:35 PM. INDY NXT qualifying 5:05 PM. INDY NXT autographs 6:30 PM. IndyCar high-line practice 7:05 PM. IndyCar final practice 8:00 PM."
            ),
            cells(
              "Sunday, June 7, 2026 | Silver Crown practice 12:00 PM. Silver Crown qualifying 1:45 PM. IndyCar autographs 3:00 PM. INDY NXT race 4:30 PM. Silver Crown race 5:45 PM. Driver introductions 7:30 PM. IndyCar green flag 8:00 PM CT."
            )
          ]
        }
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: ON_SALE_2027,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, World Wide Technology Raceway. Tickets for the 2027 NASCAR, IndyCar and NHRA events went on sale on November 14, 2026. Renewals ran to October 31, 2026."
        ]
      },
      {
        paragraphs: [
          {
            lead: "2027 prices, current listing.",
            text: "The raceway's own pages don't print a price, but its \"Buy tickets now\" button goes to its official ticket seller. That listing shows:"
          }
        ]
      },
      {
        list: {
          items: [GATEWAY_TICKET_PRICE_TEXT, GATEWAY_PARKING_PRICE_TEXT]
        }
      },
      {
        paragraphs: [
          ["Buy through the raceway's ", link("official site", RACEWAY), "."]
        ]
      },
      {
        list: {
          title: "Seat types",
          items: [
            "The raceway's older seating chart lists Checkered Flag, Red Reserved and general admission seats.",
            "Its 2025 on-sale offer also named a Gold Finish Line grandstand.",
            "Everyone needs a grandstand ticket, whatever their age.",
            "Seat names, views and prices for 2027: Not listed yet."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Contact:",
            text: "the ticket office, +1 618 215 8888, ext. 1, or info@wwtraceway.com."
          }
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: SEATING_CHART,
    blocks: [
      {
        paragraphs: [
          "The raceway hasn't published its 2027 grandstands or their views."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Seat types:",
              text: "Checkered Flag, Red Reserved and general admission, on the older chart."
            },
            {
              lead: "Gold Finish Line:",
              text: "named in the 2025 on-sale offer."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: which grandstands are on sale for 2027, what each looks onto and what each costs."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: GATE_GUIDELINES,
    blocks: [
      {
        paragraphs: [
          "These are the raceway's general gate guidelines. It hasn't said whether anything changes for the IndyCar weekend."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Cooler:",
              text: "one soft cooler up to 36 × 36 × 36 cm (14 × 14 × 14 inches), plus one carry-in item."
            },
            {
              lead: "Drinks:",
              text: "plastic bottles and aluminium cans are fine. No alcohol and no glass."
            },
            { lead: "Bags:", text: "clear bags are encouraged." },
            {
              lead: "Allowed:",
              text: "binoculars, scanners, cameras and seat cushions."
            },
            {
              lead: "Strollers:",
              text: "on the concourse only, not in the stands."
            },
            { lead: "Track radio:", text: "the track PA is on 106.7 FM." },
            {
              lead: "Not allowed:",
              text: "umbrellas, folding chairs, bicycles (campers after hours only), scooters, skateboards, golf carts, pets (service animals excepted), aerosols, balloons, laser pointers, drones and glass."
            },
            { lead: "Smoking:", text: "designated concourse areas only." }
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the raceway's own pages:"] },
      {
        tips: [
          tip(
            "Start with Free Friday.",
            "In 2026 it opened the weekend with a track walk and a garage preview. The 2027 plan: Not listed yet.",
            "World Wide Technology Raceway Free Friday 2026",
            FREE_FRIDAY_2026
          ),
          tip(
            "Buy Purple lot parking in advance.",
            "The raceway's 2026 routes page says it is advance only.",
            "World Wide Technology Raceway IndyCar race-day routes, 2026",
            ROUTES_2026
          ),
          tip(
            "Take ear protection and a cushion.",
            "The gate guidelines allow cushions.",
            "World Wide Technology Raceway gate guidelines",
            GATE_GUIDELINES
          ),
          tip(
            "Check the directions page.",
            "It has routes from St. Louis Lambert airport, downtown and other directions.",
            "World Wide Technology Raceway map and directions",
            MAP_DIRECTIONS
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar at Gateway",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Where to sit: general admission",
        text: 'A fan said, "General Admission is only good for the bottom few rows of the main grandstand. The view there isn\'t bad for the price."',
        reports: [
          {
            label: "A fan on TrackForum, July 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7217206-bommarito-500-ticket-questions"
              )
            ]
          }
        ]
      },
      {
        title: "Where to sit: high towards Turn 1",
        text: 'Another fan said, "You want to sit high towards turn 1, otherwise you\'re kind of fence blind."',
        reports: [
          {
            label: "A fan on TrackForum, July 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7217206-bommarito-500-ticket-questions"
              )
            ]
          }
        ]
      },
      {
        title: "Where to sit, and shade",
        text: 'A fan said, "I\'d much rather be at the entrance to 1 or the exit of four...or in the daytime in the shade high in the middle."',
        reports: [
          {
            label: "A fan on TrackForum, January 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7135324-milwaukee-mile"
              )
            ]
          }
        ]
      },
      {
        title: "Shade in the garages",
        text: 'A fan at the August 2024 race said "being able to walk through the garages in the shade was really nice."',
        reports: [
          {
            label: "A fan on Reddit, approx. August 2024",
            links: [
              link(
                "r/INDYCAR",
                "https://www.reddit.com/r/INDYCAR/comments/1f1ayby/gateway_recap/"
              )
            ]
          }
        ]
      },
      {
        title: "Heat: misting stations",
        text: 'A fan at the August 2024 race said "there are misting stations to provide a short respite from the heat." These two heat and shade reports are from the August 2024 race. The race has since moved to June.',
        reports: [
          {
            label: "A fan blog, August 2024",
            links: [
              link(
                "The Pit Window",
                "https://thepitwindow.blog/2024/08/17/world-wide-technology-raceway-dresses-up/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 5 fans on TrackForum, Reddit and The Pit Window, January 2024 to August 2024. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT_2026,
    blocks: [
      {
        paragraphs: [
          "The 10th Bommarito Automotive Group 500 presented by Axalta and Valvoline was on Sunday, June 7, 2026."
        ]
      },
      {
        table: {
          columns: ["2026 result", "Driver"],
          rows: [
            [
              "1",
              "Josef Newgarden, from eighth on the grid. It was a record sixth win at the raceway. He won by 0.6613 seconds."
            ],
            ["2", "Marcus Ericsson"],
            ["3", "Christian Rasmussen"],
            ["4", "Rinus VeeKay"],
            ["5", "Scott McLaughlin"]
          ]
        }
      },
      {
        paragraphs: [
          "Alex Palou took pole. The race ran 260 laps. There were 268 passes, a track record, and two weather red flags.",
          "Myles Rowe won the INDY NXT race from 24th on the grid, a series record."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Gateway?",
      answer: "Sunday, June 13, 2027. The raceway lists events from June 12."
    },
    {
      question: "Is it one race or two?",
      answer: "One race, on Sunday, June 13, 2027."
    },
    {
      question: "What time does the race start?",
      answer:
        "7:00 PM at the track on Sunday, June 13, 2027 (8:00 PM ET), as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027. In 2026 the green flag was at 8:00 PM Central Time."
    },
    {
      question: "How much are tickets?",
      answer:
        "From US$45 (current listing). Tickets have been on sale since November 14, 2026."
    },
    {
      question: "Who races on the support card?",
      answer:
        "INDY NXT by Firestone returns. The raceway will announce the rest later."
    },
    {
      question: "Can I bring a cooler?",
      answer:
        "The gate guidelines allow one soft cooler up to 36 × 36 × 36 cm (14 × 14 × 14 inches), plus one carry-in item. No alcohol and no glass."
    },
    {
      question: "Can I bring an umbrella or a folding chair?",
      answer: "No. Both are on the not-allowed list."
    },
    {
      question: "Is there public transport to the track?",
      answer:
        "The raceway hasn't published any public transit or shuttle. Its gate guidelines page lists charter-bus partners."
    },
    {
      question: "How far is the track from St. Louis?",
      answer:
        "About 7 miles (11 km) from downtown St. Louis by road, about 14 minutes. See Getting there below."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "World Wide Technology Raceway",
        text: [source("NTT IndyCar Series returns June 12–13, 2027", RACE_2027)]
      },
      {
        publisher: "World Wide Technology Raceway",
        text: [
          source(
            "Tickets on sale for 2027 NASCAR, IndyCar and NHRA events",
            ON_SALE_2027
          )
        ]
      },
      {
        publisher: "World Wide Technology Raceway",
        text: [source("INDY NXT set for 2027 return", INDY_NXT_2027)]
      },
      {
        publisher: "World Wide Technology Raceway",
        text: [
          source("Gate guidelines", GATE_GUIDELINES),
          ", ",
          source("seating chart", SEATING_CHART),
          " and ",
          source("2025 on-sale offer", ON_SALE_2025)
        ]
      },
      {
        publisher: "World Wide Technology Raceway",
        text: [
          source("2026 weekend schedule", SCHEDULE_2026),
          ", ",
          source("Free Friday 2026", FREE_FRIDAY_2026),
          " and ",
          source("IndyCar race-day routes", ROUTES_2026)
        ]
      },
      {
        publisher: "World Wide Technology Raceway",
        text: [source("2026 race report", RACE_REPORT_2026)]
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
          source("2027 event page", INDYCAR_EVENT_2027),
          " and ",
          source("2026 event page", INDYCAR_EVENT_2026)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "World Wide Technology Raceway" },
      {
        label: "Where",
        text: "700 Raceway Blvd, Madison, Illinois 62060, near St. Louis",
        wide: true,
        sourceUrl: MAP_DIRECTIONS
      },
      {
        label: "Layout",
        text: "1.2 miles (2.0 km) oval, officially 1.25 miles, egg-shaped, with varying banking",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Also on site",
        text: "A quarter-mile drag strip and a 2.0-mile (3.2 km) road course",
        wide: true,
        sourceUrl: RACEWAY
      },
      {
        label: "Size",
        text: "700 acres (about 283 hectares)",
        sourceUrl: RACEWAY
      },
      {
        label: "Race in 2027",
        text: "IndyCar at Gateway, Sunday, June 13",
        wide: true,
        sourceUrl: RACE_2027
      },
      {
        label: "Nearest airport",
        text: "St. Louis Lambert, about 19 miles (30 km)",
        wide: true
      },
      { label: "Downtown St. Louis", text: "About 7 miles (11 km)", wide: true }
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
              lead: "Layout:",
              text: "a 1.2 miles (2.0 km) oval, officially 1.25 miles, egg-shaped, with varying banking."
            },
            {
              lead: "Race distance:",
              text: "not announced for 2027. In 2026 it was 260 laps (523 km, 325 miles)."
            },
            {
              lead: "Also on site:",
              text: "a quarter-mile (about 0.4 km) drag strip and a 2.0-mile (3.2 km) road course."
            },
            { lead: "Size:", text: "700 acres (about 283 hectares)." },
            {
              lead: "Records:",
              text: "a record 268 passes in the 2026 race. Josef Newgarden holds the record for most wins here, with six."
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
    sourceUrl: MAP_DIRECTIONS,
    blocks: [
      { paragraphs: ["Address: 700 Raceway Blvd, Madison, Illinois 62060."] },
      {
        list: {
          title: "By road",
          items: [
            "Off I-55/70. Take the IL-203 North exit and turn left at the first light (Ohio) into the track. The raceway's directions page also has routes from Lambert airport, downtown and other directions."
          ]
        }
      },
      {
        list: {
          items: [
            {
              lead: "St. Louis Lambert airport:",
              text: "about 19 miles (30 km), about 29 minutes by road. Take I-70 East across the Stan Musial Veterans Memorial Bridge, then I-55 North, and leave at the IL-203 North exit."
            },
            {
              lead: "Downtown St. Louis:",
              text: "about 7 miles (11 km), about 14 minutes by road."
            }
          ]
        }
      },
      {
        list: {
          title: "Public transit",
          items: [
            "None published. The gate guidelines page lists charter-bus partners."
          ]
        }
      },
      {
        paragraphs: [
          [
            "Distances by road are map figures, not official figures. IndyCar's ",
            link("event page", INDYCAR_EVENT_2027),
            " describes the track as 5 minutes from downtown St. Louis, which is shorter than the map figure above."
          ]
        ]
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: ROUTES_2026,
    blocks: [
      {
        paragraphs: [
          "The raceway hasn't published its 2027 parking plan. These are its 2026 lots and prices, for reference only:"
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Orange lot:",
              text: "general, accessible, Tier II and camping parking, through the Collinsville Road dirtplex entry. US$20 cash in 2026 without a hang tag."
            },
            {
              lead: "Purple lot:",
              text: "advance purchase only in 2026. It sits about 183 m (0.1 miles) past the main gate."
            },
            { lead: 'Day-of "North 40" lot:', text: "US$10 cash in 2026." },
            { lead: "Motorcycles:", text: "US$10 cash in 2026." },
            {
              lead: "Suite/VIP and Brown South lots:",
              text: "advance purchase only in 2026."
            }
          ]
        }
      },
      {
        paragraphs: [
          "For 2027, parking or camping starts from US$79 (current listing). Shuttles: Not listed yet."
        ]
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    sourceUrl: CAMPING,
    blocks: [
      {
        paragraphs: [
          "The raceway has no official lodging list that we could confirm. We couldn't read its lodging partners page."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Downtown St. Louis:",
              text: "about 7 miles (11 km), about 14 minutes by road."
            },
            {
              lead: "Collinsville, Illinois:",
              text: "about 11 miles (17.7 km), about 19 minutes by road."
            }
          ]
        }
      },
      {
        list: {
          title: "Camping",
          items: [
            "The raceway has camping, with separate IndyCar, NASCAR and NHRA tabs. Prices for the IndyCar weekend: Not listed yet."
          ]
        }
      },
      {
        paragraphs: [
          "Distances by road are map figures, not official figures. Hotel names, rates and availability: not listed yet."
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
      question: "Where is the track?",
      answer: "At 700 Raceway Blvd, Madison, Illinois 62060, off I-55/70."
    },
    {
      question: "How far is it from St. Louis airport?",
      answer: "About 19 miles (30 km), about 29 minutes by road."
    },
    {
      question: "How far is it from downtown St. Louis?",
      answer: "About 7 miles (11 km), about 14 minutes by road."
    },
    {
      question: "Is there parking?",
      answer:
        "Yes. In 2026 the raceway had Orange, Purple and North 40 lots. Purple lot parking was advance only. 2027 details: Not listed yet."
    },
    {
      question: "Is there a shuttle?",
      answer:
        "None is published. The gate guidelines page lists charter-bus partners."
    },
    {
      question: "Can I camp?",
      answer:
        "Yes. The raceway has camping. IndyCar weekend prices: Not listed yet."
    },
    {
      question: "How long is the track?",
      answer: "1.2 miles (2.0 km), officially 1.25 miles."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "World Wide Technology Raceway",
        text: [
          source("Map and directions", MAP_DIRECTIONS),
          ", ",
          source("IndyCar race-day routes (2026)", ROUTES_2026),
          ", ",
          source("gate guidelines", GATE_GUIDELINES),
          " and ",
          source("camping", CAMPING)
        ]
      },
      {
        publisher: "World Wide Technology Raceway",
        text: [source("NTT IndyCar Series returns June 12–13, 2027", RACE_2027)]
      },
      {
        publisher: "IndyCar",
        text: [
          source("2027 event page", INDYCAR_EVENT_2027),
          " and ",
          source("2026 event page", INDYCAR_EVENT_2026)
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

const TICKET_PRICE = priceRange(GATEWAY_TICKET_PRICE_TEXT).low
const PARKING_PRICE = priceRange(GATEWAY_PARKING_PRICE_TEXT).low

/** The race weekend card: the 2026 lots, said to be for reference only. */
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
    lowestPrice: {
      amount: TICKET_PRICE,
      currency: "USD",
      blankReason: null
    }
  },
  heroDateText: "June 12–13, 2027",
  placeText: "Madison, Illinois, near St. Louis, USA",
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
      value: GATEWAY_OFFICIAL_NAME_TEXT,
      state: "pending"
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: factText(RACE_PAGE.atAGlance, "Race weekend"),
      meta: factText(RACE_PAGE.atAGlance, "Support series")
    },
    {
      icon: "gauge",
      label: "Track",
      value: factText(CIRCUIT_GUIDE.atAGlance, "Layout")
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
      value: "From US$45 (current listing)",
      meta: "On sale since November 14, 2026."
    },
    {
      icon: "parking",
      label: "Parking or camping",
      value: "Parking or camping from US$79 (current listing)"
    },
    {
      icon: "flag",
      label: "On TV",
      value: factText(RACE_PAGE.atAGlance, "On TV")
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Support series",
    "Distance",
    "Tickets",
    "On TV",
    "Race start"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Layout"),
  priceCards: [
    {
      title: "Tickets",
      covers: unknownCoverage,
      price: TICKET_PRICE,
      from: true,
      summary:
        "The raceway's own pages don't print a price, but its \"Buy tickets now\" button goes to its official ticket seller.",
      includes: [],
      foot: "Parking or camping from US$79 (current listing).",
      featured: true
    },
    {
      title: "Parking or camping",
      covers: unknownCoverage,
      price: PARKING_PRICE,
      from: true,
      summary:
        "For 2027, parking or camping starts from US$79 (current listing).",
      includes: [],
      foot: "Shuttles: Not listed yet."
    }
  ],
  sellerCta: "Buy from the raceway",
  seating: null,
  mapKey: [
    {
      title: "Main gate",
      text: "Off I-55/70. Take the IL-203 North exit and turn left at the first light (Ohio) into the track."
    },
    {
      title: "Orange lot",
      text: "Through the Collinsville Road dirtplex entry."
    },
    {
      title: "Purple lot",
      text: "About 183 m (0.1 miles) past the main gate."
    }
  ],
  airports: [
    {
      code: "STL",
      name: "St. Louis Lambert",
      distanceKm: 30,
      notes: [
        "About 29 minutes by road.",
        "Take I-70 East across the Stan Musial Veterans Memorial Bridge, then I-55 North, and leave at the IL-203 North exit."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Downtown St. Louis",
      distanceKm: 11,
      note: "About 14 minutes by road."
    },
    {
      name: "Collinsville, Illinois",
      distanceKm: 17.7,
      note: "About 19 minutes by road."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "By road"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "bus", "Public transit"),
    RACE_WEEKEND_CARD,
    travelMode(CIRCUIT_GUIDE.whereToStay, "camping", "Camping")
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround).slice(1),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1)
  ]
}

export const WORLD_WIDE_TECHNOLOGY_RACEWAY: IndyCarVenue = {
  slug: "world-wide-technology-raceway-gateway",
  name: "World Wide Technology Raceway",
  status: "built",
  eventName: GATEWAY_2027_DISPLAY_TITLE,
  weekend: { start: "2027-06-12", end: "2027-06-13" },
  raceDays: ["2027-06-13"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
