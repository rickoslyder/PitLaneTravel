import { onDay, passFor } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarContentSection,
  IndyCarFanBlock,
  IndyCarLink,
  IndyCarParagraph,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarStandRow,
  IndyCarTemplate,
  IndyCarTravelMode,
  IndyCarVenue
} from "./types"

/**
 * Streets of Long Beach: the 2027 IndyCar race page, then the circuit's
 * IndyCar guide. Prices and what is on sale are as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const TICKETS = "https://gplb.com/tickets"
const WEEKEND_SCHEDULE = "https://gplb.com/weekend-schedule"
const POLICIES = "https://gplb.com/policies"
const FAQ_PAGE = "https://gplb.com/faq"
const DIRECTIONS = "https://gplb.com/directions"
const TRACK_HISTORY = "https://gplb.com/track-history"
const NEWS = "https://gplb.com/news"
const FAN_GUIDE_2026 = "https://gplb.com/fan-guide"
const DINING_AND_ACCOMMODATIONS = "https://gplb.com/dining-accommodations"
const METROLINK_TRANSIT_CONNECTIONS =
  "https://metrolinktrains.com/rider-info/general-info/transit-connections/"
const METRO_FARES = "https://www.metro.net/fares/"
const VISIT_LONG_BEACH_GRAND_PRIX =
  "https://www.visitlongbeach.com/events/annual-events/grand-prix/"
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/Long-Beach"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const TICKETS_ON_SALE =
  "https://www.indycar.com/news/2026/10/10-16-arlington-lb-tickets"
const RACE_RESULTS =
  "https://www.indycar.com/results/ntt-indycar-series/2026/acura-grand-prix-of-long-beach/race"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** The race title as the race page shows it. */
export const LONG_BEACH_2027_DISPLAY_TITLE = "IndyCar Long Beach 2027"

/** The organiser's official circuit map, linked before anyone buys a seat. */
export const LONG_BEACH_CIRCUIT_MAP_URL = "https://gplb.com/circuit-map"

/** The reserved lots line of Getting there. Times are in US format. */
export const LONG_BEACH_RESERVED_LOTS_TEXT =
  "Reserved lots open at 7:00 AM. No overnight camping. No tailgating."

/** The venue address, as the organiser writes it for GPS. */
const VENUE_ADDRESS = "300 East Ocean Boulevard, Long Beach, CA 90802"

const GRAND_TOURING_JOURNAL =
  "https://www.grandtouringjournal.com/p/the-long-beach-grand-prix"
const STADIUM_JOURNEY =
  "https://www.stadiumjourney.com/stadiums/toyota-grand-prix-of-long-beach-s1172"
const TRIPADVISOR =
  "https://www.tripadvisor.com/Attraction_Review-g32648-d10020659-Reviews-Acura_Grand_Prix_of_Long_Beach-Long_Beach_California.html"
const reddit = (thread: string, comment: string) =>
  `https://www.reddit.com/r/INDYCAR/comments/${thread}/comment/${comment}/`

/** The "What fans say" block of the Long Beach race page. */
export const LONG_BEACH_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "Arrive early, and move before the race",
      text: 'A first-timer, writing in March 2026, said, "My biggest advice: Arrive early. Earlier than you think you need to." They also wrote, "Sunday morning at Long Beach is one of the most enjoyable parts of the entire weekend. The crowds haven\'t fully built yet, the air is still cool, coming off the harbor, and you can walk the circuit, visit the paddock, and soak in the atmosphere before everything ramps up." Another tip was, "Plan your movement before the IndyCar race starts. Once the crowd fills in, navigating the circuit becomes much slower. If you want to explore merchandise, food, or paddock access, do it early." A comment in March 2025 was, "Also, get there at gate open to maximize your time, and I HIGHLY recommend buying a shoreline parking pass if there are any still available- parking is a nightmare otherwise"',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [link("The Grand Touring Journal", GRAND_TOURING_JOURNAL)]
        },
        {
          label: "Fan report · March 2025",
          links: [link("r/INDYCAR", reddit("1jivsot", "mjicnbt"))]
        }
      ]
    },
    {
      title: "Walking and getting around",
      text: 'A 2025 report said, "Parking can be tricky, however, as this race is a street circuit." It also said, "Arguably the most difficult thing is getting around the track itself – pathways and walkways are cordoned off in specific patterns that limit the flow of foot traffic around Long Beach. Fans also aren\'t able to spread out as much as they can at other tracks, making the pedestrian bridges and the pathways rather congested." A 2019 visitor wrote, "Easy to get around and not difficult to get in and out." A comment in March 2025 was, "Don\'t anchor yourself to one spot. There\'s plenty to see, so walk around."',
      reports: [
        {
          label: "Fan report · May 2025",
          links: [link("Stadium Journey", STADIUM_JOURNEY)]
        },
        {
          label: "Fan report · July 2019",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · March 2025",
          links: [link("r/INDYCAR", reddit("1jivsot", "mjicnbt"))]
        }
      ]
    },
    {
      title: "Where to sit",
      text: 'The same March 2026 first-timer described Grandstand 26 as offering "Great overall visibility and race flow" and Grandstand 30 as "Strong race-day viewing and atmosphere." A visitor in April 2019 had "seats viewing corners 9-11" and wrote that the street circuit is "challenging and fan accessible." A stand-by-stand guide, updated for 2026 and posted in a March 2026 where-to-sit thread, said, "The best grandstands IMO are GS40 (turn 1) and GS6/GS7 (turn 6), since you can see them coming down Shoreline at top speed and two passing zones on opposite sides of each other." It also said, "GS16 and GS18 in the turn 9/10/11 complex are nice too. GS18 would be better here since you can see the cars coming in from Turn 9 all the way through to the exit of the hairpin." And: "Stands 27-31 have the finish line/pit view, with 29 being the best as it\'s right in front of the video board." A regular in Grandstand 40, in the same thread, wrote, "There is nothing like turn 1 at a start or restart. There is traffic and cars come rushing down Shoreline and jockey for position."',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [link("The Grand Touring Journal", GRAND_TOURING_JOURNAL)]
        },
        {
          label: "Fan report · May 2019",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · March 2026",
          links: [
            link("r/INDYCAR", reddit("1s5yotz", "oczazct")),
            link("r/INDYCAR", reddit("1s5yotz", "od3ed09"))
          ]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 7 fans on The Grand Touring Journal, Stadium Journey, Tripadvisor and r/INDYCAR, April 2019 to March 2026. Last checked December 7, 2026."
}

const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
) => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

const DIRECTIONS_LABEL = "Grand Prix of Long Beach directions"
const FAN_GUIDE_2026_LABEL = "Grand Prix of Long Beach 2026 fan guide"

const RACE_PAGE: IndyCarRacePage = {
  title: LONG_BEACH_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale. Race starts 2:30 PM at the track (5:30 PM ET) on Sunday, April 18, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "The 52nd Grand Prix of Long Beach is on April 16–18, 2027, on a temporary street circuit that wraps around the Long Beach Convention Center and runs along Shoreline Drive. Race day is Sunday, April 18.",
          "Alex Palou won the 2026 race from Felix Rosenqvist and Scott Dixon. Tickets are on sale, with reserved seating from US$129 and general admission from US$59 for a day. All prices include fees. The race starts at 2:30 PM at the track (5:30 PM ET); practice, qualifying and gate times are not yet published for 2027."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar race at Long Beach. The 52nd Grand Prix of Long Beach.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Official name",
        text: "Acura Grand Prix of Long Beach",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Circuit",
        text: "Streets of Long Beach, around the Convention Center, Long Beach, California",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race weekend",
        text: "Friday, April 16 to Sunday, April 18, 2027",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race day",
        text: "Sunday, April 18, 2027",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race start",
        text: "2:30 PM at the track (5:30 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not announced yet. The 2026 race was 90 laps.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Track",
        text: "2 miles (3.2 km), 11 turns",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Cheapest day ticket",
        text: "General admission, Friday, US$59",
        wide: true,
        sourceUrl: TICKETS
      },
      {
        label: "Race-day general admission",
        text: "US$115 for Sunday. Admission only, no seating.",
        wide: true,
        sourceUrl: TICKETS
      },
      {
        label: "Race-day reserved seat",
        text: "From US$129 for Sunday",
        wide: true,
        sourceUrl: TICKETS
      },
      {
        label: "Three-day tickets",
        text: "General admission US$154. Reserved seats from US$184.",
        wide: true,
        sourceUrl: TICKETS
      },
      {
        label: "Children",
        text: "One junior (12 and under) free with a ticket-bearing adult in general admission",
        wide: true,
        sourceUrl: TICKETS
      },
      {
        label: "Official seller",
        text: "The organiser, through its official site",
        wide: true,
        sourceUrl: TICKETS
      }
    ],
    note: [
      "All prices include fees. ",
      link("Find tickets", TICKETS),
      " on the official Grand Prix of Long Beach site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: WEEKEND_SCHEDULE,
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not yet published for 2027. The organiser's menu lists the 2027 schedule as to be determined. IndyCar's schedule lists the start at 5:30 PM ET, which is 2:30 PM at the track."
        ]
      },
      {
        days: [
          {
            date: "2027-04-15",
            dateText: "Thursday, April 15",
            items: [
              {
                text: "Walk of Fame ceremony, and Thunder Thursday at The Pike Outlets. Times: Not listed yet."
              }
            ]
          },
          {
            date: "2027-04-16",
            dateText: "Friday, April 16",
            items: [{ text: "Session times: Not listed yet" }]
          },
          {
            date: "2027-04-17",
            dateText: "Saturday, April 17",
            items: [{ text: "Session times: Not listed yet" }]
          },
          {
            date: "2027-04-18",
            dateText: "Sunday, April 18",
            items: [
              {
                time: "2:30 PM",
                text: "Race. IndyCar's schedule lists the start at 5:30 PM ET, which is 2:30 PM at the track."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 weekend, for reference.",
            text: "This is last year's tentative timetable, in local Pacific Time. It shows the usual shape of the weekend, not a 2027 promise."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "2026 programme"],
          rows: [
            [
              "Friday, April 17, 2026",
              "Gates 7:30 AM. IMSA practice. IndyCar practice 1, 3:00 PM–4:30 PM. Free autograph session, 5:15 PM–6:15 PM. Concert, 6:30 PM–8:00 PM."
            ],
            [
              "Saturday, April 18, 2026",
              "IndyCar practice 2, 10:30 AM–12:00 PM. IMSA race, 1:00 PM–3:00 PM. IndyCar qualifying and Fast Six, 3:30 PM–5:00 PM. Concert, 6:30 PM."
            ],
            [
              "Sunday, April 19, 2026",
              'IndyCar warm-up, 10:00 AM–10:30 AM. Pre-race from 1:30 PM. "Drivers, start your engines" at 2:40 PM. Race, 2:45 PM–5:00 PM (90 laps).'
            ]
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Support races.",
            text: "The 2026 card also had the IMSA WeatherTech SportsCar Championship (Saturday), SPEED Energy Stadium SUPER Trucks, Super Drift Challenge (Friday and Saturday nights), Porsche Carrera Cup and the Historic Sports Car Challenge. The 2027 line-up: Not listed yet."
          }
        ]
      },
      {
        paragraphs: [
          "The weekend also has a free AAA Travel Lifestyle Expo and a Family Fun Zone."
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKETS,
    blocks: [
      {
        paragraphs: [
          "Buy from the organiser through the official site. Prices include fees. Tickets went on sale in October 2026."
        ]
      },
      {
        table: {
          columns: ["Ticket", "Day", "Price"],
          rows: [
            ["General admission", "Three days", "US$154"],
            [
              "General admission",
              "Sunday",
              "US$115. Admission only, no seating."
            ],
            ["General admission", "Saturday", "US$115"],
            ["General admission", "Friday", "US$59"]
          ]
        }
      },
      {
        paragraphs: [
          "General admission gives unreserved seating on Friday and Saturday only. One junior (12 and under) is free with a ticket-bearing adult. Anyone sitting in grandstand seats needs a reserved seat ticket, whatever their age."
        ]
      },
      {
        paragraphs: [
          {
            lead: "Reserved seats, three days.",
            text: "Three-day admission with a reserved seat on Saturday or Sunday."
          }
        ]
      },
      {
        table: {
          columns: ["Ticket", "Day", "Grandstands", "Adult", "Junior"],
          rows: [
            [
              "Reserved seats",
              "Three days",
              "5, 7, 18 and 40 (all rows). Upper rows of 25, 27 and 29.",
              "US$232",
              "US$184"
            ],
            [
              "Reserved seats",
              "Three days",
              "Lower six rows of 25, 27 and 29",
              "US$184",
              "US$145"
            ],
            [
              "Reserved seats",
              "Sunday",
              "6, 30 and 36 (all rows). Upper rows of 16, 24, 26 and 31.",
              "US$147",
              "US$129"
            ],
            [
              "Reserved seats",
              "Sunday",
              "Lower six rows of 16, 24, 26 and 31",
              "US$129",
              "US$102"
            ]
          ]
        }
      },
      {
        table: {
          columns: ["Ticket", "Day", "Grandstands", "Adult"],
          rows: [
            ["Reserved seats", "Saturday", "16 and 24 (all rows)", "US$147"],
            ["Reserved seats", "Saturday", "26 and 36 (all rows)", "US$129"]
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Paddock access.",
            text: "It does not include admission to the circuit."
          }
        ]
      },
      {
        list: {
          items: [
            "IndyCar paddock, three days: US$100.",
            "IndyCar paddock, Friday, Saturday or Sunday: US$45 each day."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Super Photo Ticket:",
            text: "US$443. It includes three-day admission, paddock, photo locations and limited pit access in practice and qualifying. No under-18s. No seat."
          }
        ]
      },
      {
        list: {
          title: "Good to know",
          items: [
            "All sales are final. An optional ticket order protection may refund some covered reasons.",
            "Veterans and active military: 10% off through GovX.",
            "Groups of 25 or more: 10% off with a code from the ticket office.",
            "Guests with disabilities may bring one attendant. Accessible grandstands are available.",
            "Ticket office: (888) 827-7333."
          ]
        }
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: LONG_BEACH_CIRCUIT_MAP_URL,
    blocks: [
      {
        paragraphs: [
          [
            "This comes from the organiser's official pages and its 2027 circuit map. The organiser gives no view descriptions. Check the ",
            link("official circuit map", LONG_BEACH_CIRCUIT_MAP_URL),
            " before you buy."
          ]
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Grandstands 5, 6 and 7:",
              text: "on the Pike side of Shoreline Drive, opposite Grandstands 40 and 36, between Turn 1 and Turn 6, by the LiUNA! bridge and the Hyatt. They are not on a straight between Turns 5 and 6/7. Grandstand 7 is at Shoreline Drive and Pine Avenue, by the LiUNA! bridge and the Hyatt."
            },
            {
              lead: "Grandstands 40 and 36:",
              text: "near Turn 1, on the other side of Shoreline Drive from Grandstands 5, 6 and 7. See the official circuit map for the exact positions."
            },
            {
              lead: "Grandstands 16 and 18:",
              text: "around the Turn 9–10 end, by the Firestone bridge. See the official circuit map for the exact positions."
            },
            { lead: "Grandstand 24:", text: "behind Club C300, at Turn 11." },
            {
              lead: "Grandstand 25:",
              text: "around Turn 11. See the official circuit map for the exact position."
            },
            {
              lead: "Grandstands 26 and 27:",
              text: "at Linden Avenue and Shoreline Drive, with a foot crossing between them."
            },
            {
              lead: "Grandstand 31:",
              text: "on the front straight. The organiser's 2026 guide put the Food Truck Experience behind it."
            },
            {
              lead: "Grandstands 29 and 30:",
              text: "near the front straight, around the start/finish line. See the official circuit map for the exact positions."
            },
            { lead: "Accessible grandstands:", text: "7, 16, 26 and 31." }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: how the view compares from one grandstand to another."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: POLICIES,
    blocks: [
      {
        paragraphs: [
          "From the organiser's policy page. These are not allowed in the circuit:"
        ]
      },
      {
        list: {
          items: [
            "Alcohol.",
            "Glass bottles and cans.",
            "Banners, signs and flags that block views. Pennants are fine.",
            "Folding stadium seats and lawn furniture.",
            "Ice chests larger than 36 cm (14 inches).",
            "Seat cushions larger than 28 × 36 cm (11 × 14 inches).",
            "Large umbrellas.",
            "Ladders and step stools.",
            "Tripods.",
            "Drones and fireworks.",
            "Weapons.",
            "Pets. Service animals only.",
            "Bikes, skateboards, hoverboards, skates, scooters and e-bikes.",
            "Hand-drawn wagons.",
            "Smoking and vaping in any grandstand."
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the organiser's pages and its 2026 fan guide:"] },
      {
        tips: [
          tip(
            "Don't drive if you can avoid it.",
            "The organiser recommends rideshare, taxi, train, bus or bike.",
            DIRECTIONS_LABEL,
            DIRECTIONS
          ),
          tip(
            "Use the official drop-off.",
            "Rideshare and taxis drop off on First Street, between Elm Avenue and Long Beach Boulevard.",
            DIRECTIONS_LABEL,
            DIRECTIONS
          ),
          tip(
            "Check the gate times.",
            "In 2026 the booths and gates opened at 7:30 AM. The 2027 times: Not listed yet.",
            FAN_GUIDE_2026_LABEL,
            FAN_GUIDE_2026
          ),
          tip(
            "Use the free extras.",
            "In 2026 these were the free concerts (Friday and Saturday at 6:30 PM, with that day's race ticket), the AAA Travel Lifestyle Expo, Bistro Row and the Food Truck Experience.",
            FAN_GUIDE_2026_LABEL,
            FAN_GUIDE_2026
          ),
          tip(
            "Sensory support:",
            "in 2026 there was a Sensory Area For Everyone trailer in the Family Fun Zone.",
            FAN_GUIDE_2026_LABEL,
            FAN_GUIDE_2026
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar Long Beach",
    ...LONG_BEACH_FAN_BLOCK_TEXT
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_RESULTS,
    blocks: [
      {
        paragraphs: [
          "The 2026 Acura Grand Prix of Long Beach was round 5, on Sunday, April 19, 2026. It was 90 laps."
        ]
      },
      {
        list: {
          items: [
            { lead: "Winner:", text: "Alex Palou. He started third." },
            {
              lead: "Second:",
              text: "Felix Rosenqvist. He started first, led 51 laps and finished 3.9663 seconds behind."
            },
            { lead: "Third:", text: "Scott Dixon." },
            {
              lead: "Race facts:",
              text: "the race time was 1:49:09.5058. There were four lead changes and four caution laps. Josef Newgarden set the fastest lap."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Long Beach?",
      answer:
        "The weekend is April 16–18, 2027. The race is on Sunday, April 18, 2027."
    },
    {
      question: "What time does the race start?",
      answer:
        "2:30 PM at the track on Sunday, April 18, 2027 (5:30 PM ET), as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        "General admission is US$59 for Friday, US$115 for Saturday or Sunday, and US$154 for three days. Reserved seats start at US$129. Prices include fees."
    },
    {
      question: "Can I get a Sunday ticket without a seat?",
      answer:
        "Yes. Sunday general admission is US$115 and gives admission only, with no seating."
    },
    {
      question: "Do children need a ticket?",
      answer:
        "One junior (12 and under) is free with a ticket-bearing adult in general admission. Anyone sitting in grandstand seats needs a reserved seat ticket."
    },
    {
      question: "Can I bring a cooler?",
      answer:
        "Ice chests up to 36 cm (14 inches) are allowed. Larger ones are not."
    },
    { question: "Can I bring alcohol?", answer: "No." },
    {
      question: "Can I get a refund?",
      answer:
        "All sales are final. An optional ticket order protection may refund some covered reasons."
    },
    {
      question: "Where do I park?",
      answer:
        "Pike Parking and Shoreline Parking are official lots. See Getting there below."
    },
    {
      question: "Who do I contact about tickets?",
      answer: "The ticket office, (888) 827-7333."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Grand Prix of Long Beach",
        text: [
          source("tickets", TICKETS),
          ", ",
          source("weekend schedule", WEEKEND_SCHEDULE),
          ", ",
          source("circuit map", LONG_BEACH_CIRCUIT_MAP_URL),
          ", ",
          source("policies", POLICIES),
          ", ",
          source("FAQ", FAQ_PAGE),
          ", ",
          source("directions", DIRECTIONS),
          ", ",
          source("track history", TRACK_HISTORY),
          ", ",
          source("news", NEWS),
          " and the ",
          source("2026 fan guide", FAN_GUIDE_2026)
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
          source("Long Beach 2027 event page", INDYCAR_EVENT),
          ", ",
          source("2027 tickets on sale, October 16, 2026", TICKETS_ON_SALE),
          " and the ",
          source("2026 race results", RACE_RESULTS)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Streets of Long Beach" },
      {
        label: "Where",
        text: "Around the Long Beach Convention Center, Long Beach, California, USA",
        wide: true
      },
      { label: "Type", text: "Temporary street circuit" },
      {
        label: "Length",
        text: "2 miles (3.2 km)",
        sourceUrl: INDYCAR_EVENT
      },
      { label: "Turns", text: "11", sourceUrl: INDYCAR_EVENT },
      {
        label: "Race in 2027",
        text: "IndyCar race at Long Beach, April 16–18",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      { label: "Venue address for GPS", text: VENUE_ADDRESS, wide: true },
      {
        label: "Nearest airports",
        text: "Long Beach Airport (LGB), about 5 miles (8.5 km). Los Angeles International Airport (LAX), about 23 miles (36.3 km).",
        wide: true
      },
      {
        label: "Public transport",
        text: "Long Beach Transit, Metro A Line and Metrolink are linked from the organiser's directions page",
        wide: true,
        sourceUrl: DIRECTIONS
      }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    sourceUrl: INDYCAR_EVENT,
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Length:",
              text: "2 miles (3.2 km), as published by IndyCar."
            },
            { lead: "Turns:", text: "11." },
            {
              lead: "Layout:",
              text: "a temporary street circuit that encircles the Long Beach Convention Center and runs down Shoreline Drive. IndyCar notes numerous overtaking spots."
            },
            {
              lead: "Race distance:",
              text: "not announced for 2027. The 2026 race was 90 laps."
            },
            {
              lead: "History:",
              text: "Long Beach held its first Grand Prix, for Formula 5000, in 1975. Formula One raced there before CART arrived in 1984. The IndyCar Series has raced there since 2009, and Acura became title sponsor in 2019. Penske Entertainment bought the Grand Prix Association in November 2024."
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
    sourceUrl: DIRECTIONS,
    blocks: [
      {
        paragraphs: [
          `The organiser recommends rideshare, taxi, train, bus or bike. The venue address for GPS is ${VENUE_ADDRESS}.`
        ]
      },
      {
        list: {
          title: "Airports",
          items: [
            {
              lead: "Long Beach Airport (LGB):",
              text: "about 5 miles (8.5 km), about 14 minutes by road. Taxi, rideshare or Long Beach Transit bus."
            },
            {
              lead: "Los Angeles International Airport (LAX):",
              text: "about 23 miles (36.3 km), about 33 minutes by road. Car, rideshare, or the Metro A Line rail to downtown Long Beach."
            },
            "These are map figures in normal traffic, not official figures. Race-weekend traffic will be slower."
          ]
        }
      },
      {
        list: {
          title: "Train and bus",
          items: [
            "The organiser's directions page links to Long Beach Transit, Aqualink and The Passport, the Metro A Line and Metrolink.",
            "It also links to the GoActive LB bike hub.",
            "The Passport downtown shuttle is free.",
            {
              lead: "Metro A Line:",
              text: "runs between Downtown Long Beach and Pomona North, stopping at L.A. Union Station in downtown Los Angeles."
            },
            {
              lead: "Metro fares, as listed in December 2026:",
              text: "US$1.75 one way, with a daily cap of US$5 and a 7-day cap of US$18 when you tap to pay. Transfers are free within 2 hours, roundtrips not included."
            },
            {
              lead: "Metrolink:",
              text: "a valid Metrolink ticket covers unlimited Metro Rail rides, including the A Line from L.A. Union Station to Long Beach. It includes free transfers to most Metro Rail and Metro Bus services and free rides on Long Beach Transit."
            },
            "Train and bus times for race weekend: Not listed yet."
          ]
        }
      },
      {
        list: {
          title: "Rideshare and taxi",
          items: [
            "The official drop-off is on First Street, between Elm Avenue and Long Beach Boulevard."
          ]
        }
      },
      { paragraphs: ["Official event parking for 2027. No RVs or buses."] },
      {
        list: {
          title: "Parking",
          items: [
            {
              lead: "Pike Parking:",
              text: "US$80 for three days. At Ocean Boulevard and Chestnut Avenue."
            },
            {
              lead: "Shoreline Parking:",
              text: "US$70 for three days, or US$35 for a single Friday, Saturday or Sunday. On the west end of Shoreline Drive."
            },
            LONG_BEACH_RESERVED_LOTS_TEXT,
            "Reserved lots need a special parking pass. They are limited and first come, first served. City and private lots downtown are also available.",
            {
              lead: "Pike Parking entry:",
              text: "enter at Chestnut Avenue at Ocean Boulevard."
            },
            {
              lead: "Shoreline Parking entry:",
              text: "leave the 710 at Broadway, turn right on Magnolia Street, right on Ocean Boulevard and left on Golden Shore Avenue."
            }
          ]
        }
      },
      {
        list: {
          title: "Entries",
          items: [
            "The 2027 map shows four entries: Red (the Pike), Yellow (Pine Avenue), Green (Long Beach Boulevard, where the ticket office is) and Blue (Shoreline Drive).",
            "In 2026 the ticket entries were Aquarium Way, Promenade and Ocean, Long Beach Boulevard, Shoreline Drive and Alamitos, and Marina. Booths and gates opened at 7:30 AM.",
            "Tickets are e-tickets, with a print-at-home option. You can ask for hard-stock tickets by phone."
          ]
        }
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    blocks: [
      {
        list: {
          items: [
            {
              lead: "On foot or by transit.",
              text: "The organiser recommends rideshare, taxi, train, bus or bike. The circuit is walkable from downtown hotels."
            },
            {
              lead: "Drop-off point.",
              text: "Rideshare and taxis use First Street, between Elm Avenue and Long Beach Boulevard."
            },
            {
              lead: "Road closures:",
              text: "usually, main streets such as Shoreline Drive close for the race. Some cross streets, including Ocean Boulevard, stay open."
            },
            { lead: "Accessible grandstands:", text: "7, 16, 26 and 31." },
            { lead: "Gate times for 2027:", text: "Not listed yet." }
          ]
        }
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    sourceUrl: DINING_AND_ACCOMMODATIONS,
    blocks: [
      {
        paragraphs: [
          "Pick an area, then check how you'll get to the entries. Distances are by road, from a map."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Downtown Long Beach:",
              text: "the circuit runs through downtown around the Convention Center. It is about 0.6 miles (1.0 km) away, and walkable from downtown hotels. The organiser lists its official hotel and others within walking distance on Ocean Boulevard, Pine Avenue, Bay Street and First Street."
            },
            {
              lead: "Queensway Drive:",
              text: "the organiser lists hotels 1 mile (1.6 km) from the circuit."
            },
            {
              lead: "Near Long Beach Airport:",
              text: "the organiser lists hotels 5.3 miles (8.5 km) and 6.2 miles (10 km) from the circuit, on Lakewood Boulevard and Airport Plaza Drive."
            },
            {
              lead: "Carson:",
              text: "the organiser lists a hotel 8.7 miles (14 km) from the circuit."
            },
            {
              lead: "Belmont Shore and East Long Beach:",
              text: "Not listed yet."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Hotel names, rates and availability: not listed in this guide. The organiser has an official list of hotels on its accommodation page."
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    blocks: [
      { paragraphs: ["Grandstands and prices are on the race page above."] }
    ]
  },
  faq: [
    { question: "What is the venue address?", answer: `${VENUE_ADDRESS}.` },
    {
      question: "How do I get there without a car?",
      answer:
        "The organiser recommends train, bus, bike, rideshare or taxi. Its directions page links to Long Beach Transit, the Metro A Line and Metrolink."
    },
    {
      question: "Where do rideshares drop off?",
      answer: "On First Street, between Elm Avenue and Long Beach Boulevard."
    },
    {
      question: "How much is parking?",
      answer:
        "Pike Parking is US$80 for three days. Shoreline Parking is US$70 for three days or US$35 for a single day."
    },
    {
      question: "How far is Long Beach Airport?",
      answer: "About 5 miles (8.5 km), about 14 minutes by road."
    },
    {
      question: "How long is the track?",
      answer: "2 miles (3.2 km), with 11 turns."
    },
    {
      question: "Can I tailgate or camp?",
      answer:
        "No. The official lots allow no tailgating and no overnight camping."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Grand Prix of Long Beach",
        text: [
          source("directions", DIRECTIONS),
          ", ",
          source("circuit map", LONG_BEACH_CIRCUIT_MAP_URL),
          ", ",
          source("tickets", TICKETS),
          ", ",
          source("FAQ", FAQ_PAGE),
          ", ",
          source("track history", TRACK_HISTORY),
          ", ",
          source("dining and accommodations", DINING_AND_ACCOMMODATIONS),
          " and the ",
          source("2026 fan guide", FAN_GUIDE_2026)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("Long Beach 2027 event page", INDYCAR_EVENT),
          ", the source for the track length, turns and layout"
        ]
      },
      {
        publisher: "Metrolink",
        text: [source("transit connections", METROLINK_TRANSIT_CONNECTIONS)]
      },
      {
        publisher: "LA Metro",
        text: [source("fares", METRO_FARES)]
      },
      {
        publisher: "Visit Long Beach",
        text: [source("Grand Prix", VISIT_LONG_BEACH_GRAND_PRIX)]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const RACE_START = `Race start: ${factText(RACE_PAGE.atAGlance, "Race start")}`

/** The text of a bold-led paragraph, without its lead. */
function ledText(paragraph: IndyCarParagraph | undefined): string | undefined {
  if (!paragraph || typeof paragraph === "string" || Array.isArray(paragraph)) {
    return undefined
  }
  const { text } = paragraph
  return typeof text === "string"
    ? text
    : text
        .map(segment => (typeof segment === "string" ? segment : segment.text))
        .join("")
}

const listTitled = (section: IndyCarContentSection, title: string) =>
  section.blocks.flatMap(block =>
    "list" in block && block.list.title === title ? block.list.items : []
  )

/** The Parking card opens with the guide's line about this year's parking. */
const PARKING_CARD: IndyCarTravelMode = {
  id: "parking",
  icon: "parking",
  title: "Parking",
  intro: ledText(paragraphsOf(CIRCUIT_GUIDE.gettingThere)[1]),
  items: listTitled(CIRCUIT_GUIDE.gettingThere, "Parking"),
  sourceUrl: CIRCUIT_GUIDE.gettingThere.sourceUrl
}

/**
 * The three-day and Sunday prices of one grandstand, by rows where the
 * organiser prices them that way. `low` and `high` are the adult prices.
 */
const stand = (
  name: string,
  zoneId: string,
  text: string,
  low: number,
  high: number = low
): IndyCarStandRow => ({
  name,
  zoneId,
  positionConfidence: "official",
  status: "on_sale",
  prices: [{ label: "Adult", text, low, high }],
  cover: null
})

const UPPER_ROWS =
  "US$147 adult in the upper rows, US$129 in the lower six rows. Junior US$129 and US$102"

const THREE_DAYS_ALL_ROWS = "Three days: US$232 adult, US$184 junior"
const THREE_DAYS_BY_ROWS =
  "Three days: US$232 adult in the upper rows, US$184 in the lower six rows. Junior US$184 and US$145"
const SUNDAY_ALL_ROWS = "Sunday: US$147 adult, US$129 junior"

/** Grandstands as the organiser's pages and 2027 circuit map place them. */
const STANDS: IndyCarStandRow[] = [
  stand("Grandstand 29", "front", THREE_DAYS_BY_ROWS, 184, 232),
  stand("Grandstand 30", "front", SUNDAY_ALL_ROWS, 147),
  stand("Grandstand 31", "front", `Sunday: ${UPPER_ROWS}`, 129, 147),
  stand("Grandstand 40", "t1", THREE_DAYS_ALL_ROWS, 232),
  stand(
    "Grandstand 36",
    "t1",
    "Sunday: US$147 adult, US$129 junior. Saturday: US$129 adult",
    129,
    147
  ),
  stand("Grandstand 5", "pike", THREE_DAYS_ALL_ROWS, 232),
  stand("Grandstand 6", "pike", SUNDAY_ALL_ROWS, 147),
  stand("Grandstand 7", "pike", THREE_DAYS_ALL_ROWS, 232),
  stand(
    "Grandstand 16",
    "t9",
    `Sunday: ${UPPER_ROWS}. Saturday: US$147 adult`,
    129,
    147
  ),
  stand("Grandstand 18", "t9", THREE_DAYS_ALL_ROWS, 232),
  stand(
    "Grandstand 24",
    "t11",
    `Sunday: ${UPPER_ROWS}. Saturday: US$147 adult`,
    129,
    147
  ),
  stand("Grandstand 25", "t11", THREE_DAYS_BY_ROWS, 184, 232),
  stand(
    "Grandstand 26",
    "linden",
    `Sunday: ${UPPER_ROWS}. Saturday: US$129 adult`,
    129,
    147
  ),
  stand("Grandstand 27", "linden", THREE_DAYS_BY_ROWS, 184, 232)
]

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: true,
    lowestPrice: { amount: 59, currency: "USD", blankReason: null }
  },
  heroDateText: "April 16–18, 2027",
  placeText: "Long Beach, California, USA",
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "Race day"),
      meta: RACE_START
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: "April 16–18, 2027",
      meta: "Friday to Sunday"
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Temporary street circuit, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`,
      meta: "11 turns"
    },
    {
      icon: "flag",
      label: "Laps and distance",
      value: factText(RACE_PAGE.atAGlance, "Distance"),
      state: "pending"
    },
    {
      icon: "plane",
      label: "Nearest airport",
      value: "Long Beach Airport (LGB)",
      meta: "About 5 miles (8.5 km), about 14 minutes by road"
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "US$59 general admission",
      meta: "Friday. All prices include fees."
    },
    {
      icon: "users",
      label: "Children",
      value: "One junior (12 and under) free",
      meta: "With a ticket-bearing adult in general admission."
    },
    {
      icon: "ticket",
      label: "Race-day general admission",
      value: "US$115 for Sunday",
      meta: "Admission only, no seating."
    }
  ],
  tileRowLabels: [
    "Race weekend",
    "Race day",
    "Race start",
    "Distance",
    "Cheapest day ticket",
    "Children",
    "Race-day general admission"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "General admission, three days",
      covers: passFor("2027-04-16", "2027-04-18"),
      price: 154,
      unit: "three days",
      includes: [
        {
          included: true,
          text: "Unreserved seating on Friday and Saturday only."
        },
        {
          included: true,
          text: "One junior (12 and under) is free with a ticket-bearing adult."
        },
        { included: true, text: "All prices include fees." }
      ]
    },
    {
      title: "General admission, Friday",
      covers: onDay("2027-04-16"),
      price: 59,
      unit: "Friday",
      summary: "The cheapest day ticket.",
      includes: [],
      foot: "Saturday US$115. Sunday US$115. Admission only, no seating."
    },
    {
      title: "General admission, Sunday",
      covers: onDay("2027-04-18"),
      price: 115,
      unit: "Sunday",
      summary: "The cheapest race-day ticket. Admission only, no seating.",
      includes: []
    },
    {
      title: "Reserved seat, three days",
      covers: passFor("2027-04-16", "2027-04-18"),
      price: 184,
      from: true,
      unit: "three days",
      summary:
        "Three-day admission with a reserved seat on Saturday or Sunday.",
      includes: [
        {
          included: false,
          text: "Anyone sitting in grandstand seats needs a reserved seat ticket, whatever their age."
        }
      ],
      footLink: { text: "Compare the grandstands", sectionKey: "where-to-sit" },
      featured: true
    },
    {
      title: "Reserved seat, Sunday",
      covers: onDay("2027-04-18"),
      price: 129,
      from: true,
      unit: "Sunday",
      includes: []
    }
  ],
  sellerCta: "Buy from the organiser",
  seating: {
    pick: "zone",
    zones: [
      { id: "front", label: "Front straight, start/finish line" },
      { id: "t1", label: "Near Turn 1" },
      { id: "pike", label: "Pike side of Shoreline Drive" },
      { id: "t9", label: "Turn 9–10 end" },
      { id: "t11", label: "Turn 11" },
      { id: "linden", label: "Linden Avenue and Shoreline Drive" }
    ],
    stands: STANDS,
    mapNote:
      "This comes from the organiser's official pages and its 2027 circuit map. The organiser gives no view descriptions. Check the official circuit map before you buy.",
    callout: "Accessible grandstands: 7, 16, 26 and 31.",
    tableTitle: "Reserved seats",
    priceNote:
      "From the stands still on sale on December 7, 2026. All prices include fees."
  },
  mapKey: [],
  airports: [
    {
      code: "LGB",
      name: "Long Beach Airport",
      distanceKm: 8.5,
      notes: [
        "About 14 minutes by road. Taxi, rideshare or Long Beach Transit bus."
      ]
    },
    {
      code: "LAX",
      name: "Los Angeles International Airport",
      distanceKm: 36.3,
      notes: [
        "About 33 minutes by road. Car, rideshare, or the Metro A Line rail to downtown Long Beach."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Downtown Long Beach",
      distanceKm: null,
      note: "The circuit runs through downtown around the Convention Center. It is about 0.6 miles (1.0 km) away, and walkable from downtown hotels. The organiser lists its official hotel and others within walking distance on Ocean Boulevard, Pine Avenue, Bay Street and First Street."
    },
    {
      name: "Queensway Drive",
      distanceKm: null,
      note: "The organiser lists hotels 1 mile (1.6 km) from the circuit."
    },
    {
      name: "Near Long Beach Airport",
      distanceKm: null,
      note: "The organiser lists hotels 5.3 miles (8.5 km) and 6.2 miles (10 km) from the circuit, on Lakewood Boulevard and Airport Plaza Drive."
    },
    {
      name: "Carson",
      distanceKm: null,
      note: "The organiser lists a hotel 8.7 miles (14 km) from the circuit."
    },
    {
      name: "Belmont Shore and East Long Beach",
      distanceKm: null,
      note: "Not listed yet."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "train", "Train and bus"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "rideshare", "Rideshare and taxi"),
    PARKING_CARD,
    travelMode(CIRCUIT_GUIDE.gettingThere, "ticket", "Entries"),
    {
      id: "race-weekend",
      icon: "bus",
      title: CIRCUIT_GUIDE.gettingAround.title,
      items: CIRCUIT_GUIDE.gettingAround.blocks.flatMap(block =>
        "list" in block ? block.list.items : []
      ),
      sourceUrl: CIRCUIT_GUIDE.gettingAround.sourceUrl
    }
  ],
  travelNotes: [...paragraphsOf(CIRCUIT_GUIDE.whereToStay)]
}

export const STREETS_OF_LONG_BEACH: IndyCarVenue = {
  slug: "streets-of-long-beach",
  name: "Streets of Long Beach",
  status: "built",
  eventName: LONG_BEACH_2027_DISPLAY_TITLE,
  weekend: { start: "2027-04-16", end: "2027-04-18" },
  raceDays: ["2027-04-18"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
