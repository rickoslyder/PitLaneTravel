import { onDay } from "@/lib/ticket-coverage"
import { publishedTrackLength } from "./track-length"
import {
  factText,
  ledItems,
  noteParagraphs,
  plainText,
  priceRange,
  tablePrice,
  travelMode
} from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarLedText,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Streets of Detroit: the 2027 Detroit Grand Prix race page, then the
 * downtown Detroit street circuit's IndyCar guide. Prices are from the 2027
 * price chart and are as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const HOME = "https://www.detroitgp.com/"
const TICKETS = "https://www.detroitgp.com/buy-tickets/tickets"
const GENERAL_FAQS = "https://www.detroitgp.com/buy-tickets/general-faqs"
const FUTURE_SCHEDULE = "https://www.detroitgp.com/event-info/future-schedule"
const PRICE_CHART =
  "https://www.detroitgp.com/-/media/DETROIT/pdf/2027/27pricechart2.pdf"
const VISITOR_INFORMATION =
  "https://www.detroitgp.com/plan-your-visit/visitor-information"
const GATE_RESTRICTIONS =
  "https://www.detroitgp.com/plan-your-visit/gate-restrictions"
const POINTS_OF_INTEREST =
  "https://www.detroitgp.com/plan-your-visit/points-of-interest"
const TRACK_MAP = "https://www.detroitgp.com/event-info/track-map"
const EVENT_GUIDE_2026 =
  "https://www.detroitgp.com/-/media/DETROIT/pdf/2026/26eventguide.pdf"
const RACE_REPORT_2026 =
  "https://www.detroitgp.com/news-multimedia/news/2026/06/01/5-31-indycar-palou-races-to-detroit-win"
const PARKING = "https://www.detroitgp.com/plan-your-visit/parking"
const WAYFINDING = "https://www.detroitgp.com/plan-your-visit/wayfinding"
const FAST_FACTS = "https://www.detroitgp.com/event-info/fast-facts"
const PEOPLE_MOVER_SCHEDULE = "https://www.thepeoplemover.com/schedule"
const PEOPLE_MOVER_SCHEDULE_ARCHIVE =
  "https://web.archive.org/web/20260527214935/https://www.thepeoplemover.com/schedule"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Detroit"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/Detroit"

const TRACKFORUM_2024 =
  "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7190714-detroit-grand-prix"
const REDDIT_FREE_VIEWING_2023 =
  "https://www.reddit.com/r/INDYCAR/comments/1413elj/comment/jmzfh8t/"
const REDDIT_ROOFTOPS_2026 =
  "https://www.reddit.com/r/INDYCAR/comments/1tpatc8/comment/oo7dv95/"
const REDDIT_WHAT_TO_SEE_2024 =
  "https://www.reddit.com/r/INDYCAR/comments/1cyca10/comment/l597fjm/"
const REDDIT_GETTING_IN_OUT_2026 =
  "https://www.reddit.com/r/INDYCAR/comments/1tpatc8/comment/oo7b5wy/"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** Cells of one table row, as the copy writes it on one line. */
const cells = (row: string) => row.split(" | ")

/** The race title as the race page shows it. */
export const DETROIT_2027_DISPLAY_TITLE = "Detroit Grand Prix 2027"

/** Track length as IndyCar publishes it, in miles. */
export const DETROIT_TRACK_LENGTH_MILES = 1.645
/** The same length, kilometres first: "1.6 miles (2.647 km)". */
export const DETROIT_TRACK_LENGTH_TEXT = publishedTrackLength(
  DETROIT_TRACK_LENGTH_MILES
)

/** Bag or cooler size line, as the gate rules give it. */
export const DETROIT_BAG_SIZE_TEXT = "30 × 30 × 30 cm (12 × 12 × 12 in)"

const ROOFTOP_VIEWING: IndyCarLedText = {
  lead: "Rooftop viewing",
  text: "(four rooftops): Friday US$30. Saturday US$70. Sunday US$80. Saturday and Sunday US$130. Three days US$155."
}

const FRANKLIN_PARKING: IndyCarLedText = {
  lead: "Parking:",
  text: "Franklin Garage, advance only, needs an admission ticket. Friday US$75. Saturday US$100. Sunday US$100. Saturday and Sunday US$200. Three days US$275."
}

const RACE_PAGE: IndyCarRacePage = {
  title: DETROIT_2027_DISPLAY_TITLE,
  statusText:
    "2027 prices published. Race starts 12:30 PM ET on Sunday, June 6, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar races on the streets of downtown Detroit on June 4–6, 2027. It is the 37th Detroit Grand Prix. The IndyCar race is on Sunday, June 6.",
          "The weekend also has INDY NXT by Firestone and IMSA. IMSA's Chevrolet Sports Car Classic is on Saturday, June 5.",
          "Friday is cheap. Grandstands 1 and 9 are free general admission on Friday, first come first served. There are also free viewing platforms along East Jefferson all weekend, and free fan areas at Hart Plaza, Spirit Plaza and Woodward."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      { label: "Race", text: "Detroit Grand Prix" },
      {
        label: "Official name",
        text: "Chevrolet Detroit Grand Prix presented by Lear",
        wide: true
      },
      { label: "Circuit", text: "Downtown Detroit street circuit, 9 turns" },
      {
        label: "Race weekend",
        text: "Friday, June 4 to Sunday, June 6, 2027",
        wide: true
      },
      { label: "Race day", text: "Sunday, June 6, 2027" },
      {
        label: "Race start",
        text: "12:30 PM ET",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not listed yet for 2027. In 2026: 100 laps, about 165 miles (265 km).",
        wide: true
      },
      { label: "Also on track", text: "INDY NXT by Firestone and IMSA" },
      {
        label: "Tickets",
        text: "Reserved grandstand seats: Friday US$45–65, Saturday US$60–130, Sunday US$70–140. From the 2027 price chart, valid to January 18, 2027.",
        wide: true
      },
      {
        label: "Free on Friday",
        text: "Grandstands 1 and 9, first come first served, no paddock access",
        wide: true
      },
      {
        label: "Ticket line",
        text: "888-811-PRIX (7749), Monday to Friday, 9:00 AM–5:00 PM Eastern Time. tickets@detroitgp.com",
        wide: true
      },
      { label: "Official seller", text: "The Detroit Grand Prix" }
    ],
    note: [
      link("Find tickets", TICKETS),
      " on the official Detroit Grand Prix site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not yet published for 2027."
        ]
      },
      {
        days: [
          {
            date: "2027-06-04",
            dateText: "Friday, June 4",
            items: [
              {
                text: "Practice for INDY NXT, IndyCar and IMSA, including IMSA qualifying"
              }
            ]
          },
          {
            date: "2027-06-05",
            dateText: "Saturday, June 5",
            items: [{ text: "IMSA race. IndyCar and INDY NXT qualifying" }]
          },
          {
            date: "2027-06-06",
            dateText: "Sunday, June 6",
            items: [
              { text: "INDY NXT race. Time: Not listed yet." },
              {
                time: "12:30 PM",
                text: "The Grand Prix. IndyCar's schedule lists the start at 12:30 PM ET."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 timetable, for the pattern only.",
            text: "All times are local, 2026. They are not the 2027 times."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "2026 programme"],
          rows: [
            cells(
              "Friday, May 29, 2026 | 8:00 AM IMSA practice 1. 11:30 AM IMSA practice 2. 12:30 PM IndyCar autograph session. 2:00 PM INDY NXT practice 1. 3:05 PM–4:25 PM IndyCar practice 1. 4:50 PM and 5:10 PM IMSA qualifying. 6:30 PM–8:30 PM Cruise Night."
            ),
            cells(
              "Saturday, May 30, 2026 | 8:00 AM INDY NXT practice 2. 9:05 AM–10:25 AM IndyCar practice 2. 12:00 PM INDY NXT qualifying. 1:05 PM–2:30 PM IndyCar qualifying. 3:00 PM IMSA grid walk. 4:10 PM–5:50 PM IMSA race."
            ),
            cells(
              "Sunday, May 31, 2026 | 9:30 AM IndyCar warm-up. 10:36 AM INDY NXT race, 45 laps. 12:00 PM driver introductions. 12:45 PM start your engines. 12:52 PM IndyCar green flag, 100 laps. About 2:55 PM post-race ceremonies."
            )
          ]
        }
      },
      {
        paragraphs: [
          "In 2026 the box offices opened at 7:30 AM. The free fan areas at Spirit Plaza, Hart Plaza and Woodward were open 8:00 AM–6:00 PM on Friday and Saturday, and 8:00 AM–4:00 PM on Sunday."
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: PRICE_CHART,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, the Detroit Grand Prix. All prices are US dollars from the 2027 price chart, in effect through January 18, 2027 and subject to change. All sales are final, rain or shine, with no exchanges.",
          {
            lead: "Reserved grandstand seats.",
            text: "Row 1 is at the top of each grandstand. Paddock access is included with a grandstand ticket, and a grandstand ticket is valid for rooftop viewing."
          }
        ]
      },
      {
        table: {
          columns: [
            "Grandstand and rows",
            "Friday",
            "Saturday",
            "Sunday",
            "Two days, Sat–Sun",
            "Three days"
          ],
          rows: [
            cells(
              "3A rows 1–14, 3B rows 1–21 | US$65 | US$130 | US$140 | US$250 | US$285"
            ),
            cells(
              "3A rows 15–18, 3B rows 22–27 | US$55 | US$110 | US$120 | US$210 | US$235"
            ),
            cells(
              "3A rows 19–21, 3B rows 28–31 | US$45 | US$90 | US$100 | US$170 | US$200"
            ),
            cells(
              "3A and 3B accessible seating | US$55 | US$110 | US$120 | US$210 | US$235"
            ),
            cells(
              "3D rows 1–11, 4 and 8 rows 1–14 | US$60 | US$110 | US$120 | US$210 | US$240"
            ),
            cells(
              "4 and 8 rows 15–18 | US$50 | US$90 | US$100 | US$170 | US$205"
            ),
            cells(
              "4 and 8 rows 19–21 | US$45 | US$80 | US$90 | US$150 | US$180"
            ),
            cells(
              "8 accessible seating and front-row chairs | US$50 | US$90 | US$100 | US$170 | US$205"
            )
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Grandstands 9 and 1.",
            text: "Friday is free general admission seating in grandstands 1 and 9. Grandstands 9 (Sections A and B) and 1 have some obstructed viewing."
          }
        ]
      },
      {
        table: {
          columns: [
            "Grandstand and rows",
            "Saturday",
            "Sunday",
            "Two days, Sat–Sun"
          ],
          rows: [
            cells(
              "9 (Sections A and B) and 1, rows 1–14 | US$75 | US$85 | US$140"
            ),
            cells(
              "9 (Sections A and B) and 1, rows 15–18 | US$60 | US$70 | US$110"
            ),
            cells(
              "9 (Sections A and B) and 1, rows 19–21 | US$80 | US$90 | US$150"
            ),
            cells(
              "9 (Sections A and B) and 1, accessible seating and front-row chairs | US$80 | US$90 | US$150"
            ),
            cells("9 (Sections C to E), rows 1–14 | US$80 | US$90 | US$150"),
            cells("9 (Sections C to E), rows 15–18 | US$70 | US$80 | US$130"),
            cells("9 (Sections C to E), rows 19–21 | US$90 | US$100 | US$170"),
            cells(
              "9 (Sections C to E), front-row chairs | US$90 | US$100 | US$170"
            )
          ]
        }
      },
      {
        paragraphs: [ROOFTOP_VIEWING, { lead: "Tailgating", text: "" }]
      },
      {
        table: {
          columns: [
            "Package",
            "Friday",
            "Saturday",
            "Sunday",
            "Two days, Sat–Sun",
            "Three days"
          ],
          rows: [
            [
              "Franklin tailgating (parking and four rooftop tickets)",
              "",
              "US$500",
              "US$600",
              "",
              ""
            ]
          ]
        }
      },
      {
        paragraphs: [FRANKLIN_PARKING]
      },
      {
        list: {
          title: "Children",
          items: [
            "Children under 2 are free on a lap.",
            "Older children need a ticket for reserved seats and rooftops."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Delivery:",
            text: "tickets ship in mid-April, and digital tickets are available from May 1. The official FAQ doesn't state the year, so check it before you rely on these dates."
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
          "The grandstand number is the nearest turn. Sections are lettered left to right, and row 1 is at the top."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Grandstands 3A, 3B and 3D:",
              text: "around Turn 3. Views of each stand: Not listed yet."
            },
            {
              lead: "Grandstands 4 and 8:",
              text: "priced alongside 3D. Views: Not listed yet."
            },
            {
              lead: "Grandstands 9 (Sections A and B) and 1:",
              text: "these have the lowest Saturday and Sunday prices, and some obstructed viewing. Grandstands 1 and 9 are free on Friday."
            },
            {
              lead: "Rooftops:",
              text: "four rooftops are included in rooftop viewing, and a grandstand ticket is valid for them. The River East garage rooftop overlooks the two-sided pit lane, the finish line and the Turn 1 pit exit. The Beaubien garage rooftop views Turns 8 and 9."
            },
            {
              lead: "Franklin Garage tailgating, levels 2 to 6:",
              text: "views of Turn 9, the pit lane and the finish line."
            },
            {
              lead: "Free viewing platforms:",
              text: "along East Jefferson all weekend, and wheelchair accessible. A free accessible viewing platform sits between grandstands 3D and 4."
            },
            { lead: "Accessible grandstands:", text: "1, 3A, 3B, 8 and 9." }
          ]
        }
      },
      {
        paragraphs: ["Not listed yet: what you can see from each grandstand."]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: GATE_RESTRICTIONS,
    blocks: [
      { paragraphs: ["The Detroit Grand Prix's gate rules say:"] },
      {
        list: {
          items: [
            {
              lead: "Bag or cooler:",
              text: `up to ${DETROIT_BAG_SIZE_TEXT}.`
            },
            { lead: "Screening:", text: "wand or metal detector." },
            {
              lead: "No glass bottles or open containers.",
              text: "No alcohol brought in."
            },
            {
              lead: "Not allowed:",
              text: "chairs (tailgating areas only), flags and banners, video recording devices and tripods, drones, bicycles, large buggy strollers, hard-sided wagons, back-rest stadium seats and weapons. Flat cushions up to 46 cm (18 in) are fine."
            },
            {
              lead: "Allowed:",
              text: "umbrellas and collapsible wagons (not in the stands or on platforms). The 2026 guide also listed cameras, binoculars and scanners as fine."
            },
            {
              lead: "Re-entry:",
              text: "you can leave and return to the stands and rooftops with your ticket and wristband."
            }
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the Detroit Grand Prix's own pages:"] },
      {
        list: {
          items: [
            {
              lead: "Use free Friday.",
              text: "Grandstands 1 and 9 are free on Friday, and the free viewing platforms on East Jefferson are open all weekend. It is a cheap way to see which part of the circuit you like."
            },
            {
              lead: "Take the People Mover or the QLine.",
              text: "Both are free during the event. Don't plan on driving."
            },
            {
              lead: "Cross the track at the set times.",
              text: "Street-level crossings are open for short, scheduled periods. The Millender Skywalk is open all weekend."
            },
            {
              lead: "Leave bicycles at home.",
              text: "MoGo bikes are available in the city, but bicycles aren't allowed inside the circuit."
            }
          ]
        }
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Detroit Grand Prix",
    intro:
      "What fans told other fans after the downtown race. These reports are from 2023 to 2026 and are about the downtown circuit, which has been used since 2023. They don't apply to the older Belle Isle layout. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Grandstand 3",
        text: 'Fans who went to the downtown race spoke well of Grandstand 3. One said, in 2024, "I sat in grandstand 3 last year and it was great." Another said, "I did 3 and loved it." On the view from the front straight, a fan wrote, "Downtown sold out last year, but the grandstands were not heavily packed on the front straight, so I think there may have been problems with the sight lines. I know there are quite a few pedestrian bridges that cut into the view from the stands and probably some buildings that interfere with the view. If you can get in turn 3 it\'s worth it."',
        reports: [
          {
            label: "Fan report · May 2024",
            links: [
              link("TrackForum", `${TRACKFORUM_2024}?p=7190753#post7190753`),
              link("TrackForum", `${TRACKFORUM_2024}?p=7190763#post7190763`)
            ]
          },
          {
            label: "Fan report · May 2024",
            links: [
              link("TrackForum", `${TRACKFORUM_2024}?p=7190774#post7190774`)
            ]
          }
        ]
      },
      {
        title: "Watching from the Franklin garage",
        text: 'One of those fans also had a Franklin Parking garage pass: "I never saw a parking garage full of people watching a sporting event. It was crazy. We watched the sports car race from there before getting to 3 for Indy NXT."',
        reports: [
          {
            label: "Fan report · May 2024",
            links: [
              link("TrackForum", `${TRACKFORUM_2024}?p=7190763#post7190763`)
            ]
          }
        ]
      },
      {
        title: "Free viewing on Jefferson",
        text: 'A 2023 visitor wrote, "I was pretty skeptical of the free viewing, but they did a great job of making it feel like a public event. The entire Jefferson straight could be seen from sidewalk level and the free viewing platforms were actually pretty nice." The same fan said, "A lot of the buildings and garages were also accessible and provided elevated vantage points, and also a break from the noise and sun."',
        reports: [
          {
            label: "Fan report · June 2023",
            links: [link("r/INDYCAR", REDDIT_FREE_VIEWING_2023)]
          }
        ]
      },
      {
        title: "Rooftops, a cooler, and crossing the track",
        text: 'A fan in 2026 said, "I am a fan of the garage rooftops for viewing; pit lane in Detroit is kinda neat." They called Turn 3 the traditional "action", "but because it\'s a narrow street course there are bumps and bruises at every turn. Turn 2 is the end of the main drag." They also said, "I bring a small cooler with my soda pops and sandwiches for race day. You cannot cross the race track bridges during the race, so get settled before the race start time."',
        reports: [
          {
            label: "Fan report · May 2026",
            links: [link("r/INDYCAR", REDDIT_ROOFTOPS_2026)]
          }
        ]
      },
      {
        title: "What to see, and getting in and out",
        text: 'One 2024 visitor recommended "checking out the start/finish and pits, the paddock (included with your ticket), the river walk, Hart Plaza will have food merch and driver introductions, the free viewing areas on the straightaway on Jefferson, go inside the Ren Cen building to see old Indycars and other new/old cars on display." A 2026 visitor wrote, "The Ren Cen is inside the track but also available for free general admission so you have a lot of people mulling about." The same fan said, "I’ve found getting in and out (despite it being a very big crowd ) very easy."',
        reports: [
          {
            label: "Fan report · May 2024",
            links: [link("r/INDYCAR", REDDIT_WHAT_TO_SEE_2024)]
          },
          {
            label: "Fan report · May 2026",
            links: [link("r/INDYCAR", REDDIT_GETTING_IN_OUT_2026)]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 6 fans on TrackForum and r/INDYCAR, June 2023 to May 2026, about the downtown circuit only. Last checked December 7, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT_2026,
    blocks: [
      {
        paragraphs: [
          "The 2026 race was on Sunday, May 31, 2026, over 100 laps, about 165 miles (265 km)."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Alex Palou, from pole, by 3.0584 seconds over Kyle Kirkwood."
            },
            {
              lead: "Top five:",
              text: "Graham Rahal was third, Pato O'Ward fourth and Christian Lundgaard fifth."
            },
            { lead: "Laps led:", text: "Palou led 71 of 100 laps." },
            {
              lead: "Passing:",
              text: "173 passes, the most on an IndyCar street circuit in 2026."
            },
            { lead: "Cautions:", text: "five full-course yellows." },
            {
              lead: "Crowd:",
              text: "about 156,000 over three days, with Sunday grandstands and pit lane suites sold out."
            },
            { lead: "Television:", text: "1.17 million average viewers." }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the Detroit Grand Prix?",
      answer:
        "The weekend is June 4–6, 2027. The IndyCar race is on Sunday, June 6."
    },
    {
      question: "What time does the race start?",
      answer:
        "12:30 PM ET on Sunday, June 6, 2027, as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027. In 2026 the race started at 12:52 PM."
    },
    {
      question: "How much are tickets?",
      answer:
        "Reserved grandstand seats start at US$45 on Friday, US$60 on Saturday and US$70 on Sunday. Grandstands 1 and 9 are free on Friday."
    },
    {
      question: "Is there anything free?",
      answer:
        "Yes. Grandstands 1 and 9 are free on Friday, first come first served, with no paddock access. The viewing platforms along East Jefferson are free all weekend. The fan areas at Hart Plaza, Spirit Plaza and Woodward are free."
    },
    {
      question: "Can I bring a bag?",
      answer: `Yes, up to ${DETROIT_BAG_SIZE_TEXT}. It will be screened.`
    },
    {
      question: "Is it accessible?",
      answer:
        "Grandstands 1, 3A, 3B, 8 and 9 are wheelchair accessible. There is a free accessible viewing platform between grandstands 3D and 4, and the platforms on East Jefferson are accessible too."
    },
    {
      question: "What is on Friday?",
      answer:
        "Practice for INDY NXT, IndyCar and IMSA, including IMSA qualifying. In 2026 there was also an IndyCar autograph session and a Cruise Night. Times for 2027: Not listed yet."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Detroit Grand Prix",
        text: [
          source("home", HOME),
          ", ",
          source("tickets", TICKETS),
          ", ",
          source("general FAQs", GENERAL_FAQS),
          " and ",
          source("future schedule", FUTURE_SCHEDULE)
        ]
      },
      {
        publisher: "Detroit Grand Prix",
        text: [source("2027 price chart (PDF)", PRICE_CHART)]
      },
      {
        publisher: "Detroit Grand Prix",
        text: [
          source("visitor information", VISITOR_INFORMATION),
          ", ",
          source("gate restrictions", GATE_RESTRICTIONS),
          ", ",
          source("points of interest", POINTS_OF_INTEREST),
          " and ",
          source("track map", TRACK_MAP)
        ]
      },
      {
        publisher: "Detroit Grand Prix",
        text: [source("2026 event guide (PDF)", EVENT_GUIDE_2026)]
      },
      {
        publisher: "Detroit Grand Prix",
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
          source("2027 Detroit event page", INDYCAR_EVENT_2027)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Downtown Detroit street circuit" },
      { label: "Where", text: "Downtown Detroit, Michigan" },
      {
        label: "Length",
        text: `${DETROIT_TRACK_LENGTH_TEXT}, 9 turns`,
        sourceUrl: INDYCAR_EVENT_2027
      },
      { label: "Race in 2027", text: "Detroit Grand Prix, June 4–6" },
      {
        label: "Route",
        text: "Jefferson, Bates, Atwater, St. Antoine, Franklin and Rivard",
        wide: true
      },
      {
        label: "Nearest airport",
        text: "Detroit Metropolitan Airport (DTW), about 23 miles (37.8 km)",
        wide: true
      },
      {
        label: "Downtown",
        text: "The circuit is in it. About 0.9 miles (1.5 km), about 1 minute by car (map figure).",
        wide: true
      },
      {
        label: "Free transport",
        text: "Detroit People Mover and QLine, free during the event",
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
              text: [
                `${DETROIT_TRACK_LENGTH_TEXT}, as published by IndyCar. The organiser's fast facts page rounds the length differently. See the `,
                link("fast facts page", FAST_FACTS),
                "."
              ]
            },
            { lead: "Turns:", text: "9." },
            {
              lead: "Route:",
              text: "Jefferson, Bates, Atwater, St. Antoine, Franklin and Rivard."
            },
            {
              lead: "Race distance:",
              text: "100 laps, about 165 miles (265 km) in 2026. 2027: Not listed yet."
            },
            { lead: "Lap record:", text: "Not listed yet." },
            {
              lead: "Track map:",
              text: [
                link("the official track map", TRACK_MAP),
                " (opens in a new tab)."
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
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Airport:",
              text: "Detroit Metropolitan Airport (DTW) is about 23 miles (37.8 km) away, about 34 minutes by road. The DAX bus runs from the airport."
            },
            {
              lead: "Detroit People Mover:",
              text: "free during the event. Exit at Financial District, Millender or Renaissance Center stations."
            },
            {
              lead: "QLine:",
              text: "free during the event. It runs along Woodward Avenue from Midtown, New Center and the North End. Exit at State Street. It lets you park outside downtown and ride in."
            },
            {
              lead: "Parking:",
              text: "only the Franklin Garage, between Franklin Street and Woodbridge, is public inside the venue, in advance and with an admission ticket. The Millender, Center, Port Atwater, Beaubien and River East garages are closed to the public. In 2026 the Huntington Place lot was open Friday to Sunday, 6:00 AM–10:00 PM, at US$35 on arrival. 2027 parking prices: Not listed yet."
            },
            { lead: "Parking app:", text: "use the Park Detroit app." },
            {
              lead: "Drop-offs for rideshare and buses:",
              text: "West Fort Street between Washington and Shelby, and East on Riopelle between Jefferson and Woodbridge. A third drop-off point is on the official wayfinding page."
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
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Walk or ride free.",
              text: "The People Mover and QLine are free during the event."
            },
            {
              lead: "Crossing the track.",
              text: "Street-level crossings open for short, scheduled periods. The Millender Skywalk is open all weekend."
            },
            {
              lead: "Bikes.",
              text: "MoGo bikes are available in the city. No bicycles inside the circuit."
            },
            {
              lead: "People Mover hours in 2026:",
              text: "for the 2026 race, on May 29–31, 2026, it ran from 5:00 AM to 12:00 AM on Friday and Saturday and from 5:00 AM to 11:00 PM on Sunday, with trains arriving on average in under eight minutes. Those hours come from the operator's schedule page as published on May 27, 2026, before the race."
            },
            {
              lead: "People Mover regular hours:",
              text: "as listed in December 2026, trains run Monday to Friday from 6:30 AM to 12:00 AM, Saturday from 10:00 AM to 12:00 AM and Sunday from 10:00 AM to 10:00 PM, so each 2026 race day started earlier than a normal service day."
            },
            {
              lead: "Millender Center:",
              text: "on non-event days the Level 2 skybridge is open 6:00 AM to 8:00 PM, and after 8:00 PM you can still leave the station for the street."
            },
            {
              lead: "Renaissance Center:",
              text: "the Jefferson Avenue street-level entrance is open every service day. Inside the building, access is 6:30 AM to 10:00 PM Monday to Friday and 10:00 AM to 10:00 PM on weekends."
            },
            {
              lead: "People Mover hours and road closures for 2027:",
              text: "Not listed yet."
            }
          ]
        }
      },
      {
        list: {
          title: "Road closures in 2026",
          items: [
            "For the 2026 race, on May 29–31, 2026, downtown streets around the venue closed from May 26 and reopened at 5:00 AM between June 2 and June 4, 2026. This is the organiser's 2026 Grand Prix closure notice, kept here for reference. The 2027 plan is not published yet.",
            {
              lead: "Until 5:00 AM on June 2:",
              text: "Woodward between Larned and State Street, full closure. Cadillac Square from Randolph to Bates, local traffic only, and from Bates to Woodward, full closure."
            },
            {
              lead: "Until 5:00 AM on June 3:",
              text: "Atwater from Civic Center Drive to Bates, local traffic only, and from Bates to Riopelle, full closure. Bates from Jefferson to Atwater, full closure."
            },
            {
              lead: "Until 5:00 AM on June 4:",
              text: "Beaubien from Larned to Jefferson, full closure, and from Jefferson to Atwater, local traffic only. Renaissance Drive, local traffic only. Randolph from Larned to Jefferson, St. Antoine from Larned to Atwater and Rivard from Larned to Atwater, full closures."
            },
            {
              lead: "Also until 5:00 AM on June 4:",
              text: "the I-375 northbound and southbound service drive from Larned to Jefferson, eastbound, full closure. Eastbound Jefferson at M-10 to Rivard, full closure. Southbound M-10 from the Larned exit (Exit 1B) to Griswold, full closure."
            },
            {
              lead: "Kept open:",
              text: "I-375 southbound stayed open for local traffic only, and Jefferson stayed open via I-375 for local and tunnel traffic only. The Detroit Windsor Tunnel stayed open at all times."
            },
            "The list leaves out local and regional road projects, so the organiser asks drivers to follow the signs and check GPS for routing."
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
          "Pick an area, then check how you'll get to the circuit. Distances are by road, from a map, in free-flowing traffic."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Downtown Detroit:",
              text: "the circuit is here. About 0.9 miles (1.5 km), about 1 minute by car, by the map figure."
            },
            {
              lead: "Midtown and New Center:",
              text: "about 3.4 miles (5.5 km), about 8 minutes by car."
            }
          ]
        }
      },
      {
        paragraphs: [
          "The official site points to the city's visitor site for places to stay. Hotel names and rates: Not listed yet. The Detroit Grand Prix has no official accommodation list."
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    blocks: [
      { paragraphs: ["Where to sit and ticket prices are on the race page."] }
    ]
  },
  faq: [
    {
      question: "How far is the circuit from the airport?",
      answer: "About 23 miles (37.8 km), about 34 minutes by road."
    },
    {
      question: "Can I drive to the circuit?",
      answer:
        "You can, but parking is limited. Only the Franklin Garage is public inside the venue, and it needs an admission ticket. Most garages nearby are closed to the public. The People Mover and QLine are free during the event."
    },
    {
      question: "How long is the track?",
      answer: `${DETROIT_TRACK_LENGTH_TEXT}, with 9 turns.`
    },
    {
      question: "Is the circuit accessible?",
      answer:
        "Grandstands 1, 3A, 3B, 8 and 9 are wheelchair accessible, and there is a free accessible viewing platform between grandstands 3D and 4."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Detroit Grand Prix",
        text: [
          source("parking", PARKING),
          ", ",
          source("wayfinding", WAYFINDING),
          ", ",
          source("visitor information", VISITOR_INFORMATION),
          " and ",
          source("fast facts", FAST_FACTS)
        ]
      },
      {
        publisher: "Detroit Grand Prix",
        text: [source("2026 event guide (PDF)", EVENT_GUIDE_2026)]
      },
      {
        publisher: "Detroit People Mover",
        text: [
          source("schedule", PEOPLE_MOVER_SCHEDULE),
          " and ",
          source(
            "archived copy of the schedule page, May 27, 2026",
            PEOPLE_MOVER_SCHEDULE_ARCHIVE
          )
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("2027 Detroit event page", INDYCAR_EVENT_2027),
          " and ",
          source("2026 Detroit event page", INDYCAR_EVENT_2026)
        ]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

/** Grandstands 1 and 9 are free on Friday, so the lowest price is no ticket. */
const LOWEST_PRICE = 0

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: false,
    lowestPrice: { amount: LOWEST_PRICE, currency: "USD", blankReason: null }
  },
  heroDateText: factText(RACE_PAGE.atAGlance, "Race day"),
  placeText: factText(CIRCUIT_GUIDE.atAGlance, "Where"),
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "Race day")
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: factText(RACE_PAGE.atAGlance, "Race weekend"),
      meta: "IMSA's Chevrolet Sports Car Classic is on Saturday, June 5."
    },
    {
      icon: "flag",
      label: "Race start",
      value: "12:30 PM ET",
      meta: "Practice, qualifying and gate times are not yet published for 2027.",
      link: { text: "IndyCar's 2027 Detroit page", url: INDYCAR_EVENT_2027 }
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Street circuit, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`
    },
    {
      icon: "flag",
      label: "Laps and distance",
      value: null,
      meta: "In 2026: 100 laps, about 165 miles (265 km).",
      link: { text: "IndyCar's 2027 Detroit page", url: INDYCAR_EVENT_2027 }
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "Free on Friday",
      meta: "Grandstands 1 and 9, first come first served, no paddock access. Reserved grandstand seats start at US$45 on Friday."
    },
    {
      icon: "users",
      label: "Children",
      value: "Children under 2 are free on a lap",
      meta: "Older children need a ticket for reserved seats and rooftops."
    },
    {
      icon: "flag",
      label: "Also on track",
      value: factText(RACE_PAGE.atAGlance, "Also on track")
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Race start",
    "Distance",
    "Free on Friday",
    "Also on track"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "Reserved grandstand seat",
      covers: onDay("2027-06-04"),
      price: priceRange(factText(RACE_PAGE.atAGlance, "Tickets")).low,
      from: true,
      unit: "Friday",
      summary: "Friday US$45–65, Saturday US$60–130, Sunday US$70–140.",
      includes: [
        {
          included: true,
          text: "Paddock access is included with a grandstand ticket, and a grandstand ticket is valid for rooftop viewing."
        }
      ],
      foot: "From the 2027 price chart, valid to January 18, 2027.",
      footLink: { text: "Where to sit", sectionKey: "where-to-sit" },
      featured: true
    },
    {
      title: "Rooftop viewing",
      covers: onDay("2027-06-04"),
      price: priceRange(plainText(ROOFTOP_VIEWING.text)).low,
      from: true,
      unit: "Friday",
      summary: "Four rooftops.",
      includes: [
        {
          included: true,
          text: "The River East garage rooftop overlooks the two-sided pit lane, the finish line and the Turn 1 pit exit."
        },
        {
          included: true,
          text: "The Beaubien garage rooftop views Turns 8 and 9."
        }
      ],
      foot: "Friday US$30. Saturday US$70. Sunday US$80. Saturday and Sunday US$130. Three days US$155."
    },
    {
      title: "Franklin Garage",
      covers: onDay("2027-06-04"),
      price: priceRange(plainText(FRANKLIN_PARKING.text)).low,
      from: true,
      unit: "Friday",
      summary: "Advance only, needs an admission ticket.",
      includes: [],
      foot: "Saturday US$100. Sunday US$100. Saturday and Sunday US$200. Three days US$275."
    },
    {
      title: "Franklin tailgating",
      covers: onDay("2027-06-05"),
      price: tablePrice(
        RACE_PAGE.tickets,
        "Franklin tailgating (parking and four rooftop tickets)",
        2
      ),
      from: true,
      unit: "Saturday",
      summary: "Parking and four rooftop tickets.",
      includes: [],
      foot: "Sunday US$600."
    }
  ],
  sellerCta: "Buy from the Detroit Grand Prix",
  seating: {
    pick: "view",
    zones: [
      {
        id: "river-east-rooftop",
        label: "River East garage rooftop",
        note: "Overlooks the two-sided pit lane, the finish line and the Turn 1 pit exit."
      },
      {
        id: "beaubien-rooftop",
        label: "Beaubien garage rooftop",
        note: "Views Turns 8 and 9."
      },
      {
        id: "franklin-garage",
        label: "Franklin Garage tailgating, levels 2 to 6",
        note: "Views of Turn 9, the pit lane and the finish line."
      },
      {
        id: "east-jefferson",
        label: "Free viewing platforms",
        note: "Along East Jefferson all weekend, and wheelchair accessible."
      }
    ],
    stands: [],
    mapNote:
      "Highlights show what each rooftop and platform looks onto, not where any stand is."
  },
  mapKey: [],
  airports: [
    {
      code: "DTW",
      name: "Detroit Metropolitan Airport",
      distanceKm: 37.8,
      notes: ["About 34 minutes by road.", "The DAX bus runs from the airport."]
    }
  ],
  stayAreas: [
    {
      name: "Downtown Detroit",
      distanceKm: 1.5,
      note: "The circuit is here. About 1 minute by car, by the map figure."
    },
    {
      name: "Midtown and New Center",
      distanceKm: 5.5,
      note: "About 8 minutes by car."
    }
  ],
  travelModes: [
    {
      id: "people-mover-and-qline",
      icon: "train",
      title: "People Mover and QLine",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Detroit People Mover:",
        "QLine:"
      ])
    },
    {
      id: "parking",
      icon: "parking",
      title: "Parking",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, ["Parking:", "Parking app:"])
    },
    {
      id: "rideshare-and-buses",
      icon: "rideshare",
      title: "Rideshare and buses",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Drop-offs for rideshare and buses:"
      ])
    },
    {
      id: "crossing-the-track-and-bikes",
      icon: "bike",
      title: "Crossing the track and bikes",
      items: ledItems(CIRCUIT_GUIDE.gettingAround, [
        "Walk or ride free.",
        "Crossing the track.",
        "Bikes.",
        "People Mover hours in 2026:",
        "People Mover regular hours:",
        "Millender Center:",
        "Renaissance Center:",
        "People Mover hours and road closures for 2027:"
      ])
    },
    travelMode(CIRCUIT_GUIDE.gettingAround, "car", "Road closures in 2026")
  ],
  travelNotes: [...noteParagraphs(CIRCUIT_GUIDE.whereToStay)]
}

export const STREETS_OF_DETROIT: IndyCarVenue = {
  slug: "streets-of-detroit",
  name: "Streets of Detroit",
  status: "built",
  eventName: DETROIT_2027_DISPLAY_TITLE,
  weekend: { start: "2027-06-04", end: "2027-06-06" },
  raceDays: ["2027-06-06"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
