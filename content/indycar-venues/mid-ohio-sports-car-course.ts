import { onDay, passFor, unknownCoverage } from "@/lib/ticket-coverage"
import {
  factText,
  ledItems,
  noteParagraphs,
  tablePrice,
  travelMode
} from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Mid-Ohio Sports Car Course: the 2027 IndyCar race page, then the
 * circuit's IndyCar guide. Prices are as of December 7, 2026, and the
 * practice and qualifying times for 2027 are not published yet.
 */

const CHECKED_ON = "2026-12-07"

const EVENT_PAGE =
  "https://www.midohio.com/events/the-honda-indy-200-at-mid-ohio"
const SCHEDULE =
  "https://www.midohio.com/the-honda-indy-200-at-mid-ohio-indycar-schedule"
const TICKETS =
  "https://www.midohio.com/the-honda-indy-200-at-mid-ohio-indycar-tickets"
const A_TO_Z = "https://www.midohio.com/azinfoguide"
const FAN_GUIDE = "https://www.midohio.com/fanguide"
const CAMPING = "https://www.midohio.com/camping"
const FACILITY_MAP = "https://www.midohio.com/facilitymap"
const PREFERRED_HOTEL = "https://www.midohio.com/info-m"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Mid-Ohio"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/Mid-Ohio"
const RACE_REPORT_2026 = "https://www.indycar.com/news/2026/07/07-05-mo-race"
const TICKETS_ON_SALE =
  "https://www.indycar.com/news/2026/12/12-1-barca-mo-tickets"

const TRACKFORUM_FIRST_TIMER_2024 =
  "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/7208843-mid-ohio-first-timer-guide"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** Cells of one table row, as the copy writes it on one line. */
const cells = (row: string) => row.split(" | ")

/** The race title as the race page shows it. */
export const MID_OHIO_2027_DISPLAY_TITLE = "Mid-Ohio 2027"

const START_TIME_ANSWER =
  "1:00 PM ET on Sunday, July 4, 2027, as IndyCar's schedule lists it. Practice and qualifying times are not yet published for 2027. In 2026 the race started at 12:30 PM Eastern Time."

const RACE_PAGE: IndyCarRacePage = {
  title: MID_OHIO_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale. Advance pricing ends March 31, 2027. Race starts 1:00 PM ET on Sunday, July 4, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar's race at Mid-Ohio is on Sunday, July 4, 2027, at the Mid-Ohio Sports Car Course in Lexington, Ohio. IndyCar lists the race weekend as July 2–4. The organiser's fan activities run from Thursday, July 1 to Sunday, July 4, with fireworks.",
          "Mid-Ohio is a natural-terrain road course with mounds where you can bring your own chair. The support races are USF Pro 2000, USF2000 and USF Juniors, with more to be announced.",
          'The race starts at 1:00 PM ET. The organiser\'s timetable, with practice and qualifying times, will be published "closer to the event date".'
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      { label: "Race", text: "IndyCar race at Mid-Ohio" },
      { label: "Official name", text: "The Honda Indy 200 at Mid-Ohio" },
      { label: "Circuit", text: "Mid-Ohio Sports Car Course, Lexington, Ohio" },
      {
        label: "Race weekend",
        text: "Friday, July 2 to Sunday, July 4, 2027 (IndyCar). Fan activities from Thursday, July 1.",
        wide: true
      },
      { label: "Race day", text: "Sunday, July 4, 2027" },
      {
        label: "Race start",
        text: "1:00 PM ET",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not listed yet for 2027. In 2026: 90 laps, about 203 miles (327 km).",
        wide: true
      },
      {
        label: "Support series",
        text: "USF Pro 2000, USF2000 and USF Juniors. More to be announced.",
        wide: true
      },
      {
        label: "Tickets",
        text: "General admission from US$55 (Friday or Saturday). Weekend grandstand US$100 in advance.",
        wide: true
      },
      { label: "Children", text: "12 and under free with a ticketed adult" },
      { label: "Gates", text: "Gate 1 opens at 7:00 AM" },
      { label: "Official seller", text: "Mid-Ohio Sports Car Course" }
    ],
    note: [
      link("Find tickets", TICKETS),
      " on the official Mid-Ohio site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: SCHEDULE,
    blocks: [
      {
        paragraphs: [
          'The race start is published; practice and qualifying times aren\'t yet published for 2027. The official page says its timetable will be "available closer to the event date".'
        ]
      },
      {
        days: [
          {
            date: "2027-07-01",
            dateText: "Thursday, July 1",
            items: [
              {
                text: "Organiser's fan activities begin. Details: Not listed yet."
              }
            ]
          },
          {
            date: "2027-07-02",
            dateText: "Friday, July 2",
            items: [
              { text: "IndyCar weekend begins. Programme: Not listed yet." }
            ]
          },
          {
            date: "2027-07-03",
            dateText: "Saturday, July 3",
            items: [{ text: "Programme: Not listed yet." }]
          },
          {
            date: "2027-07-04",
            dateText: "Sunday, July 4",
            items: [
              {
                time: "1:00 PM",
                text: "Race. IndyCar's schedule lists the start at 1:00 PM ET. Programme: Not listed yet. Fireworks are part of the organiser's fan activities."
              }
            ]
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
            cells("Friday, July 3, 2026 | 3:00 PM IndyCar practice 1"),
            cells(
              "Saturday, July 4, 2026 | 10:00 AM IndyCar practice 2. 5:15 PM IndyCar qualifying"
            ),
            cells("Sunday, July 5, 2026 | 9:00 AM warm-up. 12:30 PM race")
          ]
        }
      },
      {
        paragraphs: [
          "Gate 1 opens at 7:00 AM. Visitors who aren't camping must be off the premises by 7:00 PM."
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
          "Buy from the official seller, the Mid-Ohio Sports Car Course. Prices are US dollars and include all fees and taxes. Advance prices end March 31, 2027."
        ]
      },
      {
        table: {
          columns: ["Ticket", "Advance", "Standard"],
          rows: [
            cells("Grandstand, weekend | US$100 | US$110"),
            cells("Grandstand, Sunday | US$75 | US$85"),
            cells("General admission, weekend | US$90 | US$100"),
            cells("General admission, Sunday | US$65 | US$75"),
            cells("General admission, Saturday | US$55 | US$65"),
            cells("General admission, Friday | US$55 | US$65")
          ]
        }
      },
      {
        list: {
          title: "How the grandstands work",
          items: [
            "Grandstands are open to general admission ticket holders on Friday and Saturday, and reserved on Sunday.",
            "A grandstand ticket includes general admission plus a reserved seat with a view from the Keyhole to the Esses.",
            "Season Race Pass holders get priority."
          ]
        }
      },
      {
        list: {
          title: "Paddock and pit",
          items: [
            "Weekend Pit and Paddock: US$115 in advance, US$125 standard.",
            "Weekend Paddock: US$50 in advance, US$60 standard.",
            "Single-day Paddock: US$40 in advance, US$50 standard.",
            "Paddock passes don't include admission.",
            "Pit pass holders must be 18 or over. They have no access during the Sunday IndyCar race, and pit lane clears 30 minutes before the green flag."
          ]
        }
      },
      {
        list: {
          title: "Parking and camping",
          items: [
            "Infield parking, weekend: US$50 in advance, US$60 standard. Limited, and admission isn't included.",
            "Golf cart or off-road pass: US$100, free for disabled guests.",
            "Camping prices include two weekend general admission tickets. RV reserved: US$480 in advance, US$500 standard. RV general: US$430 and US$450. Tent: US$305 and US$325."
          ]
        }
      },
      {
        list: {
          title: "Children",
          items: [
            "Children 12 and under are free in general admission and the paddock with a ticketed adult.",
            "In the grandstand they still need a grandstand ticket."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Refunds:",
            text: "none, and no exchanges. The event runs rain or shine."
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
        list: {
          items: [
            {
              lead: "Grandstand:",
              text: "a reserved seat with a view from the Keyhole to the Esses."
            },
            {
              lead: "The mounds:",
              text: "the amphitheatre mounds allow chairs. They don't allow tents or canopies."
            },
            {
              lead: "Canopies:",
              text: "pop-up canopies are allowed on the top row only, and only if they don't block anyone."
            },
            { lead: "Stadium seats:", text: "not allowed in the grandstands." }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: the view from each part of the circuit, and where each ticket type sits on the map. The facility map is on the circuit's site."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: A_TO_Z,
    blocks: [
      { paragraphs: ["The circuit's A to Z guide says:"] },
      {
        list: {
          items: [
            {
              lead: "Food and drink:",
              text: "coolers and food are allowed. Plastic or aluminium containers are recommended. Glass is banned in the pit and paddock."
            },
            {
              lead: "Grilling:",
              text: "only in the camping and infield areas."
            },
            { lead: "Bags and coolers:", text: "may be inspected." },
            {
              lead: "Pets:",
              text: "on a lead of up to about 1.8 m. Not in buildings, grandstands, mounds, the paddock, the grid or pit lane."
            },
            {
              lead: "Bicycles:",
              text: "allowed for spectators, but not in the paddock or pit. The limit is 32 km/h (20 mph)."
            },
            {
              lead: "Not allowed:",
              text: "scaffolding, tarps or roping off areas overnight, and firearms."
            },
            {
              lead: "Re-entry:",
              text: "scan your ticket on the way out if you plan to come back in. Otherwise you'll have to buy again."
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
      { paragraphs: ["From the circuit's own pages:"] },
      {
        list: {
          items: [
            { lead: "Arrive early on Sunday.", text: "" },
            { lead: "Use the free parking near Gate 3.", text: "" },
            {
              lead: "Know the exit.",
              text: 'Outbound traffic uses both lanes, then ends in a "no choice" exit pattern.'
            },
            { lead: "Bring plastic or aluminium cans.", text: "" },
            {
              lead: "Look for the shuttle.",
              text: "Shuttles run at most events."
            },
            {
              lead: "Check the roads.",
              text: "Roadworks are listed on ohgo.com."
            }
          ]
        }
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Mid-Ohio",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Arrive early on Sunday",
        text: 'One fan\'s advice in 2024 was, "Get there early on Sunday... the main road going to the main gate can get backed up quite easily." The same fan said that if you park in the infield, "be prepared to book it right at the checkers or be willing to hangout for a bit otherwise it becomes gridlock between cars + people." Another said, "Also try to park next to the main access road so you can get out easily unless you want to wait in traffic".',
        reports: [
          {
            label: "Fan report · July 2024",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TIMER_2024}?p=7208846#post7208846`
              )
            ]
          },
          {
            label: "Fan report · July 2024",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TIMER_2024}?p=7208915#post7208915`
              )
            ]
          }
        ]
      },
      {
        title: "Where to sit, and walking around",
        text: 'Views are a matter of taste. One fan said, "Walk around and get different views of the track. It is a very walkable track. I always park in the field by the keyhole, start my day there, then move towards the esses, where I spend the bulk of the day (offers the best views, imo)." Another wrote, "For the race itself, go to the area inside turn 5, which is the first corner after starts and restarts, and generally has a lot of action. There is also a big screen TV there. There is little shade there. Bring sunscreen." A third said, "The best spot is the top of Madness which is T8".',
        reports: [
          {
            label: "Fan report · July 2024",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TIMER_2024}?p=7208853#post7208853`
              )
            ]
          },
          {
            label: "Fan report · July 2024",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TIMER_2024}?p=7208876#post7208876`
              )
            ]
          },
          {
            label: "Fan report · July 2024",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TIMER_2024}?p=7208908#post7208908`
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on five posts from four fans on TrackForum, July 2024. Last checked December 7, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT_2026,
    blocks: [
      {
        paragraphs: [
          "The 2026 race was on Sunday, July 5, 2026, over 90 laps, about 203 miles (327 km). It had no cautions."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Pato O'Ward, by 0.9877 seconds over polesitter Christian Lundgaard. It was Arrow McLaren's first one-two."
            },
            {
              lead: "Top five:",
              text: "Kyle Kirkwood was third, Rinus VeeKay fourth and Alex Palou fifth."
            },
            {
              lead: "The pass:",
              text: "O'Ward passed for the lead on lap 42 and led the rest of the way."
            },
            {
              lead: "Context:",
              text: "it was his second Mid-Ohio win in three years."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Mid-Ohio?",
      answer:
        "Race day is Sunday, July 4, 2027. IndyCar lists the weekend as July 2–4."
    },
    {
      question: "What time does the race start?",
      answer: START_TIME_ANSWER
    },
    {
      question: "How much are tickets?",
      answer:
        "General admission is US$55 for Friday or Saturday in advance. A weekend grandstand ticket is US$100 in advance. Prices rise after March 31, 2027."
    },
    {
      question: "Are children free?",
      answer:
        "Yes, 12 and under in general admission and the paddock, with a ticketed adult."
    },
    {
      question: "Can I bring a cooler?",
      answer:
        "Yes. Plastic or aluminium is recommended. Glass is banned in the pit and paddock."
    },
    {
      question: "Can I bring a chair?",
      answer:
        "On the mounds, yes. Stadium seats aren't allowed in the grandstands."
    },
    {
      question: "Is parking free?",
      answer: "General parking is free. Infield parking is US$50 in advance."
    },
    { question: "Can I camp?", answer: "Yes. See the circuit guide below." }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Mid-Ohio",
        text: [
          source("Honda Indy 200 event page", EVENT_PAGE),
          ", ",
          source("schedule", SCHEDULE),
          " and ",
          source("tickets", TICKETS)
        ]
      },
      {
        publisher: "Mid-Ohio",
        text: [
          source("A to Z info guide", A_TO_Z),
          ", ",
          source("fan guide", FAN_GUIDE),
          ", ",
          source("camping", CAMPING),
          " and ",
          source("facility map", FACILITY_MAP)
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
          source("2027 Mid-Ohio event page", INDYCAR_EVENT_2027),
          ", ",
          source("2026 Mid-Ohio event page", INDYCAR_EVENT_2026),
          ", ",
          source("2026 race report", RACE_REPORT_2026),
          " and ",
          source("2027 tickets on sale, December 1, 2026", TICKETS_ON_SALE)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Mid-Ohio Sports Car Course" },
      { label: "Where", text: "Lexington, Ohio, USA" },
      {
        label: "Address",
        text: "7721 Steam Corners Road (CR 37), Lexington, OH 44904"
      },
      {
        label: "Length",
        text: "2.3 miles (3.634 km), 13 turns, IndyCar layout",
        sourceUrl: INDYCAR_EVENT_2027
      },
      { label: "Site", text: "380 acres (154 hectares)" },
      { label: "Race in 2027", text: "IndyCar race, July 2–4" },
      { label: "Between", text: "Columbus and Cleveland, off I-71" },
      {
        label: "Nearest big airports",
        text: "John Glenn Columbus (CMH) and Cleveland Hopkins (CLE)",
        wide: true
      },
      { label: "Small aircraft", text: "Mansfield Lahm" }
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
              text: "2.3 miles (3.634 km), 13 turns, as published by IndyCar."
            },
            {
              lead: "Surface and setting:",
              text: "natural terrain. The racing surface is about 12 m wide."
            },
            { lead: "Pit lane:", text: "the pit-lane entry is tricky." },
            {
              lead: "Other layout:",
              text: "the facility also has a 2.4 mile (3.862 km) layout with 15 turns."
            },
            {
              lead: "Race distance:",
              text: "90 laps in 2026, about 203 miles (327 km). 2027: Not listed yet."
            },
            { lead: "Lap record:", text: "Not listed yet." },
            {
              lead: "Track map:",
              text: [
                link("the facility map", FACILITY_MAP),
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
              lead: "Address:",
              text: "7721 Steam Corners Road (CR 37), Lexington, OH 44904, off I-71."
            },
            {
              lead: "Official drive times:",
              text: "Columbus about 1 hour. Akron and Canton about 1 hour 10 minutes. Cleveland about 1 hour 20 minutes. Detroit and Toledo 2.5 to 3 hours. Fort Wayne about 3 hours."
            },
            {
              lead: "Airports named by the circuit:",
              text: "Cleveland Hopkins (hire a car and take I-71 south), John Glenn Columbus (hire a car and take I-71 to exit 165, OH-97) and Mansfield Lahm (small aircraft)."
            },
            {
              lead: "Gates:",
              text: "Gate 1 is the main gate (sales and advance tickets). Gate 3 is will-call, credentials and registration. Gate 6 North is exit only."
            }
          ]
        }
      },
      {
        paragraphs: [
          { lead: "Airports, by road", text: "" },
          "These are map figures, not official figures."
        ]
      },
      {
        table: {
          columns: ["Airport", "Distance", "Drive time"],
          rows: [
            [
              "John Glenn Columbus (CMH)",
              "62 miles (99.4 km)",
              "About 81 minutes"
            ],
            [
              "Cleveland Hopkins (CLE)",
              "81 miles (129.6 km)",
              "About 100 minutes"
            ],
            [
              "Mansfield Lahm (MFD), small aircraft",
              "18 miles (28.4 km)",
              "About 34 minutes"
            ]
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
              lead: "Parking:",
              text: "general parking is free, in the southeast near Gate 3. Motorcycles can park in the infield without a pass. Disabled parking is in the infield and along the Boulevard."
            },
            {
              lead: "Infield passes:",
              text: "limited, and you need a spectator ticket."
            },
            {
              lead: "Shuttles:",
              text: "run at most events. 2027: Not listed yet."
            },
            {
              lead: "Leaving:",
              text: 'outbound traffic uses both lanes and ends in a "no choice" exit pattern. Arrive early on Sunday.'
            },
            { lead: "Roadworks:", text: "check ohgo.com." },
            {
              lead: "Spectator bikes:",
              text: "allowed, but not in the paddock or pit. The limit is 32 km/h (20 mph)."
            }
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
          "Pick an area, then check how you'll get to the circuit. Distances are by road, from a map, in normal traffic."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Lexington:",
              text: "about 3.6 miles (5.8 km), about 9 minutes by car."
            },
            {
              lead: "Bellville and Mansfield:",
              text: "about 7 miles (11.3 km), about 19 minutes by car. The track's preferred hotel, the Quality Inn & Suites Bellville-Mansfield, is about 7 miles (11 km) away."
            }
          ]
        }
      },
      {
        paragraphs: [
          "The circuit points to Destination Mansfield for places to stay: 800-642-8282. Rates: Not listed yet. Mid-Ohio has no official accommodation list for the IndyCar race beyond that and its one preferred hotel."
        ]
      },
      {
        list: {
          title: "Camping",
          items: [
            "Primitive sites. No hookups. No camping in the infield or in the parking lots.",
            "About 93 sq m per site, with a maximum of three units.",
            "A weekend ticket is required.",
            "Entry on Thursday at 9:00 AM (season pass) or 5:00 PM (everyone else). Load-in after 9:00 PM is staged until 7:00 AM.",
            "Quiet hours are 10:00 PM–6:00 AM. Stay until 10:00 AM on Monday.",
            "Showers and dump stations are on site."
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
      question: "Where is Mid-Ohio?",
      answer: "Lexington, Ohio, off I-71, between Columbus and Cleveland."
    },
    {
      question: "How far is it from Columbus airport?",
      answer:
        "About 62 miles (99.4 km), about 81 minutes by road. The circuit says Columbus is about 1 hour away."
    },
    {
      question: "How long is the track?",
      answer: "2.3 miles (3.634 km), with 13 turns."
    },
    {
      question: "Is there camping?",
      answer:
        "Yes, on primitive sites with no hookups. A weekend ticket is required."
    },
    {
      question: "Can I bring a bike?",
      answer: "Yes, for spectators. Not in the paddock or pit."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Mid-Ohio",
        text: [
          source("A to Z info guide", A_TO_Z),
          ", ",
          source("fan guide", FAN_GUIDE),
          ", ",
          source("camping", CAMPING),
          ", ",
          source("facility map", FACILITY_MAP),
          " and ",
          source("preferred hotel", PREFERRED_HOTEL)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("2027 Mid-Ohio event page", INDYCAR_EVENT_2027),
          " and ",
          source("2026 Mid-Ohio event page", INDYCAR_EVENT_2026)
        ]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

/** Friday or Saturday general admission in advance, the cheapest ticket, read from the table. */
const LOWEST_PRICE = tablePrice(
  RACE_PAGE.tickets,
  "General admission, Saturday"
)

const CHILDREN_INCLUDED = {
  included: true,
  text: "Children 12 and under are free in general admission and the paddock with a ticketed adult."
}
const CHILD_TICKET_INCLUDED = {
  included: false,
  text: "In the grandstand they still need a grandstand ticket."
}
const GRANDSTAND_SUMMARY =
  "A grandstand ticket includes general admission plus a reserved seat with a view from the Keyhole to the Esses."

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
      value: "Friday, July 2 to Sunday, July 4, 2027",
      meta: "IndyCar. Fan activities from Thursday, July 1."
    },
    {
      icon: "flag",
      label: "Race start",
      value: "1:00 PM ET",
      meta: "Practice and qualifying times are not yet published for 2027.",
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
      meta: "Friday or Saturday general admission. Weekend grandstand US$100 in advance."
    },
    {
      icon: "users",
      label: "Children",
      value: "12 and under free",
      meta: "With a ticketed adult."
    },
    {
      icon: "calendar",
      label: "Gates",
      value: factText(RACE_PAGE.atAGlance, "Gates"),
      meta: "Visitors who aren't camping must be off the premises by 7:00 PM."
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Race start",
    "Distance",
    "Tickets",
    "Children",
    "Gates"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "General admission, Friday or Saturday",
      covers: unknownCoverage,
      price: LOWEST_PRICE,
      from: true,
      unit: "advance price",
      summary:
        "Grandstands are open to general admission ticket holders on Friday and Saturday, and reserved on Sunday.",
      includes: [CHILDREN_INCLUDED],
      foot: "US$65 standard. Advance prices end March 31, 2027."
    },
    {
      title: "General admission, Sunday",
      covers: onDay("2027-07-04"),
      price: tablePrice(RACE_PAGE.tickets, "General admission, Sunday"),
      unit: "advance price",
      summary: "Reserved on Sunday.",
      includes: [CHILDREN_INCLUDED],
      foot: "US$75 standard."
    },
    {
      title: "Grandstand, Sunday",
      covers: onDay("2027-07-04"),
      price: tablePrice(RACE_PAGE.tickets, "Grandstand, Sunday"),
      unit: "advance price",
      summary: GRANDSTAND_SUMMARY,
      includes: [CHILDREN_INCLUDED, CHILD_TICKET_INCLUDED],
      foot: "US$85 standard."
    },
    {
      title: "Grandstand, weekend",
      covers: passFor("2027-07-02", "2027-07-04"),
      price: tablePrice(RACE_PAGE.tickets, "Grandstand, weekend"),
      unit: "advance price",
      summary: GRANDSTAND_SUMMARY,
      includes: [CHILDREN_INCLUDED, CHILD_TICKET_INCLUDED],
      foot: "US$110 standard. Advance prices end March 31, 2027.",
      featured: true
    }
  ],
  sellerCta: "Buy from the Mid-Ohio Sports Car Course",
  seating: {
    pick: "view",
    zones: [
      {
        id: "grandstand",
        label: "Grandstand",
        note: "A reserved seat with a view from the Keyhole to the Esses."
      },
      {
        id: "the-mounds",
        label: "The mounds",
        note: "The amphitheatre mounds allow chairs. They don't allow tents or canopies."
      }
    ],
    stands: [],
    mapNote: "Highlights show where each place to watch is."
  },
  mapKey: [],
  airports: [
    {
      code: "CMH",
      name: "John Glenn Columbus",
      distanceKm: 99.4,
      notes: [
        "About 81 minutes by road.",
        "Hire a car and take I-71 to exit 165 (OH-97)."
      ]
    },
    {
      code: "CLE",
      name: "Cleveland Hopkins",
      distanceKm: 129.6,
      notes: ["About 100 minutes by road.", "Hire a car and take I-71 south."]
    },
    {
      code: "MFD",
      name: "Mansfield Lahm",
      distanceKm: 28.4,
      notes: ["For small aircraft.", "About 34 minutes by road."]
    }
  ],
  stayAreas: [
    { name: "Lexington", distanceKm: 5.8, note: "About 9 minutes by car." },
    {
      name: "Bellville and Mansfield",
      distanceKm: 11.3,
      note: "About 19 minutes by car. The track's preferred hotel, the Quality Inn & Suites Bellville-Mansfield, is about 7 miles (11 km) away."
    }
  ],
  travelModes: [
    {
      id: "by-road",
      icon: "car",
      title: "By road",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Address:",
        "Official drive times:",
        "Gates:"
      ])
    },
    {
      id: "parking-and-leaving",
      icon: "parking",
      title: "Parking and leaving",
      items: ledItems(CIRCUIT_GUIDE.gettingAround, [
        "Parking:",
        "Infield passes:",
        "Leaving:",
        "Roadworks:"
      ])
    },
    {
      id: "shuttles-and-bikes",
      icon: "bus",
      title: "Shuttles and bikes",
      items: ledItems(CIRCUIT_GUIDE.gettingAround, [
        "Shuttles:",
        "Spectator bikes:"
      ])
    },
    travelMode(CIRCUIT_GUIDE.whereToStay, "camping", "Camping")
  ],
  travelNotes: [...noteParagraphs(CIRCUIT_GUIDE.whereToStay)]
}

export const MID_OHIO_SPORTS_CAR_COURSE: IndyCarVenue = {
  slug: "mid-ohio-sports-car-course",
  name: "Mid-Ohio Sports Car Course",
  status: "built",
  eventName: MID_OHIO_2027_DISPLAY_TITLE,
  weekend: { start: "2027-07-02", end: "2027-07-04" },
  raceDays: ["2027-07-04"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
