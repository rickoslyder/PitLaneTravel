import { onDay, unknownCoverage } from "@/lib/ticket-coverage"
import {
  factText,
  ledItems,
  noteParagraphs,
  priceRange,
  tableItems,
  tablePrice,
  travelMode
} from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTable,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Indianapolis Motor Speedway road course: the 2027 Indianapolis
 * road-course race page, then the road-course weekend's circuit guide. The
 * airports and the areas to stay are the speedway's, as its own guide gives
 * them. That guide's Indianapolis 500 shuttles and camping are not repeated
 * here. Prices are as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const ims = (path: string) => `https://www.indianapolismotorspeedway.com${path}`

const EVENT_HOME = ims("/events/grandprix")
const TICKET_PRICES = ims("/events/grandprix/buy-tickets/ticket-prices")
const RACE_DAY_TICKETS = ims("/events/grandprix/buy-tickets/tickets-race-day")
const FRIDAY_TICKETS = ims("/events/grandprix/buy-tickets/tickets-friday")
const TICKET_FAQS = ims("/events/grandprix/buy-tickets/faqs")
const BADGES = ims("/events/grandprix/buy-tickets/products-badges")
const GRID_WALK = ims("/events/grandprix/buy-tickets/products-grid-walk")
const ON_SALE_RELEASE = ims(
  "/news-multimedia/news/2026/10/28/10-28-2027imstix-onsale"
)
const FRIDAY_SCHEDULE = ims(
  "/events/grandprix/event-info/schedule/friday-may-14-grand-prix-2027"
)
const SATURDAY_SCHEDULE = ims(
  "/events/grandprix/event-info/schedule/saturday-may-15-grand-prix-2027"
)
const FUTURE_DATES = ims("/events/grandprix/event-info/future-schedule")
const GATE_REGULATIONS = ims("/events/grandprix/plan-ahead/gate-regulations")
const CONCESSIONS = ims("/events/grandprix/plan-ahead/concessions")
const ACCESSIBILITY = ims("/events/grandprix/plan-ahead/ada-accessibility")
const PARKING = ims("/events/grandprix/plan-ahead/parking")
const TRANSPORT = ims("/events/grandprix/plan-ahead/transportation-services")
const DIRECTIONS = ims("/events/grandprix/plan-ahead/directions")
const LODGING = ims("/events/grandprix/plan-ahead/lodging")
const CAMPING = ims("/events/grandprix/plan-ahead/camping")
const RACE_REPORT_2026 = ims(
  "/news-multimedia/news/2026/05/10/05-09-nics-sonsiogp-ims"
)
const QUALS_WASHOUT_2026 = ims(
  "/news-multimedia/news/2026/05/08/05-08-sonsiogp-quals-washout-ims"
)
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Indianapolis"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/Indianapolis"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const VISIT_INDY = "https://www.visitindy.com"

const REDDIT_TIPS_2025 =
  "https://www.reddit.com/r/INDYCAR/comments/1i0wlse/indy_grand_prix_tips/"
const REDDIT_TICKETS_2021 =
  "https://www.reddit.com/r/INDYCAR/comments/qrotco/indy_road_course_tickets/"
const REDDIT_MOUNDS_2021 =
  "https://www.reddit.com/r/INDYCAR/comments/p35tti/best_gamounds_for_indy_gp/"
const REDDIT_WHERE_TO_SIT_2024 =
  "https://www.reddit.com/r/INDYCAR/comments/196x3hd/where_to_sit_for_sonsio_grand_prix/"
const REDDIT_ADVICE_2025 =
  "https://www.reddit.com/r/INDYCAR/comments/1pi98n2/sonsio_grand_prix_advice/"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })
const reddit = (url: string) => link("r/INDYCAR", url)

/** Cells of one table row, as the copy writes it on one line. */
const cells = (row: string) => row.split(" | ")

/** The race title as the race page shows it. */
export const IMS_ROAD_COURSE_2027_DISPLAY_TITLE =
  "Indianapolis road course 2027"

/** The Indianapolis Motor Speedway circuit guide, for the facts it holds. */
export const IMS_CIRCUIT_GUIDE_PATH =
  "/circuits/indianapolis-motor-speedway#indycar"
/** Its fan reports on the road-course weekend. */
export const IMS_CIRCUIT_FAN_REPORTS_PATH =
  "/circuits/indianapolis-motor-speedway#indycar-fans-say"

/** Cooler size line, as the speedway's gate rules give it. */
export const IMS_ROAD_COURSE_COOLER_TEXT = "46 × 38 × 38 cm (18 × 15 × 15 in)"

const FRIDAY_PROGRAMME =
  "Practice and qualifying. A full-field autograph session is named on the Friday page. Time: Not listed yet."
const SATURDAY_PROGRAMME =
  "Race day. INDY NXT on track. Race. IndyCar's schedule lists the start at 2:00 PM ET. INDY NXT time: Not listed yet."
const START_TIME_ANSWER =
  "2:00 PM ET on Saturday, May 15, 2027, as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027. In 2026 the race started at 4:30 PM Eastern Time."

const RACE_PAGE: IndyCarRacePage = {
  title: IMS_ROAD_COURSE_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale since October 28, 2026. Race starts 2:00 PM ET on Saturday, May 15, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar's race on the Indianapolis Motor Speedway road course is on May 14–15, 2027, in Speedway, Indiana. Friday is practice and qualifying. Saturday is race day.",
          "It is on the same speedway as the Indianapolis 500, two weeks earlier. General admission on Friday starts at US$25.",
          "The race start is published; practice, qualifying and gate times are not yet published for 2027. The 2026 timetable is shown below, labelled 2026, so you can see the pattern."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      { label: "Race", text: "Indianapolis road-course race" },
      { label: "Official name", text: "Sonsio Grand Prix" },
      {
        label: "Circuit",
        text: "Indianapolis Motor Speedway road course, Speedway, Indiana",
        wide: true
      },
      {
        label: "Race weekend",
        text: "Friday, May 14 to Saturday, May 15, 2027",
        wide: true
      },
      { label: "Race day", text: "Saturday, May 15, 2027" },
      {
        label: "Race start",
        text: "2:00 PM ET",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not listed yet for 2027. In 2026: 85 laps, about 207 miles (333.6 km).",
        wide: true
      },
      {
        label: "Support series",
        text: "INDY NXT by Firestone on track on Saturday. Full line-up: Not listed yet.",
        wide: true
      },
      {
        label: "Cheapest entry",
        text: "Friday general admission, from US$25. Saturday general admission from US$35.",
        wide: true
      },
      { label: "Reserved seats", text: "From US$50 on race day" },
      {
        label: "Children",
        text: "15 and under free with a paying adult in general admission areas. A reserved seat needs a ticket at any age.",
        wide: true
      },
      {
        label: "Service fee",
        text: "US$5 per ticket for 2027 events at the speedway, waived on tickets bought before January 4, 2027. The road-course race isn't listed separately.",
        wide: true
      },
      { label: "Official seller", text: "Indianapolis Motor Speedway" }
    ],
    note: [
      link("Find tickets", TICKET_PRICES),
      " on the official speedway site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    blocks: [
      {
        paragraphs: [
          'The race start is published; practice, qualifying and gate times are "to be announced" on the official pages.'
        ]
      },
      {
        days: [
          {
            date: "2027-05-14",
            dateText: "Friday, May 14",
            items: [{ text: FRIDAY_PROGRAMME }]
          },
          {
            date: "2027-05-15",
            dateText: "Saturday, May 15",
            items: [{ time: "2:00 PM", text: SATURDAY_PROGRAMME }]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 timetable, for the pattern only.",
            text: "All times are Eastern Time, 2026. They are not the 2027 times."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "2026 programme"],
          rows: [
            cells(
              "Friday, May 8, 2026 | 8:00 AM INDY NXT practice. 9:00 AM IndyCar practice 1. 12:00 PM INDY NXT qualifying. 1:00 PM IndyCar practice 2. 4:06 PM INDY NXT race 1."
            ),
            cells(
              "Saturday, May 9, 2026 | IndyCar qualifying (moved to Saturday after rain; session at 10:45 AM). 2:36 PM INDY NXT race 2. 4:30 PM IndyCar race, 85 laps."
            )
          ]
        }
      },
      {
        paragraphs: [
          "In 2026, rain moved IndyCar qualifying from Friday to Saturday. Don't treat Saturday qualifying as the normal pattern."
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKET_PRICES,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, Indianapolis Motor Speedway, online or at the ticket office. Prices step up through four windows and are subject to change. All prices are US dollars for 2027."
        ]
      },
      {
        table: {
          columns: [
            "Ticket",
            "Oct 28, 2026 to Feb 28, 2027",
            "Mar 1–31",
            "Apr 1 to May 13",
            "May 14–15"
          ],
          rows: [
            cells("Reserved, top tier | US$95 | US$112 | US$129 | US$145"),
            cells("Reserved, middle tier | US$73 | US$78 | US$84 | US$90"),
            cells(
              "Reserved, South Vista (Sections 1–5) | US$62 | US$67 | US$70 | US$73"
            ),
            cells("Reserved, South Terrace | US$50 | US$56 | US$59 | US$62"),
            cells("Flex Admission | US$52 | US$55 | US$58 | US$60"),
            cells("Saturday general admission | US$35 | US$40 | US$45 | US$50"),
            cells("Friday general admission | US$25 | US$25 | US$25–30 | US$30")
          ]
        }
      },
      {
        list: {
          title: "What each ticket covers",
          items: [
            {
              lead: "Reserved, top tier:",
              text: "B Penthouse, E Penthouse, Northwest Vista Deck, Paddock Penthouse (Sections 10–20), South Vista Deck (Sections 1–4) and Southwest Vista Deck (Sections 7 and 20). Accessible seating is included in B Penthouse and Paddock Penthouse."
            },
            {
              lead: "Reserved, middle tier:",
              text: "E Stand (Sections 1–23), H Stand (Sections 13–24), J Stand, North Vista accessible seating (Sections 21–23) and Northwest Vista (Sections 1–10)."
            },
            {
              lead: "Reserved, South Terrace:",
              text: "South Terrace and accessible seating, and South Terrace East accessible seating."
            },
            {
              lead: "Flex Admission:",
              text: "general admission plus unreserved grandstand seating in North Vista accessible (26–30), Northwest Vista (11–20), Paddock (9–14), Southwest Vista (1–10) and Tower Terrace and accessible (37–47 and 75–79)."
            },
            {
              lead: "Saturday general admission:",
              text: "the infield viewing mounds and Pit Road Terrace."
            },
            {
              lead: "Friday general admission:",
              text: "the road-course viewing mounds, plus first-come access to select grandstands."
            }
          ]
        }
      },
      {
        paragraphs: [
          "In 2026, Friday tickets weren't valid on Saturday. For 2027: Not listed yet."
        ]
      },
      {
        list: {
          title: "Children",
          items: [
            "Children 15 and under are free in general admission areas with a paying adult who holds a general admission ticket. This covers all 2027 racing events at the speedway.",
            "Reserved seats need a ticket at any age."
          ]
        }
      },
      {
        list: {
          title: "Accessible seating",
          items: [
            "Accessible seating is in B Penthouse, Paddock Penthouse, North Vista, South Terrace and South Terrace East.",
            "Contact: ada@brickyard.com."
          ]
        }
      },
      {
        list: {
          title: "Badges and the grid walk",
          items: [
            {
              lead: "Bronze Badge, US$170:",
              text: "a pre-race grid walk on Saturday, May 15, through Gasoline Alley, the Pagoda or the North Pit Gate. It doesn't include race-day entry, parking or pit lane, so you also need a race-day ticket."
            },
            {
              lead: "Silver Badge, US$650:",
              text: "gate and garage access on May 14, May 18–24 and May 28–29, plus pit lane. You need race-day tickets for May 15 and May 30. Ages 18 and over."
            },
            {
              lead: "Pre-Race Pit (Cold) upgrade, from US$1,000 (current listing):",
              text: "for Silver Badge holders only. Valid for this race and the Indianapolis 500."
            },
            { lead: "Credential office:", text: "317-492-6500." }
          ]
        }
      },
      {
        list: {
          title: "Delivery and contact",
          items: [
            "Tickets are mailed from March.",
            "Speedway ticket office: 317-492-6700, Monday to Friday, 9:00 AM–5:00 PM Eastern Time. 4790 W 16th Street, Indianapolis, IN 46222."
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
        paragraphs: [
          "The speedway doesn't publish a turn-by-turn seating guide. What it does say:"
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Higher rows of the Penthouse and Box seats",
              text: "are covered and have seat backs."
            },
            {
              lead: "H Stand, J Stand and all the Vistas",
              text: "are uncovered and have no seat backs."
            },
            { lead: "Every stand", text: "is reached by stairs or ramps." },
            {
              lead: "Saturday general admission",
              text: "gives you the infield mounds and Pit Road Terrace."
            },
            {
              lead: "Flex Admission",
              text: "gives you unreserved grandstand seats, so you can move around."
            },
            {
              lead: "Friday general admission",
              text: "gives you the road-course mounds and first-come grandstand seats."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: the view from each stand, and an official capacity."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: GATE_REGULATIONS,
    blocks: [
      { paragraphs: ["The speedway's gate rules say:"] },
      {
        list: {
          items: [
            {
              lead: "Allowed:",
              text: `coolers up to ${IMS_ROAD_COURSE_COOLER_TEXT}, soft or hard. Food and non-glass drinks. Binoculars and scanners. Folding chairs. Strollers. Umbrellas that don't block anyone's view. Personal cameras. Flags that don't obstruct. Tripods (not in grandstands). Carts and wagons (these may be restricted).`
            },
            {
              lead: "Not allowed:",
              text: "glass. Aerosols (sunscreen is fine). Animals, except service animals. Bicycles inside the gates. Drones. Fireworks and flares. Flagpoles. Golf carts, scooters and skateboards. Lasers. Selfie sticks. Stickers. Scaffolding. Pools. Weapons. Oversize bags."
            },
            {
              lead: "Smoking and vaping:",
              text: "not in seating areas, and keep about 6 m away from them."
            },
            {
              lead: "Garage area:",
              text: "keep your credential visible. No alcohol or coolers."
            }
          ]
        }
      },
      { paragraphs: ["Concessions take cards, Apple Pay and Google Pay."] }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the speedway's own pages:"] },
      {
        list: {
          items: [
            {
              lead: "Start with Friday.",
              text: "General admission is the cheapest way in, and the full-field autograph session is named on the Friday page."
            },
            {
              lead: "Walk the grid.",
              text: "Bronze Badge holders can walk the grid before the race on Saturday."
            },
            {
              lead: "Save on parking.",
              text: "Lot 7 is free, through Gate 10 from 30th Street. This was the 2026 arrangement. 2027: Not listed yet."
            },
            {
              lead: "Use the rideshare spot.",
              text: "Drop-offs and pick-ups are at Lot 3P."
            },
            {
              lead: "No shuttle yet.",
              text: "The speedway hasn't published a road-course shuttle. The airport and downtown shuttles are for the Indianapolis 500 only."
            },
            {
              lead: "Check the date on the map.",
              text: [
                "The 2027 parking map isn't published yet; the ",
                link("speedway's parking page", PARKING),
                " shows the 2026 map in its place (checked December 13, 2026)."
              ]
            }
          ]
        }
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Indianapolis road course",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Fewer people than the 500",
        text: 'One fan wrote in 2025, "Crowd is FAR less than the 500." The same fan said they go to the turn 1–3 mounds on Friday, and "the 7-9 section for the race since 1-3 is a lot more crowded."',
        reports: [
          {
            label: "Fan report · January 2025",
            links: [reddit(`${REDDIT_TIPS_2025}m71flsc/`)]
          }
        ]
      },
      {
        title: "The mounds, and walking between them",
        text: 'Several fans prefer general admission on the infield mounds. One said in 2021, "I prefer the GA ticket. The infield mounds give you a ton of flexibility". Another said, "I personally like being on the mounds by turn 1 as it is a heavy braking area and usually there is good action there." A third said, "Turn 1 and Turn 7 are my favorite mounds and will walk between the two depending on the time and how the race is going". Another fan said, "Turn 1 always seems to fill up first so I sit in 7-10."',
        reports: [
          {
            label: "Fan report · November 2021",
            links: [reddit(`${REDDIT_TICKETS_2021}hk7w94g/`)]
          },
          {
            label: "Fan report · August 2021",
            links: [
              reddit(`${REDDIT_MOUNDS_2021}h8osp8h/`),
              reddit(`${REDDIT_MOUNDS_2021}h8ou2i0/`),
              reddit(`${REDDIT_MOUNDS_2021}h8pbrso/`)
            ]
          }
        ]
      },
      {
        title: "Flex tickets",
        text: 'Two fans had different views on moving around all day. One said in 2021, "The flex pass isn’t bad if you are going out for the whole day and want different views." The same fan added, "For just the race though, you’ll spend a lot of time walking around to the different sections and missing a lot of the action." A fan who tried it in 2023 wrote, "Last year we walked around to sit in every available section for the flex ticket. In hindsight it was probably too humid for that but it was funny."',
        reports: [
          {
            label: "Fan report · November 2021",
            links: [reddit(`${REDDIT_TICKETS_2021}hk88ypb/`)]
          },
          {
            label: "Fan report · January 2024",
            links: [reddit(`${REDDIT_WHERE_TO_SIT_2024}khyze33/`)]
          }
        ]
      },
      {
        title: "Shade and a covered seat",
        text: 'Two fans mentioned shade. One fan who sat in E Penthouse in 2025 said it "was a great view from what would be turn one for the oval but is the tail end of the road course." They added, "Elevator access up there made it super convenient. Seats in the shade by mid day." A fan who sits in the infield said, "There’s a tree in the infield (I think between GP turns 5-6) that is a great spot to bring a lawn chair and watch, plus you can get some shade if it’s hot."',
        reports: [
          {
            label: "Fan report · December 2025",
            links: [reddit(`${REDDIT_ADVICE_2025}nt4c3oe/`)]
          },
          {
            label: "Fan report · January 2025",
            links: [reddit(`${REDDIT_TIPS_2025}m71rkoq/`)]
          }
        ]
      },
      {
        title: "Get in early and see the garages",
        text: 'One fan\'s advice to a first-timer was to "get into the track several hours before the race to explore the garages, get a spot on the mounds before the start, and enjoy!" They said, "drivers will be walking all around the garage area the whole morning before the race starts."',
        reports: [
          {
            label: "Fan report · December 2025",
            links: [reddit(`${REDDIT_ADVICE_2025}nt4fbop/`)]
          }
        ]
      }
    ],
    footer: [
      "Based on reports from 10 fans on r/INDYCAR, August 2021 to December 2025. More fan reports on the road-course weekend are in the ",
      link("Indianapolis Motor Speedway guide", IMS_CIRCUIT_FAN_REPORTS_PATH),
      " on the Indianapolis 500 page. Last checked December 7, 2026."
    ]
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT_2026,
    blocks: [
      {
        paragraphs: [
          "The 2026 race was on Saturday, May 9, 2026, over 85 laps, about 207 miles (333.6 km)."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Christian Lundgaard (No. 7 Arrow McLaren Chevrolet), by 4.6713 seconds over David Malukas. It ended a 47-race run without a win."
            },
            {
              lead: "Podium and top five:",
              text: "Graham Rahal was third, Josef Newgarden fourth and Alex Palou fifth."
            },
            { lead: "Pole:", text: "Palou took the pole award." },
            {
              lead: "Laps led:",
              text: "Malukas led 27 laps and Lundgaard 23."
            },
            {
              lead: "Cautions:",
              text: "three full-course cautions, including a chain reaction at the start in Turns 1 and 2."
            },
            {
              lead: "Context:",
              text: "Palou had won the previous three races here."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the Indianapolis road-course race?",
      answer:
        "The weekend is May 14–15, 2027. Race day is Saturday, May 15, 2027."
    },
    {
      question: "What time does the race start?",
      answer: START_TIME_ANSWER
    },
    {
      question: "How much are tickets?",
      answer:
        "Friday general admission starts at US$25. Saturday general admission starts at US$35. Reserved seats start at US$50. Prices rise in four steps up to race weekend."
    },
    {
      question: "Are children free?",
      answer:
        "Children 15 and under are free in general admission areas with a paying adult who holds a general admission ticket. Reserved seats need a ticket at any age."
    },
    {
      question: "Can I bring a cooler?",
      answer: `Yes, up to ${IMS_ROAD_COURSE_COOLER_TEXT}. No glass.`
    },
    {
      question: "Is there a shuttle?",
      answer:
        "The speedway hasn't published one for this race. Rideshare drop-off and pick-up is at Lot 3P."
    },
    {
      question: "Can I camp?",
      answer: "Yes. See the circuit guide below."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("event home", EVENT_HOME),
          ", ",
          source("ticket prices", TICKET_PRICES),
          ", ",
          source("Race Day tickets", RACE_DAY_TICKETS),
          " and ",
          source("Friday tickets", FRIDAY_TICKETS)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("ticket FAQs", TICKET_FAQS),
          ", ",
          source("badges", BADGES),
          " and ",
          source("grid walk", GRID_WALK)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("2027 tickets on sale, October 28, 2026", ON_SALE_RELEASE)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          "schedule for ",
          source("Friday, May 14", FRIDAY_SCHEDULE),
          ", ",
          source("Saturday, May 15", SATURDAY_SCHEDULE),
          " and ",
          source("future dates", FUTURE_DATES)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("gate regulations", GATE_REGULATIONS),
          ", ",
          source("concessions", CONCESSIONS),
          " and ",
          source("accessibility", ACCESSIBILITY)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("parking", PARKING),
          " and ",
          source("transportation services", TRANSPORT)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("2026 race report", RACE_REPORT_2026),
          " and ",
          source("2026 qualifying moved by rain", QUALS_WASHOUT_2026)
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
          source("2027 Indianapolis event page", INDYCAR_EVENT_2027),
          " and ",
          source("2026 Indianapolis event page", INDYCAR_EVENT_2026)
        ]
      }
    ]
  }
}

/** The speedway's 2026 race-day parking, as its parking page still shows it. */
const RACE_DAY_PARKING_2026: IndyCarTable = {
  columns: ["Race day, 2026", "Price"],
  rows: [
    ["Lot 7 (North 40), enter Gate 10 from 30th Street", "Free"],
    ["Lot 1A, Lot 2 and Main Gate Lot", "US$20"],
    ["Gate 1 Lot", "US$50"],
    ["Infield Turn 3", "Pre-purchase only"],
    ["Motorcycles, South Carousel Lot via Gate 2", "Free"],
    ["Buses", "Lot 9A and Lot 3P"]
  ]
}

const FRIDAY_PARKING_2026: IndyCarTable = {
  columns: ["Friday, 2026", "Price"],
  rows: [
    ["Lot 7 and Infield Turn 3", "Free"],
    ["Lot 1A, Lot 2 and Main Gate Lot", "US$10"]
  ]
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Indianapolis Motor Speedway road course" },
      { label: "Address", text: "4790 W 16th Street, Indianapolis, IN 46222" },
      {
        label: "Race in 2027",
        text: "Indianapolis road-course race, May 14–15"
      },
      { label: "Length", text: "2.4 miles (3.925 km), 14 turns" },
      {
        label: "Race-day gates",
        text: "1, 2, 3, 4, 6, 7, 9, 10A, 11A and 12"
      },
      { label: "Friday gates", text: "1, 2, 4, 6, 7, 9 and 10A" },
      {
        label: "Airport, downtown and Speedway town distances",
        text: [
          "Indianapolis International Airport (IND): about 13 miles (21.6 km). Downtown Indianapolis: about 5 miles (8.6 km). Town of Speedway: about 1.5 miles (2.4 km). See the ",
          link("Indianapolis Motor Speedway guide", IMS_CIRCUIT_GUIDE_PATH)
        ],
        wide: true
      }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    blocks: [
      {
        list: {
          items: [
            { lead: "Length:", text: "2.4 miles (3.925 km), 14 turns." },
            {
              lead: "Layout:",
              text: "it uses part of the oval, Turns 1 and 2, and the front straight."
            },
            {
              lead: "Race distance:",
              text: "not listed yet for 2027. In 2026: 85 laps, about 207 miles (333.6 km)."
            },
            { lead: "Capacity:", text: "Not listed yet." },
            {
              lead: "Track map:",
              text: [
                link("IndyCar's event page", INDYCAR_EVENT_2027),
                " has the official map (opens in a new tab)."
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
        paragraphs: [
          [
            "This guide covers what is different on the road-course weekend. For the speedway itself (the oval, the museum and the Indianapolis 500 weekend), see the ",
            link("Indianapolis Motor Speedway guide", IMS_CIRCUIT_GUIDE_PATH),
            " on the Indianapolis 500 page."
          ]
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Gates:",
              text: "race-day gates 1, 2, 3, 4, 6, 7, 9, 10A, 11A and 12. Friday gates 1, 2, 4, 6, 7, 9 and 10A."
            },
            {
              lead: "Road closures:",
              text: "the speedway lists closures between 16th Street and Olin Avenue from about 3:00 PM, and no northbound Polco Street from 10th Street. The page still shows 2026 information."
            },
            {
              lead: "Rideshare and taxi:",
              text: "drop-off and pick-up at Lot 3P."
            },
            {
              lead: "Bikes:",
              text: "bike parking outside Gates 1, 6 and 9. Bicycles aren't allowed inside the gates."
            },
            { lead: "Shuttle:", text: "none published for this race." },
            { lead: "Parking:", text: "see Getting around." }
          ]
        }
      },
      {
        paragraphs: [
          "Distances below are by road, from a map, in free-flowing traffic. Race-day traffic is much slower."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Indianapolis International Airport (IND):",
              text: "about 13 miles (21.6 km), about 27 minutes by car. No official shuttle is published for the road-course race."
            },
            {
              lead: "Chicago O'Hare International Airport (ORD):",
              text: "about 200 miles (322.6 km), about 4 hours 20 minutes by car. A long-distance gateway only. Not for race morning."
            }
          ]
        }
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: PARKING,
    blocks: [
      {
        paragraphs: [
          [
            "The 2027 parking map isn't published yet; the ",
            link("speedway's parking page", PARKING),
            " shows the 2026 map in its place (checked December 13, 2026). These are the 2026 values. They show the pattern, and they aren't a promise for 2027."
          ]
        ]
      },
      {
        table: RACE_DAY_PARKING_2026
      },
      {
        table: FRIDAY_PARKING_2026
      },
      {
        paragraphs: [
          "One vehicle per pass. The vehicle must fit in a space 3 × 6 m. 2027 parking prices: Not listed yet."
        ]
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    sourceUrl: LODGING,
    blocks: [
      {
        paragraphs: [
          [
            "The speedway's lodging page doesn't list hotels. It points to Visit Indy (1-800-556-INDY, ",
            link("visitindy.com", VISIT_INDY),
            "). Distances are by road, from a map, in free-flowing traffic. For more on the speedway and the city, see the ",
            link("Indianapolis Motor Speedway guide", IMS_CIRCUIT_GUIDE_PATH),
            " on the Indianapolis 500 page."
          ]
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Town of Speedway:",
              text: "about 1.5 miles (2.4 km), about 5 minutes by car. Within walking distance."
            },
            {
              lead: "Downtown Indianapolis:",
              text: "about 5 miles (8.6 km), about 15 minutes by car."
            },
            {
              lead: "Near the airport:",
              text: "about 13 miles (21.6 km), about 27 minutes by car."
            }
          ]
        }
      },
      {
        list: {
          title: "Camping, 2027",
          items: [
            {
              lead: "RV and pull-behind:",
              text: "Lot 2, Lot 4 (30 and 50 amp electric available) and infield Turn 4 (50 amp, with 6 general admission wristbands per day)."
            },
            { lead: "Tents:", text: "Lots 2 and 4." },
            {
              lead: "Staging:",
              text: "Wednesday, May 12 from 3:00 PM in the Main Gate Lot, via Polco Street."
            },
            {
              lead: "Load-in:",
              text: "from 7:00 AM on Thursday, May 13 (three-day pass). Infield Turn 4 load-in is 7:00 AM–8:00 PM on Thursday and Friday, and 7:00 AM–4:00 PM on Saturday."
            },
            "Arrive at your site between 1:00 AM and gate opening.",
            "Leave by 12:00 PM on Sunday, May 16.",
            { lead: "Camping prices:", text: "Not listed yet." }
          ]
        }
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
      question: "Where is the circuit?",
      answer: "4790 W 16th Street, Indianapolis, IN 46222."
    },
    {
      question: "How long is the track?",
      answer: "2.4 miles (3.925 km), with 14 turns."
    },
    {
      question: "Is there a shuttle from the airport or downtown?",
      answer:
        "Not for this race. Those shuttles run for the Indianapolis 500 only."
    },
    {
      question: "Where do I park for free?",
      answer:
        "Lot 7 (North 40) was free in 2026, through Gate 10 from 30th Street. 2027: Not listed yet."
    },
    {
      question: "Can I camp?",
      answer: "Yes. See Where to stay above. Prices: Not listed yet."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("directions", DIRECTIONS),
          ", ",
          source("parking", PARKING),
          ", ",
          source("transportation services", TRANSPORT),
          ", ",
          source("lodging", LODGING),
          " and ",
          source("camping", CAMPING)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("future dates", FUTURE_DATES)]
      },
      {
        publisher: "IndyCar",
        text: [source("2027 Indianapolis event page", INDYCAR_EVENT_2027)]
      },
      { publisher: "Visit Indy", text: [source("visitindy.com", VISIT_INDY)] }
    ]
  }
}

/** Friday general admission, the cheapest entry, read from its row. */
const LOWEST_PRICE = priceRange(
  factText(RACE_PAGE.atAGlance, "Cheapest entry")
).low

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
  placeText: "Speedway, Indiana",
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "Race day"),
      meta: "INDY NXT on track, then the race at 2:00 PM ET."
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: factText(RACE_PAGE.atAGlance, "Race weekend"),
      meta: "Friday is practice and qualifying. Saturday is race day."
    },
    {
      icon: "flag",
      label: "Race start",
      value: "2:00 PM ET",
      meta: "Practice, qualifying and gate times are not yet published for 2027.",
      link: { text: "IndyCar's 2027 page", url: INDYCAR_EVENT_2027 }
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Road course, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`
    },
    {
      icon: "flag",
      label: "Laps and distance",
      value: null,
      meta: factText(RACE_PAGE.atAGlance, "Distance"),
      link: { text: "IndyCar's 2027 page", url: INDYCAR_EVENT_2027 }
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: `US$${LOWEST_PRICE}`,
      meta: "Friday general admission. Saturday general admission from US$35."
    },
    {
      icon: "users",
      label: "Children",
      value: "15 and under free",
      meta: "With a paying adult in general admission areas. A reserved seat needs a ticket at any age."
    },
    {
      icon: "flag",
      label: "Support series",
      value: "INDY NXT by Firestone",
      meta: "On track on Saturday. Full line-up: Not listed yet."
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Race start",
    "Distance",
    "Cheapest entry",
    "Children",
    "Support series"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "Friday general admission",
      covers: onDay("2027-05-14"),
      price: tablePrice(RACE_PAGE.tickets, "Friday general admission"),
      from: true,
      unit: "one day, Friday",
      summary:
        "The road-course viewing mounds, plus first-come access to select grandstands.",
      includes: [{ included: true, text: FRIDAY_PROGRAMME }],
      foot: "In 2026, Friday tickets weren't valid on Saturday. For 2027: Not listed yet."
    },
    {
      title: "Saturday general admission",
      covers: onDay("2027-05-15"),
      price: tablePrice(RACE_PAGE.tickets, "Saturday general admission"),
      from: true,
      unit: "race day",
      summary: "The infield viewing mounds and Pit Road Terrace.",
      includes: [
        {
          included: true,
          text: "15 and under free with a paying adult in general admission areas."
        },
        { included: true, text: SATURDAY_PROGRAMME }
      ],
      featured: true
    },
    {
      title: "Flex Admission",
      covers: unknownCoverage,
      price: tablePrice(RACE_PAGE.tickets, "Flex Admission"),
      from: true,
      summary:
        "General admission plus unreserved grandstand seating in North Vista accessible (26–30), Northwest Vista (11–20), Paddock (9–14), Southwest Vista (1–10) and Tower Terrace and accessible (37–47 and 75–79).",
      includes: []
    },
    {
      title: "Reserved seat",
      covers: onDay("2027-05-15"),
      price: tablePrice(RACE_PAGE.tickets, "Reserved, South Terrace"),
      from: true,
      summary:
        "Reserved seats start at US$50. Prices rise in four steps up to race weekend.",
      includes: [
        {
          included: true,
          text: "Higher rows of the Penthouse and Box seats are covered and have seat backs."
        },
        {
          included: false,
          text: "H Stand, J Stand and all the Vistas are uncovered and have no seat backs."
        }
      ],
      footLink: { text: "Where to sit", sectionKey: "where-to-sit" }
    }
  ],
  sellerCta: "Buy from the speedway",
  seating: null,
  mapKey: [],
  airports: [
    {
      code: "IND",
      name: "Indianapolis International Airport",
      distanceKm: 21.6,
      notes: [
        "About 27 minutes by car.",
        "No official shuttle is published for the road-course race."
      ]
    },
    {
      code: "ORD",
      name: "Chicago O'Hare International Airport",
      distanceKm: 322.6,
      notes: [
        "About 4 hours 20 minutes by car.",
        "A long-distance gateway only. Not for race morning."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Town of Speedway",
      distanceKm: 2.4,
      note: "About 5 minutes by car. Within walking distance."
    },
    {
      name: "Downtown Indianapolis",
      distanceKm: 8.6,
      note: "About 15 minutes by car."
    },
    {
      name: "Near the airport",
      distanceKm: 21.6,
      note: "About 27 minutes by car."
    }
  ],
  travelModes: [
    {
      id: "gates-and-roads",
      icon: "car",
      title: "Gates and road closures",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, ["Gates:", "Road closures:"])
    },
    {
      id: "parking-race-day",
      icon: "parking",
      title: "Parking on race day, 2026",
      items: tableItems(RACE_DAY_PARKING_2026, 1)
    },
    {
      id: "parking-friday",
      icon: "parking",
      title: "Parking on Friday, 2026",
      items: tableItems(FRIDAY_PARKING_2026, 1)
    },
    {
      id: "rideshare-bikes-shuttle",
      icon: "rideshare",
      title: "Rideshare, bikes and shuttle",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Rideshare and taxi:",
        "Bikes:",
        "Shuttle:"
      ])
    },
    travelMode(CIRCUIT_GUIDE.whereToStay, "camping", "Camping, 2027")
  ],
  travelNotes: [
    ...noteParagraphs(CIRCUIT_GUIDE.gettingAround),
    ...noteParagraphs(CIRCUIT_GUIDE.whereToStay)
  ]
}

export const INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE: IndyCarVenue = {
  slug: "indianapolis-motor-speedway-road-course",
  name: "Indianapolis Motor Speedway Road Course",
  status: "built",
  eventName: IMS_ROAD_COURSE_2027_DISPLAY_TITLE,
  weekend: { start: "2027-05-14", end: "2027-05-15" },
  raceDays: ["2027-05-15"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
