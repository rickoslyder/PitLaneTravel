import { onDay, passFor } from "@/lib/ticket-coverage"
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
 * WeatherTech Raceway Laguna Seca: the 2027 IndyCar Grand Prix of Monterey
 * race page, then the circuit's IndyCar guide. Prices and what is on sale
 * are as of December 7, 2026, and the schedule is provisional.
 */

const CHECKED_ON = "2026-12-07"

const EVENT_PAGE =
  "https://weathertechraceway.com/pages/indycar-grand-prix-of-monterey"
const SEASON_PREVIEW =
  "https://weathertechraceway.com/pages/2027-season-preview"
const TICKET_INFO = "https://weathertechraceway.com/pages/ticket-information"
const TICKET_SHOP = "https://tickets.weathertechraceway.com"
const HOW_TO_GET_HERE = "https://weathertechraceway.com/pages/how-to-get-here"
const PLAN_YOUR_VISIT = "https://weathertechraceway.com/pages/plan-your-visit"
const CAMPING = "https://weathertechraceway.com/pages/camping"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Laguna-Seca"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/Laguna-Seca"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_BROADCAST_TIMES =
  "https://www.indycar.com/news/2026/12/12-15-nics-broadcast-times"
const INDYCAR_RACE_2026 =
  "https://www.indycar.com/news/2026/09/09-06-nics-laguna-race"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })
const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
): IndyCarFanTip => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

/** The race title as the race page shows it. */
export const LAGUNA_SECA_2027_DISPLAY_TITLE =
  "IndyCar Grand Prix of Monterey 2027"

/** Open: the adult Grounds and Paddock Pass prices, as "Pass | Price". */
export const LAGUNA_SECA_PASS_PRICES = {
  threeDay: "3-day, Friday to Sunday | US$180",
  friday: "Friday, September 3 | US$40",
  saturday: "Saturday, September 4 | US$95",
  sunday: "Sunday, September 5 | US$110"
} as const

/** Open: the Preferred Parking prices, as "Parking | Price". */
export const LAGUNA_SECA_PARKING_PRICES = {
  threeDay: "3-day | US$110",
  oneDay: "One day (Friday, Saturday or Sunday) | US$55 each"
} as const

const cells = (row: string) => row.split(" | ")
const priceOf = (line: string): number | null => priceRange(cells(line)[1]).low

const RACE_PAGE: IndyCarRacePage = {
  title: LAGUNA_SECA_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale since November 18, 2026. Race starts 11:30 AM at the track (2:30 PM ET) on Sunday, September 5, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar closes its 2027 season at WeatherTech Raceway Laguna Seca with the Grand Prix of Monterey, on September 3–5, 2027. It is the season finale and falls on US Labor Day weekend. Race day is Sunday, September 5.",
          "The raceway also marks 70 years of racing in 2027.",
          "A ticket covers Friday, Saturday and Sunday as separate days. Prices start at US$40 for a Friday. Children aged 15 and under are free with a paying adult."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar Grand Prix of Monterey. The 2027 season finale.",
        wide: true,
        sourceUrl: EVENT_PAGE
      },
      {
        label: "Circuit",
        text: "WeatherTech Raceway Laguna Seca, near Monterey, California",
        wide: true,
        sourceUrl: EVENT_PAGE
      },
      {
        label: "Race weekend",
        text: "Friday, September 3 to Sunday, September 5, 2027",
        wide: true,
        sourceUrl: EVENT_PAGE
      },
      {
        label: "Race day",
        text: "Sunday, September 5, 2027",
        sourceUrl: EVENT_PAGE
      },
      {
        label: "Race start",
        text: "11:30 AM at the track (2:30 PM ET)",
        sourceUrl: INDYCAR_BROADCAST_TIMES
      },
      {
        label: "Distance",
        text: "Not announced yet. In 2026 it was 95 laps.",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2026
      },
      {
        label: "Tickets",
        text: "3-day US$180. Friday US$40, Saturday US$95, Sunday US$110. Adult prices.",
        wide: true,
        sourceUrl: TICKET_SHOP
      },
      {
        label: "Children",
        text: "15 and under free with a paying adult",
        wide: true,
        sourceUrl: TICKET_INFO
      },
      {
        label: "Official seller",
        text: "The raceway, through its ticket shop",
        wide: true,
        sourceUrl: TICKET_SHOP
      },
      {
        label: "Airport",
        text: "Monterey Regional Airport (MRY), 7 miles (11.3 km)",
        wide: true,
        sourceUrl: HOW_TO_GET_HERE
      }
    ],
    note: [
      link("Find tickets", TICKET_SHOP),
      " on the raceway's official ticket shop (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: EVENT_PAGE,
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not yet published for 2027, and the raceway hasn't published its own timetable. Fox's coverage begins with a 30-minute prerace show at 2:30 PM ET, so the race follows it. The support-race line-up: Not listed yet."
        ]
      },
      {
        days: [
          {
            date: "2027-09-03",
            dateText: "Friday, September 3",
            items: [
              { text: "A separate ticket day. Programme: Not listed yet." }
            ]
          },
          {
            date: "2027-09-04",
            dateText: "Saturday, September 4",
            items: [
              { text: "A separate ticket day. Programme: Not listed yet." }
            ]
          },
          {
            date: "2027-09-05",
            dateText: "Sunday, September 5",
            items: [
              {
                time: "11:30 AM",
                text: "Race, the IndyCar Grand Prix of Monterey. IndyCar's schedule lists the start at 2:30 PM ET, which is 11:30 AM at the track; Fox's coverage begins then with a 30-minute prerace show, so the race follows it."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          "Gates generally open at 7:00 AM during race events and close at 10:00 PM or midnight, depending on the event."
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKET_INFO,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, the raceway, through its ticket shop. Renewals opened on November 4, 2026. Tickets went on public sale on Wednesday, November 18, 2026 at 9:00 AM PST."
        ]
      },
      {
        table: {
          columns: ["Grounds and Paddock Pass (adult)", "Price"],
          rows: Object.values(LAGUNA_SECA_PASS_PRICES).map(cells)
        }
      },
      {
        list: {
          items: [
            "The 3-day pass includes grounds and paddock access, grandstand seating near Turn 4 or Turn 11 and general parking from Friday to Sunday.",
            "Single-day passes include the same access and parking for that day.",
            "The shop says the 3-day price rises on August 20 at 5 p.m. It doesn't say which year or which time zone."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Preferred Parking",
            text: "(Green and Lakebed lot). It doesn't include admission and it is day-use only, with no overnight parking."
          }
        ]
      },
      {
        table: {
          columns: ["Parking", "Price"],
          rows: Object.values(LAGUNA_SECA_PARKING_PRICES).map(cells)
        }
      },
      {
        list: {
          title: "Discounts and rules",
          items: [
            "Children aged 15 and under are free with a paying adult.",
            "Military and first responders get 15% off general admission through GovX. The limit is six general admission tickets per event.",
            "College students get 15% off Grounds and Paddock passes. You ask by email from a school address.",
            "A Youth Legends Club rate is available for ages 5–15. Its price: Not listed yet.",
            "Everyone who enters needs a ticket."
          ]
        }
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    blocks: [
      {
        paragraphs: ["General admission gives you a choice of places to watch."]
      },
      {
        list: {
          items: [
            {
              lead: "Uncovered grandstands near Turn 4 and Turn 11.",
              text: "First come, first served."
            },
            "Hillsides near Turn 2.",
            "The hillside by the Corkscrew, Turn 8."
          ]
        }
      },
      {
        paragraphs: [
          "The 3-day pass includes grandstand seating near Turn 4 or Turn 11."
        ]
      },
      {
        paragraphs: [
          "From the raceway's facility map: the paddock is inside the circuit near Turns 10 and 11, and parking is numbered 1 to 10. There are bridges at Mission Foods Start/Finish, Tire Rack, Montage and the Corkscrew. The raceway warns that locations and access routes vary by event."
        ]
      },
      {
        paragraphs: ["Not listed yet: a price and a view for each grandstand."]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: TICKET_INFO,
    blocks: [
      { paragraphs: ["From the raceway's ticket information:"] },
      {
        list: {
          items: [
            {
              lead: "On the hillsides:",
              text: "blankets, umbrellas and folding chairs are allowed."
            },
            { lead: "Coolers:", text: "small ice chests are allowed." },
            { lead: "Glass:", text: "not allowed." },
            {
              lead: "Gates:",
              text: "generally open at 7:00 AM during race events."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Bag size and other prohibited items for the IndyCar weekend: Not listed yet."
        ]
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
            "Use the South Boundary Road entrance",
            "on major-event days.",
            "WeatherTech Raceway Laguna Seca how to get here",
            HOW_TO_GET_HERE
          ),
          tip(
            "Will-call",
            "is on the right and opens at 7:00 AM. It stays open until halfway through the last race of the day.",
            "WeatherTech Raceway Laguna Seca how to get here",
            HOW_TO_GET_HERE
          ),
          tip(
            "General parking",
            "is in the Purple 10 area off South Boundary Road. It comes with your admission.",
            "WeatherTech Raceway Laguna Seca ticket information",
            TICKET_INFO
          ),
          tip(
            "There is no overnight parking",
            "in General or Preferred parking. Overnight stays need a camping pass.",
            "WeatherTech Raceway Laguna Seca ticket information",
            TICKET_INFO
          ),
          tip(
            "Check the facility map",
            "before you go. The raceway says locations and access routes vary by event.",
            "WeatherTech Raceway Laguna Seca plan your visit",
            PLAN_YOUR_VISIT
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar Grand Prix of Monterey",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above. These tips are from fans at MotoAmerica weekends at Laguna Seca, not IndyCar weekends, so crowds and queues may differ.",
    cards: [
      {
        title: "What to bring: layers",
        text: 'A fan at a MotoAmerica weekend said, "Bring layers, it can be freezing cold fog at night and early morning, then the fog will break up and it could get hotter than heck."',
        reports: [
          {
            label:
              "A fan on Bay Area Riders Forum, June–July 2024, from fans at MotoAmerica weekends at Laguna Seca",
            links: [
              link(
                "Bay Area Riders Forum",
                "https://www.bayarearidersforum.com/forums/threads/motoamerica-at-laguna-july-12-14th.561733/"
              )
            ]
          }
        ]
      },
      {
        title: "Where to sit: outside Turn 2",
        text: 'The same fan said, "Overall, one of the best places to watch the races for me is the outside of Turn 2, if you get in just the right spot you can see from Turn 11 to Turn 5".',
        reports: [
          {
            label:
              "A fan on Bay Area Riders Forum, June–July 2024, from fans at MotoAmerica weekends at Laguna Seca",
            links: [
              link(
                "Bay Area Riders Forum",
                "https://www.bayarearidersforum.com/forums/threads/motoamerica-at-laguna-july-12-14th.561733/"
              )
            ]
          }
        ]
      },
      {
        title: "Sun: sunscreen in the bleachers",
        text: 'Another fan at a MotoAmerica weekend said, "Use sunscreen especially if you\'re in the bleachers. The light reflects UP & will fry your face & neck even if you have a good hat."',
        reports: [
          {
            label:
              "A fan on Bay Area Riders Forum, June–July 2024, from fans at MotoAmerica weekends at Laguna Seca",
            links: [
              link(
                "Bay Area Riders Forum",
                "https://www.bayarearidersforum.com/forums/threads/motoamerica-at-laguna-july-12-14th.561733/"
              )
            ]
          }
        ]
      },
      {
        title: "Shade: the Corkscrew",
        text: 'A fan at the July 2024 MotoAmerica weekend said, "The Corkscrew had the only shaded areas where the rest of the track is open to the Sun."',
        reports: [
          {
            label:
              "A fan on TripAdvisor, July 2024, from fans at MotoAmerica weekends at Laguna Seca",
            links: [
              link(
                "TripAdvisor",
                "https://www.tripadvisor.com/Attraction_Review-g33002-d2006174-Reviews-WeatherTech_Raceway_Laguna_Seca-Salinas_California.html"
              )
            ]
          }
        ]
      },
      {
        title: "Parking: reports differ",
        text: 'On parking, reports differ. One fan at the July 2025 MotoAmerica weekend said, "Car parking is close, in and out of track is effortless, much less crowded than the WSBK and MotoGP days at Laguna." Another fan in the same thread said, "car parking just doesn\'t work well. On big events, they\'ve parked folks miles away and bused them in." Miles away means several kilometres.',
        reports: [
          {
            label:
              "Fans on Bay Area Riders Forum, July 2025, from fans at MotoAmerica weekends at Laguna Seca",
            links: [
              link(
                "Bay Area Riders Forum",
                "https://www.bayarearidersforum.com/forums/threads/motoamerica-superbikes-at-laguna-seca.564439/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 5 fans on Bay Area Riders Forum and TripAdvisor, June 2024 to July 2025, from MotoAmerica weekends. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: INDYCAR_RACE_2026,
    blocks: [
      {
        paragraphs: [
          "The Mission Foods Grand Prix of Monterey was on Sunday, September 6, 2026, over 95 laps."
        ]
      },
      {
        table: {
          columns: ["2026 result", "Driver"],
          rows: [
            [
              "1",
              "Scott McLaughlin (Team Penske), from pole. He led 87 of the 95 laps."
            ],
            ["2", "Kyle Kirkwood, 1.3739 seconds behind"],
            ["3", "Alexander Rossi"]
          ]
        }
      },
      {
        paragraphs: [
          "It was McLaughlin's first win since September 1, 2024, a gap of 36 races. Alex Palou had already clinched his fifth championship."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Laguna Seca?",
      answer:
        "Sunday, September 5, 2027. The race weekend is September 3–5, 2027, and it is the season finale."
    },
    {
      question: "What time does the race start?",
      answer:
        "11:30 AM at the track on Sunday, September 5, 2027 (2:30 PM ET), as IndyCar's schedule lists it. That is when Fox's coverage begins, with a 30-minute prerace show before the race. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        "A 3-day Grounds and Paddock Pass is US$180 for an adult. Single days are US$40 on Friday, US$95 on Saturday and US$110 on Sunday."
    },
    {
      question: "Is parking included?",
      answer:
        "General parking is included with 3-day and single-day passes. Preferred Parking is US$110 for 3 days or US$55 a day, and it doesn't include admission."
    },
    {
      question: "Can children get in free?",
      answer: "Yes. Children aged 15 and under are free with a paying adult."
    },
    {
      question: "Can I bring a chair?",
      answer:
        "Folding chairs are allowed on the hillsides. So are blankets and umbrellas."
    },
    {
      question: "Can I bring a cooler?",
      answer: "Small ice chests are allowed. No glass."
    },
    {
      question: "Can I stay overnight?",
      answer:
        "Only with a camping pass. There is no overnight parking in General or Preferred parking."
    },
    {
      question: "Who won last year?",
      answer: "Scott McLaughlin won the 2026 race from pole."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [source("IndyCar Grand Prix of Monterey", EVENT_PAGE)]
      },
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [source("2027 season preview", SEASON_PREVIEW)]
      },
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [
          source("Ticket information", TICKET_INFO),
          " and ",
          source("ticket shop", TICKET_SHOP)
        ]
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
      },
      {
        publisher: "IndyCar",
        text: [
          source(
            "McLaughlin wins at Laguna Seca, September 6, 2026",
            INDYCAR_RACE_2026
          )
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "WeatherTech Raceway Laguna Seca" },
      { label: "Where", text: "Monterey, California", wide: true },
      {
        label: "Length",
        text: "2.2 miles (3.602 km), 11 turns",
        sourceUrl: INDYCAR_EVENT_2027
      },
      { label: "Opened", text: "1957", sourceUrl: SEASON_PREVIEW },
      {
        label: "Race in 2027",
        text: "IndyCar Grand Prix of Monterey, September 3–5",
        wide: true,
        sourceUrl: EVENT_PAGE
      },
      {
        label: "Nearest airport",
        text: "Monterey Regional Airport (MRY), 7 miles (11.3 km)",
        wide: true,
        sourceUrl: HOW_TO_GET_HERE
      },
      {
        label: "Main entrance",
        text: "South Boundary Road, on major-event days",
        wide: true,
        sourceUrl: HOW_TO_GET_HERE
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
              text: "2.2 miles (3.602 km), as published by IndyCar."
            },
            { lead: "Turns:", text: "11." },
            {
              lead: "Built:",
              text: "1957. The raceway marks 70 years of racing in 2027."
            },
            {
              lead: "The Corkscrew:",
              text: "Turns 8 and 8A. IndyCar's event page describes a six-storey drop over about 137 m (0.1 miles)."
            },
            { lead: "2026 race:", text: "95 laps, 213 miles (342.2 km)." },
            {
              lead: "IndyCar winners here, per IndyCar's list:",
              text: "Colton Herta in 2019 and 2021, Alex Palou in 2022, 2024 and 2025, Scott Dixon in 2023 and Scott McLaughlin in 2026. The list shows no 2020 race."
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
    sourceUrl: HOW_TO_GET_HERE,
    blocks: [
      {
        paragraphs: [
          "Entrance: on major-event days, use the South Boundary Road entrance (Monterey, California 93940).",
          "Will-call: on the right. It opens at 7:00 AM and stays open until halfway through the last race of the day."
        ]
      },
      {
        list: {
          title: "Driving and parking",
          items: [
            {
              lead: "General parking:",
              text: "the Purple 10 area off South Boundary Road."
            },
            {
              lead: "Address on non-event days:",
              text: "1021 Monterey-Salinas Hwy, Salinas, California 93908."
            }
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Airports.",
            text: "Distances are from the raceway's own page. Drive times are modelled estimates in normal traffic and event-day traffic will be slower."
          }
        ]
      },
      {
        table: {
          columns: ["Airport", "Distance", "By road"],
          rows: [
            ["Monterey Regional (MRY)", "7 miles (11.3 km)", "Not listed yet"],
            ["San Jose (SJC)", "75 miles (120.7 km)", "About 97 minutes"],
            [
              "San Francisco (SFO)",
              "107 miles (172.2 km)",
              "About 132 minutes"
            ],
            ["Oakland (OAK)", "106 miles (170.6 km)", "About 133 minutes"],
            ["Sacramento (SMF)", "109 miles (175.4 km)", "Not listed yet"]
          ]
        }
      },
      {
        paragraphs: [
          "The raceway's page lists car hire for San Jose, San Francisco and Oakland, and car hire, a taxi or a rideshare from Monterey Regional. Public transport and shuttles: Not listed yet."
        ]
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: TICKET_INFO,
    blocks: [
      {
        list: {
          title: "Parking",
          items: [
            {
              lead: "General parking:",
              text: "included with 3-day and single-day passes, in the Purple 10 area."
            },
            {
              lead: "Preferred Parking:",
              text: "the Green and Lakebed lot. US$110 for 3 days or US$55 a day. It doesn't include admission."
            },
            {
              lead: "Overnight:",
              text: "no overnight parking in General or Preferred parking. Overnight stays need a camping pass."
            },
            {
              lead: "Parking areas:",
              text: "numbered 1 to 10 on the facility map."
            }
          ]
        }
      },
      {
        list: {
          items: [
            {
              lead: "Bridges:",
              text: "Mission Foods Start/Finish, Tire Rack, Montage and the Corkscrew."
            },
            {
              lead: "Paddock:",
              text: "inside the circuit near Turns 10 and 11."
            }
          ]
        }
      },
      {
        paragraphs: [
          "The raceway warns that facility locations and access routes vary by event. Shuttles: Not listed yet."
        ]
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    sourceUrl: PLAN_YOUR_VISIT,
    blocks: [
      {
        paragraphs: [
          "Pick an area, then check how you'll get to the circuit. Distances are by road, from a map, in normal traffic."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Monterey:",
              text: "about 10 miles (16.6 km), about 20 minutes by car."
            },
            {
              lead: "Salinas:",
              text: "about 12 miles (19.6 km), about 21 minutes by car, east of the track on Monterey-Salinas Highway (route 68)."
            }
          ]
        }
      },
      {
        list: {
          title: "Camping at the track",
          items: [
            'Event camping is offered in six locations around the circuit, including Turns 9, 10 and 11 and an area for the IndyCar weekend called "Chaparral, CanAm, Grand Prix". General campsites are outside Turns 9–11, first come, first served, with no hook-ups, picnic tables or barbecue pits. Premier and Reserved sites are booked by phone on +1 831 242 8200. Campers need an admission ticket for the whole event, and children aged 15 and under are free. Camping prices: Not listed yet.'
          ]
        }
      },
      {
        paragraphs: [
          "The raceway lists preferred hotels, with booking codes, on its Plan Your Visit page. See Monterey is its preferred travel partner. Hotel names, rates and availability: not listed here."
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
      question: "Where is the entrance on race days?",
      answer: "South Boundary Road, Monterey, California 93940."
    },
    { question: "How far is Monterey airport?", answer: "7 miles (11.3 km)." },
    {
      question: "How far is San Francisco airport?",
      answer:
        "107 miles (172.2 km), about 132 minutes by road in normal traffic."
    },
    {
      question: "Is parking included?",
      answer:
        "General parking is included with admission, in the Purple 10 area."
    },
    {
      question: "Can I camp?",
      answer:
        "Yes. Event camping is offered in six locations. A ticket for the whole event is needed. Prices: Not listed yet."
    },
    {
      question: "How long is the track?",
      answer: "2.2 miles (3.602 km), with 11 turns."
    },
    {
      question: "What is the Corkscrew?",
      answer:
        "Turns 8 and 8A. IndyCar's event page describes a six-storey drop over about 137 m (0.1 miles)."
    },
    { question: "Is there a lap record?", answer: "Not listed yet." }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [source("How to get here", HOW_TO_GET_HERE)]
      },
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [source("Ticket information", TICKET_INFO)]
      },
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [source("IndyCar Grand Prix of Monterey", EVENT_PAGE)]
      },
      {
        publisher: "WeatherTech Raceway Laguna Seca",
        text: [
          source("Plan your visit", PLAN_YOUR_VISIT),
          " and ",
          source("camping", CAMPING)
        ]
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

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: START_TIME,
    scheduleProvisional: true,
    lowestPrice: {
      amount: priceOf(LAGUNA_SECA_PASS_PRICES.friday),
      currency: "USD",
      blankReason: null
    }
  },
  heroDateText: "September 3–5, 2027",
  placeText: "Near Monterey, California, USA",
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "Race day"),
      meta: START_TIME.text,
      state: "warn"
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
      value: "3-day US$180",
      meta: "Friday US$40, Saturday US$95, Sunday US$110. Adult prices."
    },
    {
      icon: "users",
      label: "Children",
      value: factText(RACE_PAGE.atAGlance, "Children"),
      meta: "With a paying adult"
    },
    {
      icon: "plane",
      label: "Nearest airport",
      value: "Monterey Regional Airport (MRY)",
      meta: "7 miles (11.3 km)"
    },
    {
      icon: "parking",
      label: "Parking",
      value: "General parking is included with 3-day and single-day passes.",
      meta: "Preferred Parking is US$110 for 3 days or US$55 a day, and it doesn't include admission."
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Distance",
    "Tickets",
    "Children",
    "Airport",
    "Race start"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "3-day Grounds and Paddock Pass",
      covers: passFor("2027-09-03", "2027-09-05"),
      price: priceOf(LAGUNA_SECA_PASS_PRICES.threeDay),
      unit: "3 days",
      summary:
        "Includes grounds and paddock access, grandstand seating near Turn 4 or Turn 11 and general parking from Friday to Sunday.",
      includes: [
        { included: true, text: "Grandstand seating near Turn 4 or Turn 11." },
        { included: true, text: "General parking from Friday to Sunday." }
      ],
      foot: "The shop says the 3-day price rises on August 20 at 5 p.m. It doesn't say which year or which time zone.",
      featured: true
    },
    {
      title: "Friday",
      covers: onDay("2027-09-03"),
      price: priceOf(LAGUNA_SECA_PASS_PRICES.friday),
      unit: "Friday, September 3",
      summary:
        "Single-day passes include the same access and parking for that day.",
      includes: []
    },
    {
      title: "Saturday",
      covers: onDay("2027-09-04"),
      price: priceOf(LAGUNA_SECA_PASS_PRICES.saturday),
      unit: "Saturday, September 4",
      summary:
        "Single-day passes include the same access and parking for that day.",
      includes: []
    },
    {
      title: "Sunday",
      covers: onDay("2027-09-05"),
      price: priceOf(LAGUNA_SECA_PASS_PRICES.sunday),
      unit: "Sunday, September 5",
      summary:
        "Single-day passes include the same access and parking for that day.",
      includes: []
    },
    {
      title: "Preferred Parking",
      covers: passFor("2027-09-03", "2027-09-05"),
      price: priceOf(LAGUNA_SECA_PARKING_PRICES.threeDay),
      unit: "3 days",
      summary:
        "The Green and Lakebed lot. It is day-use only, with no overnight parking.",
      includes: [{ included: false, text: "It doesn't include admission." }],
      foot: "One day (Friday, Saturday or Sunday): US$55 each.",
      mentions: [{ price: "US$55", reason: "add_on" }]
    }
  ],
  sellerCta: "Buy from the raceway",
  seating: null,
  mapKey: [
    {
      title: "South Boundary Road entrance",
      text: "Use it on major-event days. Will-call is on the right."
    },
    {
      title: "General parking",
      text: "The Purple 10 area off South Boundary Road."
    },
    { title: "Preferred Parking", text: "The Green and Lakebed lot." }
  ],
  airports: [
    {
      code: "MRY",
      name: "Monterey Regional Airport",
      distanceKm: 11.3,
      notes: [
        "By road: Not listed yet.",
        "Car hire, a taxi or a rideshare from Monterey Regional."
      ]
    },
    {
      code: "SJC",
      name: "San Jose",
      distanceKm: 120.7,
      notes: [
        "About 97 minutes by road. Drive times are modelled estimates in normal traffic and event-day traffic will be slower."
      ]
    },
    {
      code: "SFO",
      name: "San Francisco",
      distanceKm: 172.2,
      notes: [
        "About 132 minutes by road. Drive times are modelled estimates in normal traffic and event-day traffic will be slower."
      ]
    },
    {
      code: "OAK",
      name: "Oakland",
      distanceKm: 170.6,
      notes: [
        "About 133 minutes by road. Drive times are modelled estimates in normal traffic and event-day traffic will be slower."
      ]
    },
    {
      code: "SMF",
      name: "Sacramento",
      distanceKm: 175.4,
      notes: ["By road: Not listed yet."]
    }
  ],
  stayAreas: [
    { name: "Monterey", distanceKm: 16.6, note: "About 20 minutes by car." },
    {
      name: "Salinas",
      distanceKm: 19.6,
      note: "About 21 minutes by car, east of the track on Monterey-Salinas Highway (route 68)."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "Driving and parking"),
    travelMode(CIRCUIT_GUIDE.gettingAround, "parking", "Parking"),
    travelMode(CIRCUIT_GUIDE.whereToStay, "camping", "Camping at the track")
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1)
  ]
}

export const WEATHERTECH_RACEWAY_LAGUNA_SECA: IndyCarVenue = {
  slug: "weathertech-raceway-laguna-seca",
  name: "WeatherTech Raceway Laguna Seca",
  status: "built",
  eventName: LAGUNA_SECA_2027_DISPLAY_TITLE,
  weekend: { start: "2027-09-03", end: "2027-09-05" },
  raceDays: ["2027-09-05"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
