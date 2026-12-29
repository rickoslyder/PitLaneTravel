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
 * The Milwaukee Mile: one race page for both races of the 2027 IndyCar
 * doubleheader, then the circuit's IndyCar guide. 2027 tickets are not on
 * sale. Every price here is a 2026 price, shown for reference, as of
 * December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const LANDING = "https://wistatefair.com/wsfp/indycar-landing-page"
const A_Z_GUIDE = "https://wistatefair.com/wsfp/milwaukee-miles-faqs/"
const GARAGE_PASS = "https://wistatefair.com/wsfp/milwaukee-mile-garage-pass/"
const TICKET_STORE =
  "https://wistatefair.com/wsfp/indycar-weekend-at-the-milwaukee-mile/"
const GETTING_HERE = "https://wistatefair.com/wsfp/getting-here-parking/"
const INDYCAR_SCHEDULE_2026 =
  "https://www.indycar.com/-/media/Files/2026/NICS/16-17-MIL/indycar-weekendschedule-v3-MIL26.pdf"
const INDYCAR_EVENT_2027 =
  "https://www.indycar.com/Schedule/2027/Milwaukee-Race1"
const INDYCAR_RECAP_2026 =
  "https://www.indycar.com/news/2026/08/08-30-nics-milwaukee-race2"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const MOTORSPORT_RESULTS_2026 =
  "https://www.motorsport.com/indycar/news/official-race-results-2026-indycar-milwaukee-doubleheader/10850883/"
const VISIT_MILWAUKEE_2026 =
  "https://www.visitmilwaukee.org/blog/posts/post/indycar-weekend-guide/"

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
export const MILWAUKEE_2027_DISPLAY_TITLE = "IndyCar at Milwaukee 2027"

/** Open: the organiser's name for the doubleheader weekend. */
export const MILWAUKEE_OFFICIAL_NAME = "Snap-on INDYCAR Weekend"

/**
 * Open: every 2026 price line on the page, as "Ticket | Price", in one block
 * so the lines can be changed or removed in one edit. They are 2026 prices,
 * shown for reference, not 2027 prices. The garage-pass lines are still
 * posted on the park's garage-pass page. The Friday line is from Visit
 * Milwaukee's 2026 weekend guide, a secondary source.
 */
export const MILWAUKEE_2026_PRICE_LINES = {
  friday: "Friday | From US$10",
  saturdayGeneralAdmission: "Saturday general admission | Not listed yet",
  sundayGeneralAdmission: "Sunday general admission | Not listed yet",
  weekendPass: "Weekend pass | Not listed yet",
  orderFee:
    "Order fee | US$5 (current listing on the organiser's ticket store)",
  garagePassFriday: "Garage pass, Friday (2026) | US$25",
  garagePassSaturdayOrSunday: "Garage pass, Saturday or Sunday (2026) | US$40",
  garagePassWeekend: "Garage pass, weekend (2026) | US$75"
} as const

const priceOf = (line: string): number | null => priceRange(cells(line)[1]).low
const priceCell = (line: string): string => cells(line)[1]

const GARAGE_PASS_PRICES = `US$${priceOf(
  MILWAUKEE_2026_PRICE_LINES.garagePassFriday
)} Friday, US$${priceOf(
  MILWAUKEE_2026_PRICE_LINES.garagePassSaturdayOrSunday
)} Saturday or Sunday, US$${priceOf(
  MILWAUKEE_2026_PRICE_LINES.garagePassWeekend
)} weekend`

const RACE_PAGE: IndyCarRacePage = {
  title: MILWAUKEE_2027_DISPLAY_TITLE,
  statusText:
    "Tickets are not on sale yet. Renewals for 2026 Weekend Passholders and Reserved Single-Day Ticketholders run February 12–18, 2027, and anyone can buy from February 19, 2027 at 10:00 AM Central Time. Race 1 is Saturday, August 28, 2027, at 2:30 PM at the track (3:30 PM ET). Race 2 is Sunday, August 29, 2027, at 12:00 PM at the track (1:00 PM ET). Every price on this page is a 2026 price, shown for reference.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar races twice at the Milwaukee Mile in 2027. Race 1 is on Saturday, August 28 and Race 2 is on Sunday, August 29. Track action starts on Friday, August 27. The organiser calls the weekend a doubleheader and the only one on the calendar.",
          "The races are on FOX. Tune-in times aren't announced.",
          "In 2026 rain split Race 1 across two days. Pato O'Ward won both races on Sunday, August 30, 2026. Keep Sunday free in case Saturday's race carries over."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar at Milwaukee. A doubleheader: two races.",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Official name",
        text: `${MILWAUKEE_OFFICIAL_NAME} (the organiser's name for the weekend)`,
        wide: true,
        sourceUrl: LANDING
      },
      {
        label: "Circuit",
        text: "The Milwaukee Mile, Wisconsin State Fair Park, West Allis, Wisconsin",
        wide: true,
        sourceUrl: LANDING
      },
      {
        label: "Race weekend",
        text: "Friday, August 27 to Sunday, August 29, 2027",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race 1",
        text: "Saturday, August 28, 2027",
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race 2",
        text: "Sunday, August 29, 2027",
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race start",
        text: "Race 1: 2:30 PM at the track (3:30 PM ET). Race 2: 12:00 PM at the track (1:00 PM ET).",
        wide: true,
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not announced yet. Both 2026 races were 250 laps.",
        wide: true,
        sourceUrl: INDYCAR_RECAP_2026
      },
      {
        label: "Tickets",
        text: "Renewals February 12–18, 2027. Anyone can buy from February 19, 2027 at 10:00 AM Central Time. 2027 prices not listed yet.",
        wide: true,
        sourceUrl: LANDING
      },
      {
        label: "Official seller",
        text: "Etix, through Wisconsin State Fair Park. It is the only authorised seller.",
        wide: true,
        sourceUrl: LANDING
      },
      {
        label: "Contact",
        text: "wsfp@wistatefair.com or +1 414 266 7000",
        wide: true,
        sourceUrl: LANDING
      },
      { label: "On TV", text: "FOX", wide: true }
    ],
    note: [
      link("See ticket news", LANDING),
      " on the official Wisconsin State Fair Park site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: LANDING,
    blocks: [
      {
        paragraphs: [
          "Both race starts are published; practice, qualifying and gate times are not yet published for 2027."
        ]
      },
      {
        days: [
          {
            date: "2027-08-27",
            dateText: "Friday, August 27",
            items: [{ text: "Track action starts. Times: Not listed yet." }]
          },
          {
            date: "2027-08-28",
            dateText: "Saturday, August 28",
            items: [
              {
                time: "2:30 PM",
                text: "Race 1. IndyCar's schedule lists the start at 3:30 PM ET, which is 2:30 PM at the track."
              }
            ]
          },
          {
            date: "2027-08-29",
            dateText: "Sunday, August 29",
            items: [
              {
                time: "12:00 PM",
                text: "Race 2. IndyCar's schedule lists the start at 1:00 PM ET, which is 12:00 PM at the track."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 weekend, for reference only.",
            text: "These are 2026 times in Central Time. They aren't a promise for 2027. Session times are from IndyCar's 2026 weekend schedule. Gate times are from the park's garage-pass page. The Sunday grandstand time of 8:00 AM is from Visit Milwaukee."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "Programme"],
          rows: [
            cells(
              "Friday, August 28, 2026 | Gates 12:00 PM. IndyCar practice 5:00 PM."
            ),
            cells(
              "Saturday, August 29, 2026 | Gates 7:00 AM. IndyCar qualifying 10:00 AM. Race 1 (the Snap-on Makers and Fixers 250) 1:30 PM. Rain suspended it after 90 laps and it was finished on Sunday."
            ),
            cells(
              "Sunday, August 30, 2026 | Gates 7:30 AM. Grandstands 8:00 AM. INDY NXT race 10:00 AM. Race 2 (the Snap-on Milwaukee Mile 250) 12:00 PM."
            )
          ]
        }
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: LANDING,
    blocks: [
      {
        paragraphs: [
          "Renewals for 2026 Weekend Passholders and Reserved Single-Day Ticketholders run February 12–18, 2027. Anyone can buy weekend passes and single-day tickets from February 19, 2027 at 10:00 AM Central Time. 2027 prices are not listed yet. The only authorised seller is Etix, through Wisconsin State Fair Park. Questions: wsfp@wistatefair.com or +1 414 266 7000."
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
          rows: Object.values(MILWAUKEE_2026_PRICE_LINES).map(cells)
        }
      },
      {
        list: {
          title: "Good to know:",
          items: [
            "Friday from US$10 is a 2026 price, from Visit Milwaukee's 2026 weekend guide, a secondary source.",
            "The organiser's ticket store still says all orders have a US$5 fee, and mailed tickets or vouchers cost an extra US$5.",
            "Reserved seats were assigned. General admission was also on sale.",
            "Ages, 2026 policy, still posted on the park's A-Z Guide, which has not been updated for 2027: children aged 3 and over need a reserved ticket. General admission youth aged 11 and under are free with an adult general admission grandstand ticket. Children aged 2 and under may sit on a ticketholder's lap.",
            "A general admission or reserved ticket includes the infield. There is no separate infield ticket. This is from the park's A-Z Guide (2026 policy).",
            "Garage pass prices above are 2026 figures, still posted on the park's garage-pass page. An infield camping package was also sold. Camping prices: Not listed yet.",
            "The Free Fan Zone was free."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "2027 prices:",
            text: "Not listed yet. Check the organiser's page before tickets go on sale on February 19, 2027."
          }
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
          "The organiser hasn't published seating advice or per-section prices."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Seat types in 2026:",
              text: "reserved, assigned grandstand seats, and general admission."
            },
            {
              lead: "Infield:",
              text: "general admission and reserved tickets included it in 2026. There are three video boards in the infield."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: grandstand sections, what each looks onto, and what each costs."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: A_Z_GUIDE,
    blocks: [
      { paragraphs: ["From Wisconsin State Fair Park's policies:"] },
      {
        list: {
          items: [
            {
              lead: "Bags:",
              text: "up to 23 × 25 × 30 cm (9 × 10 × 12 inches)."
            },
            {
              lead: "Cooler:",
              text: [
                "one soft-sided cooler, with sealed water and ice only. No other outside food or drink. The park's policy pages word this slightly differently, and one says one sealed bottled water per person, so check the ",
                link("park's IndyCar page", LANDING),
                " before you go."
              ]
            },
            { lead: "Seat cushions:", text: "allowed, without metal." },
            {
              lead: "Not allowed:",
              text: "outside chairs, tripods and selfie sticks. Strollers aren't allowed either, except in the Fan Zone."
            },
            { lead: "Security:", text: "metal detection at the gate." },
            { lead: "Re-entry:", text: "a handstamp lets you back in." },
            { lead: "Alcohol:", text: "21 and over." }
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the park's official pages:"] },
      {
        tips: [
          tip(
            "Arrive well before qualifying.",
            "In 2026 the gates opened at 7:00 AM on Saturday (the park's garage-pass page). On Sunday the gates opened at 7:30 AM, and the grandstands at 8:00 AM (Visit Milwaukee).",
            "Wisconsin State Fair Park garage pass page",
            GARAGE_PASS
          ),
          tip(
            "Keep Sunday free.",
            "IndyCar and INDY NXT don't run in the rain on ovals. In 2026 Race 1 was split across two days.",
            "Wisconsin State Fair Park IndyCar weekend page",
            LANDING
          ),
          tip(
            "Use the Free Fan Zone.",
            "It is on site.",
            "Wisconsin State Fair Park IndyCar weekend page",
            LANDING
          ),
          tip(
            "Keep your handstamp.",
            "It lets you re-enter.",
            "Wisconsin State Fair Park A-Z Guide",
            A_Z_GUIDE
          ),
          tip(
            "Take a bus.",
            "MCTS routes 18 and 33 serve the park.",
            "Wisconsin State Fair Park getting here and parking",
            GETTING_HERE
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar at Milwaukee",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Parking: street parking around the fair park",
        text: 'A fan\'s advice before the 2024 return was, "There is plenty of street parking on 3 of the 4 sides of the fair park. I would aim for between 77th and 82nd and Orchard North."',
        reports: [
          {
            label: "A fan on TrackForum, May 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7195072-milwaukee-tips"
              )
            ]
          }
        ]
      },
      {
        title: "Parking: side streets and yards",
        text: 'Another fan said, "There is typically parking on side streets and yards around the fair grounds. I paid nothng for a street spot the last time I was there."',
        reports: [
          {
            label: "A fan on TrackForum, May 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7195072-milwaukee-tips"
              )
            ]
          }
        ]
      },
      {
        title: "Parking: coming from the south",
        text: 'A third fan said, "On street parking is easy, I come from the south on National and work my way closer from the iron works and behind the hotel."',
        reports: [
          {
            label: "A fan on TrackForum, May 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7195072-milwaukee-tips"
              )
            ]
          }
        ]
      },
      {
        title: "Garage pass",
        text: 'One fan said, "Definitely get the garage pass if you can, the access in this series is as good as it gets." Another said, "The garage pass nice at Milwaukee because the paddock and motor homes are all squeezed together in a small footprint, so you have ample opportunity to see drivers."',
        reports: [
          {
            label: "Fans on TrackForum, May 2024",
            links: [
              link(
                "TrackForum",
                "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7195072-milwaukee-tips"
              )
            ]
          }
        ]
      },
      {
        title: "Video boards and sun glare",
        text: 'A fan at the 2024 doubleheader, writing about the three front-stretch video boards, said "the angle of the sun made them hard to see for most of yesterday."',
        reports: [
          {
            label: "A fan blog, September 2024",
            links: [
              link(
                "The Pit Window",
                "https://thepitwindow.blog/2024/09/02/milwaukee-wrap-up-indycar-can-go-home-again/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 5 fans on TrackForum and The Pit Window, May 2024 to September 2024. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: INDYCAR_RECAP_2026,
    blocks: [
      {
        paragraphs: [
          "IndyCar raced twice at the Milwaukee Mile over the weekend of August 28–30, 2026. Both races were 250 laps. Pato O'Ward won both, on Sunday, August 30."
        ]
      },
      {
        list: {
          title: "Race 1: Snap-on Makers and Fixers 250",
          items: [
            "Started Saturday, August 29, 2026. Rain suspended it and it was finished on Sunday."
          ]
        }
      },
      {
        table: {
          columns: ["Finish", "Driver"],
          rows: [
            ["1", "Pato O'Ward, 2:11:42.1669. He won by 1.7535 seconds."],
            ["2", "David Malukas"],
            ["3", "Rinus VeeKay"]
          ]
        }
      },
      {
        list: {
          title: "Race 2: Snap-on Milwaukee Mile 250",
          items: ["Run on Sunday, August 30, 2026."]
        }
      },
      {
        table: {
          columns: ["Finish", "Driver"],
          rows: [
            ["1", "Pato O'Ward, 1:57:50.2411. He won by 0.7916 seconds."],
            ["2", "Scott McLaughlin"],
            ["3", "Christian Lundgaard"]
          ]
        }
      },
      {
        paragraphs: [
          "Alex Palou finished fifth in Race 2 and clinched his fifth title. O'Ward is the first driver to win two IndyCar races in a day since Rick Mears in 1981. The weekend set a track record of 372 on-track passes for position. The 2025 winner was Christian Rasmussen."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When are the IndyCar races at Milwaukee?",
      answer:
        "Saturday, August 28 and Sunday, August 29, 2027. Track action starts on Friday, August 27."
    },
    {
      question: "Are there two races?",
      answer: "Yes. Race 1 is on Saturday and Race 2 is on Sunday."
    },
    {
      question: "When do tickets go on sale?",
      answer:
        "Not yet. Renewals for 2026 Weekend Passholders and Reserved Single-Day Ticketholders run February 12–18, 2027, and anyone can buy from February 19, 2027 at 10:00 AM Central Time. 2027 prices are not listed yet."
    },
    {
      question: "How much are tickets?",
      answer:
        "Not listed yet for 2027. In 2026, Friday tickets started at US$10. Saturday, Sunday and weekend-pass prices: Not listed yet."
    },
    {
      question: "What time do the races start?",
      answer:
        "Not listed yet. In 2026 Race 1 was at 1:30 PM and Race 2 at 12:00 PM, Central Time."
    },
    {
      question: "What happens if it rains?",
      answer:
        "IndyCar and INDY NXT don't run in the rain on ovals. In 2026 Race 1 was suspended on Saturday and finished on Sunday."
    },
    {
      question: "Can I bring a cooler?",
      answer: "Yes. One soft-sided cooler, with sealed water and ice only."
    },
    {
      question: "Can I come and go?",
      answer: "Yes. A handstamp lets you re-enter."
    },
    {
      question: "Where is the track?",
      answer:
        "At Wisconsin State Fair Park, 640 S 84th St, West Allis, Wisconsin."
    }
  ],
  sources: {
    intro:
      "Official pages, checked December 7, 2026. Official park and IndyCar pages are listed first.",
    items: [
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("IndyCar weekend page, 2027 status", LANDING)]
      },
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("A-Z Guide (Milwaukee Mile FAQs)", A_Z_GUIDE)]
      },
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("Garage pass page", GARAGE_PASS)]
      },
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("IndyCar ticket store", TICKET_STORE)]
      },
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("Getting here and parking", GETTING_HERE)]
      },
      {
        publisher: "IndyCar",
        text: [source("2026 weekend schedule (PDF)", INDYCAR_SCHEDULE_2026)]
      },
      {
        publisher: "IndyCar",
        text: [
          {
            text: "2027 schedule (race starts), checked December 21, 2026",
            url: INDYCAR_SCHEDULE,
            checkedOn: "2026-12-21"
          },
          ", ",
          source("Milwaukee Mile, Race 1 event page", INDYCAR_EVENT_2027)
        ]
      },
      {
        publisher: "IndyCar",
        text: [source("Race 2 recap, August 30, 2026", INDYCAR_RECAP_2026)]
      },
      {
        publisher: "Motorsport.com",
        text: [
          source(
            "Official results, 2026 Milwaukee doubleheader",
            MOTORSPORT_RESULTS_2026
          )
        ]
      },
      {
        publisher: "Visit Milwaukee (tourism board, secondary)",
        text: [source("IndyCar weekend guide, 2026", VISIT_MILWAUKEE_2026)]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "The Milwaukee Mile" },
      {
        label: "Where",
        text: "Wisconsin State Fair Park, 640 S 84th St, West Allis, Wisconsin",
        wide: true,
        sourceUrl: GETTING_HERE
      },
      {
        label: "Layout",
        text: "1 mile (1.63 km) oval, officially 1.015 miles, about 9 degrees of banking",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      { label: "Opened", text: "1903", sourceUrl: INDYCAR_EVENT_2027 },
      {
        label: "Race in 2027",
        text: "IndyCar at Milwaukee, two races: August 28 and 29",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Nearest airport",
        text: "Milwaukee Mitchell International (MKE), about 11 miles (18 km)",
        wide: true
      },
      {
        label: "Public transport",
        text: "MCTS bus routes 18 and 33",
        wide: true,
        sourceUrl: GETTING_HERE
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
              lead: "Layout:",
              text: "a 1 mile (1.63 km) oval, officially 1.015 miles, with about 9 degrees of banking."
            },
            {
              lead: "History:",
              text: "opened in 1903 and billed as the oldest continuously operating motor speedway. It was paved in 1954."
            },
            {
              lead: "Infield:",
              text: "three video boards and a Free Fan Zone."
            },
            {
              lead: "Race distance:",
              text: "not announced for 2027. Both 2026 races were 250 laps."
            },
            { lead: "Lap record:", text: "Not listed yet." },
            {
              lead: "Track map:",
              text: [
                link("IndyCar's event page", INDYCAR_EVENT_2027),
                " has the official track map (opens in a new tab)."
              ]
            }
          ]
        }
      }
    ]
  },
  gettingThere: {
    key: "getting-there",
    title: "Getting there",
    sourceUrl: GETTING_HERE,
    blocks: [
      {
        paragraphs: [
          "Address: Wisconsin State Fair Park, 640 S 84th St, West Allis, Wisconsin."
        ]
      },
      {
        list: {
          title: "By road",
          items: [
            "Take I-94 to the 84th Street exit. Only right turns are allowed into the park."
          ]
        }
      },
      {
        list: {
          title: "Rideshare",
          items: ["Drop-off is west of the Main Entrance."]
        }
      },
      {
        list: {
          title: "Bus",
          items: [
            "MCTS routes 18 and 33 serve the park.",
            {
              lead: "Route 18:",
              text: "downtown to State Fair via National and Greenfield Avenues, with stops near 81st and 84th Streets."
            },
            {
              lead: "Route 33:",
              text: "along Vliet Street, Glenview Avenue and 84th Street, stopping near Greenfield Avenue."
            }
          ]
        }
      },
      {
        list: {
          title: "Bikes",
          items: [
            "Racks at Adler Street and at Greenfield Avenue and S 81st Street."
          ]
        }
      },
      {
        list: {
          items: [
            {
              lead: "Milwaukee Mitchell International (MKE):",
              text: "about 11 miles (18 km), about 23 minutes by road. Go by car or rideshare, or by MCTS bus through downtown to Route 18 or 33."
            },
            {
              lead: "Chicago O'Hare (ORD):",
              text: "about 84 miles (135 km), about 2 hours 10 minutes by road. Hire a car and take I-94."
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
    sourceUrl: GETTING_HERE,
    blocks: [
      {
        paragraphs: [
          "Parking prices and the 2027 parking plan aren't published. The park's own page gives no race-weekend price."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Parking:",
              text: "usually, infield, general and accessible parking at State Fair Park can be booked in advance. Motorcycle parking is first come, first served, and bike parking is free. Prices and the 2027 parking plan: Not listed yet."
            },
            { lead: "Rideshare:", text: "drop-off west of the Main Entrance." },
            { lead: "Bus:", text: "MCTS routes 18 and 33." },
            {
              lead: "Bikes:",
              text: "racks at Adler Street and at Greenfield Avenue and S 81st Street."
            },
            { lead: "Re-entry:", text: "a handstamp lets you back in." }
          ]
        }
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    blocks: [
      {
        paragraphs: [
          "The park has no official hotel partner that we could find. Hotel names, rates and availability: not listed yet."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "West Allis, next to the park:",
              text: "a hotel sits beside the park on West Greenfield Avenue. It is a commercial listing, not an official event partner."
            },
            {
              lead: "Milwaukee Mitchell International (MKE):",
              text: "about 11 miles (18 km), about 23 minutes by road."
            },
            {
              lead: "Infield camping:",
              text: "usually, race-weekend camping in the infield includes a campsite, four weekend passes and parking for one car."
            }
          ]
        }
      },
      {
        paragraphs: ["Distances by road are map figures, not official figures."]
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
      question: "Where is the Milwaukee Mile?",
      answer:
        "At Wisconsin State Fair Park, 640 S 84th St, West Allis, Wisconsin."
    },
    {
      question: "How do I get there by bus?",
      answer: "MCTS routes 18 and 33 serve the park."
    },
    {
      question: "Which highway exit do I take?",
      answer:
        "I-94 to the 84th Street exit. Only right turns are allowed into the park."
    },
    {
      question: "Where do rideshares stop?",
      answer: "West of the Main Entrance."
    },
    {
      question: "How far is the airport?",
      answer:
        "About 11 miles (18 km) to Milwaukee Mitchell International, about 23 minutes by road."
    },
    {
      question: "How long is the track?",
      answer: "1 mile (1.63 km), officially 1.015 miles."
    },
    { question: "Is there a lap record?", answer: "Not listed yet." }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("Getting here and parking", GETTING_HERE)]
      },
      {
        publisher: "Wisconsin State Fair Park",
        text: [source("IndyCar weekend page", LANDING)]
      },
      {
        publisher: "IndyCar",
        text: [source("Milwaukee Mile, Race 1 event page", INDYCAR_EVENT_2027)]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const START_TIME = {
  text: factText(RACE_PAGE.atAGlance, "Race start"),
  provisional: true
}

/** The race weekend card: parking, rideshare, bus, bikes and re-entry. */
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
  heroDateText: "August 27–29, 2027",
  placeText: "West Allis, Wisconsin, USA",
  tiles: [
    {
      icon: "calendar",
      label: "Race days",
      value: "Saturday, August 28 and Sunday, August 29, 2027",
      meta: START_TIME.text,
      state: "warn"
    },
    {
      icon: "flag",
      label: "Official name",
      value: MILWAUKEE_OFFICIAL_NAME,
      meta: "The organiser's name for the weekend"
    },
    {
      icon: "gauge",
      label: "Track",
      value: factText(CIRCUIT_GUIDE.atAGlance, "Layout")
    },
    {
      icon: "ticket",
      label: "Friday (2026 price)",
      value: priceCell(MILWAUKEE_2026_PRICE_LINES.friday),
      meta: "A 2026 price, from Visit Milwaukee's 2026 weekend guide, a secondary source."
    },
    {
      icon: "ticket",
      label: "Garage pass (2026 prices)",
      value: GARAGE_PASS_PRICES,
      meta: "2026 figures, still posted on the park's garage-pass page."
    },
    {
      icon: "ticket",
      label: "Saturday general admission",
      value: priceCell(MILWAUKEE_2026_PRICE_LINES.saturdayGeneralAdmission),
      state: "pending"
    },
    {
      icon: "ticket",
      label: "Sunday general admission",
      value: priceCell(MILWAUKEE_2026_PRICE_LINES.sundayGeneralAdmission),
      state: "pending"
    },
    {
      icon: "ticket",
      label: "Weekend pass",
      value: priceCell(MILWAUKEE_2026_PRICE_LINES.weekendPass),
      state: "pending"
    }
  ],
  tileRowLabels: ["Race 1", "Race 2", "Race start", "Official name"],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Layout"),
  priceCards: [
    {
      title: "2027 tickets",
      covers: unknownCoverage,
      price: null,
      blankReason: "not_on_sale",
      summary:
        "Renewals February 12–18, 2027. Anyone can buy from February 19, 2027 at 10:00 AM Central Time. 2027 prices not listed yet.",
      includes: []
    },
    {
      title: "Friday (2026 price)",
      covers: unknownCoverage,
      price: priceOf(MILWAUKEE_2026_PRICE_LINES.friday),
      from: true,
      unit: "2026 price",
      summary:
        "A 2026 price, from Visit Milwaukee's 2026 weekend guide, a secondary source.",
      includes: []
    },
    {
      title: "Garage pass (2026 prices)",
      covers: unknownCoverage,
      price: priceOf(MILWAUKEE_2026_PRICE_LINES.garagePassFriday),
      from: true,
      unit: "2026 prices",
      summary: `${GARAGE_PASS_PRICES}.`,
      includes: [],
      foot: "2026 figures, still posted on the park's garage-pass page."
    }
  ],
  sellerCta: "See ticket news",
  seating: null,
  mapKey: [
    {
      title: "Main Entrance",
      text: "Rideshare drop-off is west of it."
    },
    {
      title: "I-94, 84th Street exit",
      text: "Take I-94 to the 84th Street exit. Only right turns are allowed into the park."
    },
    {
      title: "Bike racks",
      text: "At Adler Street and at Greenfield Avenue and S 81st Street."
    }
  ],
  airports: [
    {
      code: "MKE",
      name: "Milwaukee Mitchell International",
      distanceKm: 18,
      notes: [
        "About 23 minutes by road.",
        "Go by car or rideshare, or by MCTS bus through downtown to Route 18 or 33."
      ]
    },
    {
      code: "ORD",
      name: "Chicago O'Hare",
      distanceKm: 135,
      notes: ["About 2 hours 10 minutes by road.", "Hire a car and take I-94."]
    }
  ],
  stayAreas: [
    {
      name: "West Allis, next to the park",
      distanceKm: null,
      note: "A hotel sits beside the park on West Greenfield Avenue. It is a commercial listing, not an official event partner."
    },
    {
      name: "Milwaukee Mitchell International (MKE)",
      distanceKm: 18,
      note: "About 23 minutes by road."
    },
    {
      name: "Infield camping",
      distanceKm: null,
      note: "Usually, race-weekend camping in the infield includes a campsite, four weekend passes and parking for one car."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "By road"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "rideshare", "Rideshare"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "bus", "Bus"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "bike", "Bikes"),
    RACE_WEEKEND_CARD
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround).slice(1),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1)
  ].filter((note, index, all) => all.indexOf(note) === index)
}

export const MILWAUKEE_MILE: IndyCarVenue = {
  slug: "milwaukee-mile",
  name: "Milwaukee Mile",
  status: "built",
  eventName: MILWAUKEE_2027_DISPLAY_TITLE,
  weekend: { start: "2027-08-27", end: "2027-08-29" },
  raceDays: ["2027-08-28", "2027-08-29"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
