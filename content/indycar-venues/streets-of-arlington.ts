import { onDay, passFor } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, priceRange, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarFanBlock,
  IndyCarLink,
  IndyCarParagraph,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarStandRow,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Streets of Arlington: the 2027 IndyCar race page, then the circuit's
 * IndyCar guide. Prices and what is on sale are as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const gpa = (path: string) => `https://www.gparlington.com${path}`

const TICKET_PRICES = gpa("/buy-tickets/ticket-prices")
const PLAN_YOUR_VISIT = gpa("/plan-your-visit")
const PADDOCK_PASS = gpa("/paddock-pass")
const FRIDAY_TICKETS = gpa("/tickets-friday")
const SATURDAY_TICKETS = gpa("/tickets-saturday")
const SUNDAY_TICKETS = gpa("/tickets-sunday")
const MAPS = gpa("/maps")
const GATE_REGULATIONS = gpa("/gate-regulations")
const A_TO_Z_GUIDE = gpa("/atozguide")
const PARKING = gpa("/parking")
const PARKING_TICKETS = gpa("/tickets-parking")
const RV_PARKING = gpa("/tickets-rv")
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/Arlington"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_BROADCAST_TIMES =
  "https://www.indycar.com/news/2026/12/12-15-nics-broadcast-times"
const RACE_REPORT =
  "https://www.indycar.com/news/2026/03/03-15-nics-arlington-race"
const CVB_KNOW_BEFORE_YOU_GO_2026 =
  "https://www.arlington.org/plan/blog/post/grand-prix-of-arlington-know-before-you-go/"
const CVB_HOTELS = "https://www.arlington.org/hotels/"
const KNOW_BEFORE_YOU_GO_2026 =
  "https://www.gparlington.com/news-multimedia/news/2026/03/12/3-12-know-before"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** The race title as the race page shows it. */
export const ARLINGTON_2027_DISPLAY_TITLE = "IndyCar Arlington 2027"

const reddit = (thread: string, comment: string) =>
  `https://www.reddit.com/r/INDYCAR/comments/${thread}/comment/${comment}/`

/** The "What fans say" block of the Arlington race page. */
export const ARLINGTON_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "Where to sit",
      text: 'A comment in October 2026 said, "If I were buying a ticket for a stand seat I\'d get at the very top of the horseshoe stand, say GS4. That\'d let you see the horseshoe and directly behind you out of T9." A detailed comment that month said, "Sat in top row of Horseshoe GS5 (row 22). Top row allowed view of some of the track behind grandstand. Could see most of horseshoe but track between turn 5 and 6 was blocked due to viewing platforms on other side of track". It also said, "Top row of Horseshoe GS 3, 4, 5 and 6 provide view of both track in front and behind GS." And: "Would not sit in GS 7 or 8. They just see the braking zone heading into turn 10. There is no view of the cars after they make that turn." Another line was, "GS9 has view of high speed section as they slow for turn 10."',
      reports: [
        {
          label: "Fan report · October 2026",
          links: [
            link("r/INDYCAR", reddit("1wzv427", "pef8ub4")),
            link("r/INDYCAR", reddit("1wzv427", "pef3al5"))
          ]
        }
      ]
    },
    {
      title: "A reserved seat, or general admission",
      text: 'A comment in October 2026 was, "Spend the money on a seat. GA has some good viewing areas but, if you leave your spot, you aren’t getting it back and good luck finding another good spot." Another comment that month said, "GA sight lines were really good. Probably one of the better street races to attend as GA." A fan who used general admission wrote, "GA was packed last year. They had a good number of of viewing platforms. It looked 7-10 people deep which could cause some viewing issues if you are not near the front".',
      reports: [
        {
          label: "Fan report · October 2026",
          links: [
            link("r/INDYCAR", reddit("1wzv427", "pef4oo4")),
            link("r/INDYCAR", reddit("1wzv427", "pef8ub4")),
            link("r/INDYCAR", reddit("1wzv427", "pef3al5"))
          ]
        }
      ]
    },
    {
      title: "Getting around, and the noise",
      text: 'A visitor in March 2026 said, "The staff was soOooOooOo friendly." They also wrote, "We had tickets at grandstand 7 we went all 3 days but took my 5 year old on Saturday only. Getting to the horseshoe was a hike (we did take her over there though)." And: "The crossover from the paddock back over towards our grandstands had a huge line on Saturday." Another March 2026 comment was, "Audio reverb in the horseshoe - as an audio engineer and Indycar fan that was also sitting in the horseshoe; that problem is basically unfixable unfortunately. Kind of is what it is with the way that space is." And: "I put my earplugs in before cars were even on track lol." A first-timer that month wrote, "It was my first time going to a race and didn’t know what to expect, but I enjoyed it. The bleachers were packed, and it was loud, but the barbecue was decent, and I got a cute hat."',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [
            link("r/INDYCAR", reddit("1ruvfhq", "oaoenby")),
            link("r/INDYCAR", reddit("1ruvfhq", "oaob4s5")),
            link("r/INDYCAR", reddit("1ruvfhq", "oaoxec9"))
          ]
        }
      ]
    },
    {
      title: "Getting there",
      text: 'A comment in March 2026 said, "Official parking may be $125 but there will be lots of independent cheaper parking. One option is to park at Six Flags over Texas." And: "But don’t assume any parking is free. Businesses nearby will tow". Another was, "There is also the Arlington Trolley."',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [
            link("r/INDYCAR", reddit("1ri8hn5", "o84ppyu")),
            link("r/INDYCAR", reddit("1ri8hn5", "o853l52"))
          ]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 8 fans on r/INDYCAR, March 2026 to October 2026. Last checked December 7, 2026."
}

const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
) => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

const CVB_LABEL = "Arlington visitor guide, 2026 edition"
const GATES_LABEL = "Grand Prix of Arlington gate regulations"

/** "Around AT&T Stadium and Globe Life Field, Arlington, Texas, USA". */
const WHERE = "Around AT&T Stadium and Globe Life Field, Arlington, Texas, USA"

const RACE_PAGE: IndyCarRacePage = {
  title: ARLINGTON_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale. Race starts 11:30 AM at the track (12:30 PM ET) on Sunday, March 21, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar returns to the streets of Arlington, Texas, on March 19–21, 2027, for the second year of the race. The temporary circuit runs around AT&T Stadium and Globe Life Field, in the city's sports and entertainment district. It is round 3 of the 18-race season.",
          "Kyle Kirkwood won the first race in 2026, finishing under caution in front of a capacity crowd. The race starts at 11:30 AM at the track (12:30 PM ET); practice, qualifying and gate times, and the 2027 support races, are not published yet."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar race at Arlington. Round 3 of 18. The second running.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Official name",
        text: "Java House Grand Prix of Arlington",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Circuit",
        text: "Streets of Arlington, around AT&T Stadium and Globe Life Field, Arlington, Texas",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race weekend",
        text: "Friday, March 19 to Sunday, March 21, 2027",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race day",
        text: "Sunday, March 21, 2027",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race start",
        text: "11:30 AM at the track (12:30 PM ET)",
        sourceUrl: INDYCAR_BROADCAST_TIMES
      },
      {
        label: "TV",
        text: "FOX in the US. Coverage begins at 12:30 PM ET with a 30-minute prerace show.",
        wide: true,
        sourceUrl: INDYCAR_BROADCAST_TIMES
      },
      {
        label: "Distance",
        text: "Not announced yet. The 2026 race was 70 laps.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Track",
        text: "2.7 miles (4.4 km), 14 turns",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race-day general admission",
        text: "From US$100 for Sunday",
        wide: true,
        sourceUrl: SUNDAY_TICKETS
      },
      {
        label: "Race-day reserved seat",
        text: "From US$135 for Sunday",
        wide: true,
        sourceUrl: SUNDAY_TICKETS
      },
      {
        label: "Children",
        text: "12 and under free in general admission with a paying adult. A reserved seat needs a ticket.",
        wide: true,
        sourceUrl: TICKET_PRICES
      },
      {
        label: "Official seller",
        text: "The organiser, through its official site",
        wide: true,
        sourceUrl: TICKET_PRICES
      }
    ],
    note: [
      'Prices are shown as "starting at" and are before fees. ',
      link("Find tickets", TICKET_PRICES),
      " on the official Grand Prix of Arlington site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not yet published for 2027. Fox's coverage begins with a 30-minute prerace show at 12:30 PM ET, so the race follows it. The organiser's ticket pages give the shape of the weekend."
        ]
      },
      {
        days: [
          {
            date: "2027-03-19",
            dateText: "Friday, March 19",
            items: [
              {
                text: "The first IndyCar practice of the weekend. Times: Not listed yet."
              }
            ]
          },
          {
            date: "2027-03-20",
            dateText: "Saturday, March 20",
            items: [{ text: "IndyCar qualifying. Times: Not listed yet." }]
          },
          {
            date: "2027-03-21",
            dateText: "Sunday, March 21",
            items: [
              {
                time: "11:30 AM",
                text: "Race. IndyCar's schedule lists the start at 12:30 PM ET, which is 11:30 AM at the track; Fox's coverage begins then with a 30-minute prerace show, so the race follows it."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          "Support races for 2027: Not listed yet. In 2026 the Toyota GR Cup and INDY NXT by Firestone ran at the event."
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
          'Buy from the organiser through the official site. Prices are "starting at" prices, before fees.'
        ]
      },
      {
        table: {
          columns: ["Ticket", "Day", "Price"],
          rows: [
            ["General admission", "Friday", "US$20"],
            ["General admission", "Saturday", "US$55"],
            ["General admission", "Sunday", "US$100"],
            ["General admission", "Three-day weekend", "US$150"],
            ["Reserved seats", "Friday", "US$25"],
            ["Reserved seats", "Saturday", "US$60"],
            ["Reserved seats", "Sunday", "US$135"],
            ["Reserved seats", "Three-day weekend", "US$190"],
            ["Paddock Pass add-on", "Friday", "US$60"],
            ["Paddock Pass add-on", "Saturday", "US$60"],
            ["Paddock Pass add-on", "Sunday", "US$100"],
            ["Paddock Pass add-on", "Weekend", "US$155"]
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Children:",
            text: "children 12 and under are free in general admission with a paying adult, all weekend. A reserved seat needs a ticket."
          },
          {
            lead: "Discounts:",
            text: "GOVX savings are listed for military and first responders."
          },
          { lead: "Parking and RVs:", text: "see Getting there below." }
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: MAPS,
    blocks: [
      {
        paragraphs: [
          "The organiser names these grandstands. The ticket pages give one price for the reserved tier, not a price for each grandstand."
        ]
      },
      {
        list: {
          items: [
            { lead: "Pit Lane:", text: "Grandstands 1 and 2." },
            { lead: "Horseshoe:", text: "Grandstands 3, 4A, 4B, 5 and 6." },
            { lead: "Speed Trap:", text: "Grandstands 7, 8 and 9." },
            {
              lead: "General admission viewing areas",
              text: "are shown on the organiser's official map."
            }
          ]
        }
      },
      {
        paragraphs: ["Not listed yet: the view and price for each grandstand."]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: GATE_REGULATIONS,
    blocks: [
      {
        paragraphs: [
          "From the organiser's gate rules. There is a clear bag policy."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Bags:",
              text: "a clear tote up to 30 × 15 × 30 cm (12 × 6 × 12 inches), a one-gallon (3.8 litre) clear resealable bag, or a small clutch up to 11 × 17 cm (4.5 × 6.5 inches)."
            },
            {
              lead: "Drinks:",
              text: "an empty non-metal cup up to 32 oz (0.95 litres)."
            },
            {
              lead: "Flags:",
              text: "flags without poles, up to about 0.9 × 1.5 m."
            },
            {
              lead: "Not allowed:",
              text: "outside food and drink, coolers and chairs."
            },
            {
              lead: "Also not allowed:",
              text: "cameras with a lens over 25 cm (10 inches), tripods, monopods, selfie sticks and drones."
            },
            {
              lead: "Cashless:",
              text: "the event takes cards and phone payments only. Re-entry is with a wristband."
            },
            {
              lead: "Alcohol:",
              text: "guests must be 21 or over. None is served before 10:00 AM on Sunday."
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
      {
        paragraphs: [
          "From the city of Arlington's visitor guide, the 2026 edition, and the organiser's pages:"
        ]
      },
      {
        tips: [
          tip(
            "Buy parking early.",
            "Lots are tied to grandstands, and there is no in-and-out.",
            "Grand Prix of Arlington parking",
            PARKING
          ),
          tip(
            "Use the rideshare lots.",
            "See Getting there below.",
            CVB_LABEL,
            CVB_KNOW_BEFORE_YOU_GO_2026
          ),
          tip("Go cashless.", "", GATES_LABEL, GATE_REGULATIONS),
          tip("Pack for the sun.", "", CVB_LABEL, CVB_KNOW_BEFORE_YOU_GO_2026),
          tip(
            "Use the trolley.",
            "The city's guide recommends it.",
            CVB_LABEL,
            CVB_KNOW_BEFORE_YOU_GO_2026
          ),
          tip(
            "Keep your wristband.",
            "It is your re-entry.",
            GATES_LABEL,
            GATE_REGULATIONS
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar Arlington",
    ...ARLINGTON_FAN_BLOCK_TEXT
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT,
    blocks: [
      {
        paragraphs: [
          "The first Grand Prix of Arlington was on Sunday, March 15, 2026. It was 70 laps."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Kyle Kirkwood (Andretti). He started seventh."
            },
            {
              lead: "Next:",
              text: "Alex Palou was second and Will Power third. Marcus Ericsson was fourth, from his first career pole. Pato O'Ward was fifth."
            },
            {
              lead: "How it ended:",
              text: "the race finished under caution, in front of a capacity crowd."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race in Arlington?",
      answer:
        "The weekend is March 19–21, 2027. The race is on Sunday, March 21, 2027."
    },
    {
      question: "What time does the race start?",
      answer:
        "11:30 AM at the track on Sunday, March 21, 2027 (12:30 PM ET), as IndyCar's schedule lists it. That is when Fox's coverage begins, with a 30-minute prerace show before the race. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        'Sunday general admission starts at US$100 and a Sunday reserved seat at US$135. A three-day weekend starts at US$150 for general admission and US$190 for a reserved seat. These are "starting at" prices, before fees.'
    },
    {
      question: "Can children get in free?",
      answer:
        "Children 12 and under are free in general admission with a paying adult, all weekend. A reserved seat needs a ticket."
    },
    {
      question: "Can I bring a bag?",
      answer:
        "Yes, if it is clear and within the size limits. See What to bring above."
    },
    {
      question: "Can I bring food or a cooler?",
      answer: "No. Outside food and drink, coolers and chairs are not allowed."
    },
    { question: "Is the event cashless?", answer: "Yes." },
    {
      question: "Where do I park?",
      answer:
        "Parking is tied to grandstands and has no in-and-out. You can buy a digital pass. See Getting there below."
    },
    {
      question: "Which grandstand is best?",
      answer:
        "Not listed yet. The organiser gives one price for the reserved tier and no view notes."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Grand Prix of Arlington",
        text: [
          source("ticket prices", TICKET_PRICES),
          ", ",
          source("plan your visit", PLAN_YOUR_VISIT),
          ", ",
          source("Paddock Pass", PADDOCK_PASS),
          ", ",
          source("Friday", FRIDAY_TICKETS),
          ", ",
          source("Saturday", SATURDAY_TICKETS),
          " and ",
          source("Sunday", SUNDAY_TICKETS),
          " ticket pages, ",
          source("maps", MAPS),
          ", ",
          source("gate regulations", GATE_REGULATIONS),
          " and ",
          source("A–Z guide", A_TO_Z_GUIDE)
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
          source("Arlington 2027 event page", INDYCAR_EVENT),
          " and ",
          source("2026 race report", RACE_REPORT)
        ]
      },
      {
        publisher: "Arlington Convention and Visitors Bureau",
        text: [
          source(
            "Grand Prix of Arlington, know before you go (2026 edition)",
            CVB_KNOW_BEFORE_YOU_GO_2026
          )
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Streets of Arlington" },
      { label: "Where", text: WHERE, wide: true, sourceUrl: INDYCAR_EVENT },
      {
        label: "Type",
        text: "Temporary street circuit through the sports and entertainment district",
        wide: true
      },
      {
        label: "Length",
        text: "2.7 miles (4.4 km)",
        sourceUrl: INDYCAR_EVENT
      },
      { label: "Turns", text: "14", sourceUrl: INDYCAR_EVENT },
      { label: "First race", text: "March 15, 2026", sourceUrl: RACE_REPORT },
      {
        label: "Race in 2027",
        text: "IndyCar race at Arlington, March 19–21",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Parking",
        text: "Digital pass, tied to grandstands, no in-and-out",
        wide: true,
        sourceUrl: PARKING_TICKETS
      },
      {
        label: "Nearest airports",
        text: "Dallas Fort Worth International Airport (DFW), about 13 miles (20.9 km), and Dallas Love Field (DAL), about 22 miles (34.7 km).",
        wide: true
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
              text: "2.7 miles (4.4 km), as published by IndyCar."
            },
            { lead: "Turns:", text: "14." },
            {
              lead: "Layout:",
              text: "a split pit lane, and a technical horseshoe section beside AT&T Stadium."
            },
            {
              lead: "Setting:",
              text: "a temporary street circuit through the city's sports and entertainment district."
            },
            {
              lead: "Race distance:",
              text: "not announced for 2027. The 2026 race was 70 laps."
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
    sourceUrl: PARKING,
    blocks: [
      {
        list: {
          title: "Parking",
          items: [
            "Parking is a digital pass in the ticketing app. Lots are tied to grandstands, and there is no in-and-out.",
            "Prices: Friday US$40 and Saturday US$45. Sunday and weekend parking: Not listed yet.",
            {
              lead: "Closest lots by grandstand (2026):",
              text: "Pit Lane Grandstand 1, lots M, N and F. Grandstand 2, lots Q and R. Horseshoe Grandstands 3–6, lots 11, M and N. Speed Trap Grandstands 7 and 8, lots M, N, D and L. The event app shows routes and road closures."
            },
            {
              lead: "RV parking at AT&T Stadium:",
              text: "US$300 for the weekend. Check-in is Friday at 8:00 AM and you leave by 5:00 PM on Monday, March 22. There are no hookups. There is a dump station. Spaces are about 6 × 12 m."
            }
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Rideshare",
            text: "From the city's 2026 guide, so check it again for 2027:"
          }
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Lot 15",
              text: "at AT&T Stadium, from I-30 exit 27B (Center Street)."
            },
            { lead: "Lot D,", text: "Globe Life Field Car Park D." }
          ]
        }
      },
      {
        list: {
          title: "Airports",
          items: [
            {
              lead: "Dallas Fort Worth International Airport (DFW):",
              text: "hire a car, or take a taxi or rideshare."
            },
            {
              lead: "Dallas Love Field (DAL):",
              text: "hire a car, or take a taxi or rideshare."
            }
          ]
        }
      },
      {
        paragraphs: [{ lead: "Train and bus:", text: "Not listed yet." }]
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
              lead: "Arlington Trolley:",
              text: "the city runs a trolley in the entertainment district. Its hotel programme gives hotel guests free trolley access."
            },
            { lead: "Rideshare lots:", text: "see above." },
            {
              lead: "Gate times and 2027 parking maps:",
              text: "Not listed yet."
            }
          ]
        }
      }
    ]
  },
  whereToStay: {
    key: "where-to-stay",
    title: "Where to stay",
    sourceUrl: CVB_HOTELS,
    blocks: [
      {
        paragraphs: [
          "The organiser's site points fans to the Arlington Convention and Visitors Bureau's hotel listings."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Entertainment District:",
              text: "near the circuit. The Arlington Trolley hotel programme gives hotel guests free trolley access."
            },
            {
              lead: "Elsewhere in the region:",
              text: "drive times: Not listed yet."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Hotel names, rates and availability: not listed in this guide."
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
          "Grandstands and viewing areas are on the race page above."
        ]
      }
    ]
  },
  faq: [
    {
      question: "Where is the circuit?",
      answer: "Around AT&T Stadium and Globe Life Field in Arlington, Texas."
    },
    {
      question: "How far are the airports from the circuit?",
      answer:
        "Dallas Fort Worth (DFW) is about 13 miles (20.9 km) away, about 23 minutes by road. Dallas Love Field (DAL) is about 22 miles (34.7 km) away, about 33 minutes by road."
    },
    {
      question: "How long is the track?",
      answer: "2.7 miles (4.4 km), with 14 turns."
    },
    {
      question: "Where do rideshares drop off?",
      answer:
        "In 2026 the drop-off points were Lot 15 at AT&T Stadium and Lot D at Globe Life Field."
    },
    {
      question: "Can I bring a bag?",
      answer:
        "Yes, if it is clear and within the size limits. See the race page."
    },
    {
      question: "Can I camp or stay in an RV?",
      answer:
        "RV parking is at AT&T Stadium, US$300 for the weekend, with no hookups."
    },
    {
      question: "Is there a lap record?",
      answer: "Not listed yet. The first race was in 2026."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Grand Prix of Arlington",
        text: [
          source("parking", PARKING),
          ", ",
          source("parking tickets", PARKING_TICKETS),
          ", ",
          source("RV parking", RV_PARKING),
          ", ",
          source("maps", MAPS),
          " and ",
          source("know before you go (2026 edition)", KNOW_BEFORE_YOU_GO_2026)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("Arlington 2027 event page", INDYCAR_EVENT),
          ", the source for the track length, turns and layout"
        ]
      },
      {
        publisher: "Arlington Convention and Visitors Bureau",
        text: [
          source("hotels", CVB_HOTELS),
          " and ",
          source(
            "Grand Prix of Arlington, know before you go (2026 edition)",
            CVB_KNOW_BEFORE_YOU_GO_2026
          )
        ]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const RACE_START = `Race start: ${factText(RACE_PAGE.atAGlance, "Race start")}`

/** The three grandstand groups the organiser names, and their stands. */
const STAND_ZONE: Record<string, string> = {
  "Grandstand 1": "pit-lane",
  "Grandstand 2": "pit-lane",
  "Grandstand 3": "horseshoe",
  "Grandstand 4A": "horseshoe",
  "Grandstand 4B": "horseshoe",
  "Grandstand 5": "horseshoe",
  "Grandstand 6": "horseshoe",
  "Grandstand 7": "speed-trap",
  "Grandstand 8": "speed-trap",
  "Grandstand 9": "speed-trap"
}

/** One price for the reserved tier, so every named stand shows it. */
const RESERVED_WEEKEND_PRICE = {
  label: "Three-day weekend",
  text: "US$190",
  ...priceRange("US$190")
}

const STANDS: IndyCarStandRow[] = Object.keys(STAND_ZONE).map(name => ({
  name,
  zoneId: STAND_ZONE[name],
  positionConfidence: "official",
  status: "on_sale",
  prices: [RESERVED_WEEKEND_PRICE],
  cover: null
}))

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

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: true,
    lowestPrice: { amount: 20, currency: "USD", blankReason: null }
  },
  heroDateText: "March 19–21, 2027",
  placeText: "Arlington, Texas, USA",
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
      value: "March 19–21, 2027",
      meta: "Friday to Sunday"
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Temporary street circuit, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`,
      meta: "14 turns"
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
      value: "Dallas Fort Worth International Airport (DFW)",
      meta: "Dallas Love Field (DAL) is another option."
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "US$20 general admission",
      meta: 'Friday. Prices are "starting at" prices, before fees.'
    },
    {
      icon: "users",
      label: "Children",
      value: "12 and under free",
      meta: factText(RACE_PAGE.atAGlance, "Children")
    },
    {
      icon: "flag",
      label: "TV",
      value: "FOX in the US",
      meta: "Coverage from 12:30 PM ET, with a 30-minute prerace show."
    }
  ],
  tileRowLabels: [
    "Race weekend",
    "Race day",
    "Race start",
    "Distance",
    "Track",
    "Children",
    "TV"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "General admission, three-day weekend",
      covers: passFor("2027-03-19", "2027-03-21"),
      price: 150,
      from: true,
      unit: "three days",
      includes: [
        {
          included: true,
          text: "Children 12 and under are free in general admission with a paying adult, all weekend."
        }
      ],
      foot: 'Prices are "starting at" prices, before fees.'
    },
    {
      title: "General admission, Sunday",
      covers: onDay("2027-03-21"),
      price: 100,
      from: true,
      unit: "Sunday",
      includes: [],
      foot: "Friday US$20. Saturday US$55.",
      mentions: [
        { price: "US$20", reason: "not_race_day" },
        { price: "US$55", reason: "not_race_day" }
      ]
    },
    {
      title: "Reserved seat, three-day weekend",
      covers: passFor("2027-03-19", "2027-03-21"),
      price: 190,
      from: true,
      unit: "three days",
      includes: [],
      footLink: { text: "Compare the grandstands", sectionKey: "where-to-sit" },
      featured: true
    },
    {
      title: "Reserved seat, Sunday",
      covers: onDay("2027-03-21"),
      price: 135,
      from: true,
      unit: "Sunday",
      includes: [],
      foot: "Friday US$25. Saturday US$60.",
      mentions: [
        { price: "US$25", reason: "not_race_day" },
        { price: "US$60", reason: "not_race_day" }
      ]
    }
  ],
  sellerCta: "Buy from the organiser",
  seating: {
    pick: "zone",
    zones: [
      { id: "pit-lane", label: "Pit Lane" },
      { id: "horseshoe", label: "Horseshoe" },
      { id: "speed-trap", label: "Speed Trap" }
    ],
    stands: STANDS,
    mapNote:
      "The organiser names these grandstands. The ticket pages give one price for the reserved tier, not a price for each grandstand.",
    tableTitle: "Reserved seats"
  },
  mapKey: [],
  airports: [
    {
      code: "DFW",
      name: "Dallas Fort Worth International Airport",
      distanceKm: 20.9,
      notes: [
        "About 23 minutes by road.",
        "Hire a car, or take a taxi or rideshare."
      ]
    },
    {
      code: "DAL",
      name: "Dallas Love Field",
      distanceKm: 34.7,
      notes: [
        "About 33 minutes by road.",
        "Hire a car, or take a taxi or rideshare."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Entertainment District",
      distanceKm: null,
      note: "Near the circuit. The Arlington Trolley hotel programme gives hotel guests free trolley access."
    },
    {
      name: "Elsewhere in the region",
      distanceKm: null,
      note: "Drive times: Not listed yet."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "parking", "Parking"),
    {
      id: "rideshare",
      icon: "rideshare",
      title: "Rideshare",
      intro: ledText(paragraphsOf(CIRCUIT_GUIDE.gettingThere)[0]),
      items: CIRCUIT_GUIDE.gettingThere.blocks.flatMap(block =>
        "list" in block && block.list.title !== "Airports"
          ? block.list.items
          : []
      ),
      sourceUrl: CIRCUIT_GUIDE.gettingThere.sourceUrl
    },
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
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay)
  ]
}

export const STREETS_OF_ARLINGTON: IndyCarVenue = {
  slug: "streets-of-arlington",
  name: "Streets of Arlington",
  status: "built",
  eventName: ARLINGTON_2027_DISPLAY_TITLE,
  weekend: { start: "2027-03-19", end: "2027-03-21" },
  raceDays: ["2027-03-21"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
