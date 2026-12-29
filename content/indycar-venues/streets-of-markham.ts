import { unknownCoverage } from "@/lib/ticket-coverage"
import { factText, ledItems, noteParagraphs } from "./template-data"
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
 * Streets of Markham: the 2027 IndyCar race page, then the circuit's
 * IndyCar guide. 2027 tickets are not on sale yet. The prices shown are
 * the organiser's 2026 prices, in Canadian dollars, and are as of
 * December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const TICKETS = "https://www.hondaindy.com/tickets/"
const FAN_GUIDE = "https://hondaindy.com/festival/info/fanguide"
const SCHEDULE_2026 =
  "https://hondaindy.com/media/attachments/2026/06/25/2026-ontario-honda-dealers-indy-at-markham-schedule-2.pdf"
const THANK_YOU_FANS =
  "https://www.hondaindy.com/news/801-thank-you-fans-markham"
const GO_TRANSIT =
  "https://www.gotransit.com/en/partners-and-promotions/event-go-to-markham-indy"
const CITY_EVENT =
  "https://www.markham.ca/about-the-city-of-markham/events/ontario-honda-dealers-indy-markham"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Markham"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_MARKHAM_2026_NEWS =
  "https://www.indycar.com/News/2025/09/09-03-Markham-2026"
const CBC_FRIDAY_CANCELLED_2026 =
  "https://www.cbc.ca/news/canada/toronto/markham-indy-race-president-apologizes-after-botched-opening-day-9.7312896"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** Cells of one table row, as the copy writes it on one line. */
const cells = (row: string) => row.split(" | ")

/** The race title as the race page shows it. */
export const MARKHAM_2027_DISPLAY_TITLE = "Markham 2027"

const tip = (lead: string, text: string): IndyCarFanTip => ({
  lead,
  text,
  sourceLabel: "Ontario Honda Dealers Indy at Markham fan guide",
  sourceUrl: FAN_GUIDE,
  dated: CHECKED_ON
})

const RACE_PAGE: IndyCarRacePage = {
  title: MARKHAM_2027_DISPLAY_TITLE,
  statusText:
    "2027 tickets not on sale yet. The organiser hasn't published its own dates. IndyCar's calendar lists August 13–15, 2027, with the race on Sunday, August 15, at 12:00 PM ET. All Markham prices are in Canadian dollars.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          'IndyCar returns to Markham, Ontario, in 2027. IndyCar\'s calendar lists the race weekend as August 13–15, with the race on Sunday, August 15. The organiser says its own 2027 dates "will be announced soon".',
          "The circuit is a temporary street circuit in Markham Centre, with a double-sided pit lane. It is IndyCar's home in Ontario after Toronto's Exhibition Place, which hosted the race from 1986 to 2025, with gaps. The first Markham race was in 2026.",
          'Tickets for 2027 are not on sale yet. The organiser says they go on sale "in the new year", with no date yet. Fans who bought a two-day grandstand ticket in 2026 get a priority window to renew.',
          "In 2026, all the Friday on-track sessions were cancelled. Don't plan a Friday-only trip until the 2027 programme is published."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      { label: "Race", text: "IndyCar race at Markham, Ontario" },
      {
        label: "Circuit",
        text: "Streets of Markham, a temporary street circuit in Markham Centre",
        wide: true
      },
      {
        label: "Race weekend",
        text: "Friday, August 13 to Sunday, August 15, 2027 (IndyCar's calendar). The organiser's dates: Not listed yet.",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race day",
        text: "Sunday, August 15, 2027",
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Race start",
        text: "12:00 PM ET",
        sourceUrl: INDYCAR_SCHEDULE
      },
      { label: "Distance", text: "Not listed yet" },
      { label: "Support series", text: "Not listed yet" },
      {
        label: "Tickets",
        text: "2027: not on sale yet. In 2026, two-day general admission started at C$90.",
        wide: true
      },
      { label: "Currency", text: "Canadian dollars (C$)" },
      {
        label: "Organiser",
        text: "Green Savoree Toronto, with the City of Markham",
        wide: true
      },
      { label: "Official seller", text: "The organiser, at hondaindy.com" }
    ],
    note: [
      link("Sign up for ticket news", TICKETS),
      " on the organiser's site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    blocks: [
      {
        paragraphs: [
          'The organiser\'s 2027 schedule is "available closer to the event date". The race start is published; practice, qualifying and gate times, and the Friday programme, are Not listed yet.'
        ]
      },
      {
        days: [
          {
            date: "2027-08-13",
            dateText: "Friday, August 13",
            items: [
              {
                text: "Not listed yet. In 2026 the Friday on-track sessions did not take place."
              }
            ]
          },
          {
            date: "2027-08-14",
            dateText: "Saturday, August 14",
            items: [{ text: "Not listed yet" }]
          },
          {
            date: "2027-08-15",
            dateText: "Sunday, August 15",
            items: [
              {
                time: "12:00 PM",
                text: "Race. IndyCar's schedule lists the start at 12:00 PM ET. Programme: Not listed yet."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          {
            lead: "The 2026 weekend, for the pattern only.",
            text: "All times are Eastern Time, 2026. They are not the 2027 times."
          }
        ]
      },
      {
        table: {
          columns: ["Day", "2026 programme"],
          rows: [
            cells(
              "Friday, August 14, 2026 | The on-track sessions did not take place."
            ),
            cells(
              "Saturday, August 15, 2026 | 8:30 AM gates. 8:50 AM USF2000 race. 10:05 AM–11:30 AM IndyCar practice 2. 11:55 AM Radical race. 1:05 PM USF Pro 2000 race. 2:25 PM–4:00 PM IndyCar qualifying. 4:45 PM–6:05 PM NASCAR Canada race. Evening concert by The Glorious Sons."
            ),
            cells(
              "Sunday, August 16, 2026 | 8:40 AM IndyCar warm-up. 9:25 AM USF2000. 10:25 AM USF Pro 2000. 11:30 AM driver introductions. 12:22 PM IndyCar race, 90 laps. 3:00 PM Radical race."
            )
          ]
        }
      },
      {
        paragraphs: [
          'After the 2026 weekend the organiser apologised for the Friday disruption, when "the scheduled on-track activities did not take place". It said it was reviewing the weekend and asking fans for feedback.'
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
          "2027 tickets aren't on sale yet. The official page has a sign-up for ticket news. 2027 prices: Not listed yet.",
          {
            lead: "For reference, 2026.",
            text: "Prices were in Canadian dollars, with taxes included and no ticket fees."
          }
        ]
      },
      {
        table: {
          columns: ["Ticket, 2026", "Price"],
          rows: [
            cells("Two-day general admission | From C$90"),
            cells("Two-day grandstand | From C$120"),
            cells("Single-day grandstand, Saturday | From C$75"),
            cells("Single-day grandstand, Sunday | From C$105"),
            cells("General admission, Saturday | C$50"),
            cells("General admission, Sunday | C$75"),
            cells("Pit and Paddock Pass, three days | C$230"),
            cells("Paddock Pass, weekend | C$85"),
            cells("Paddock Pass, one day | C$60")
          ]
        }
      },
      {
        list: {
          items: [
            "In 2026, Friday general admission was free, with a voluntary donation to Make-A-Wish Canada. It wasn't a ticketed day, and seating was first come first served. For 2027: Not listed yet.",
            "In 2026, children 12 and under were free in general admission and the IndyCar paddock with a ticketed adult.",
            "In 2026, all sales were final. 2027 policy: Not listed yet."
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Train and ticket together, 2026.",
            text: "GO Transit sold combined tickets: Saturday general admission and a GO round trip for C$55, Sunday for C$80, and two days for C$95. Children 12 and under rode GO free. 2027: Not listed yet."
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
          "The 2027 layout isn't published. The 2026 grandstands were:"
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Pit Lane:",
              text: "in the Unionville GO car park, by the double-sided pit lane and the finish."
            },
            {
              lead: "Turn 3:",
              text: "central, and the closest to Thunder Alley."
            },
            {
              lead: "Remington Turn 5:",
              text: "the hairpin, with late braking, then the back straight."
            },
            {
              lead: "Turn 8:",
              text: "a technical left, then a sweeping right at Turn 9."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: the 2027 grandstands, the view and price of each, and where general admission viewing is."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    blocks: [
      {
        paragraphs: [
          "These were the organiser's rules in 2026. 2027 rules: Not listed yet."
        ]
      },
      {
        list: {
          items: [
            { lead: "Allowed:", text: "small bags, binoculars and tripods." },
            {
              lead: "Not allowed:",
              text: "coolers, folding or stadium chairs, large bags, outside bottles, drones, e-bikes, and professional cameras or lenses over 25 cm (10 in)."
            },
            {
              lead: "Alcohol and cannabis:",
              text: "none brought in from outside. The legal age is 19."
            },
            { lead: "Security:", text: "bags are inspected at the gates." },
            { lead: "Payments:", text: "gate sales were cashless in 2026." }
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the organiser's fan guide:"] },
      {
        tips: [
          tip("Arrive early and leave early.", ""),
          tip("Use GO Transit or the city shuttle", "instead of driving."),
          tip("Carry only a small bag.", ""),
          tip(
            "Don't plan a Friday-only visit",
            "until the 2027 programme is published."
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Markham",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above. These reports are all from the first Markham race, in August 2026. Facilities may change for 2027.",
    cards: [
      {
        title: "Where to sit: the Turn 8 grandstand",
        text: 'A fan in the Turn 8 grandstand in 2026 said "the sponsor banners and elevation meant we couldn’t see the turn 7 braking zone at all."',
        reports: [
          {
            label: "A fan on Reddit, mid-August 2026",
            links: [
              link(
                "r/INDYCAR",
                "https://www.reddit.com/r/INDYCAR/comments/1vraqfx/people_who_attended_markham_in_person_this/"
              )
            ]
          }
        ]
      },
      {
        title: "Food",
        text: 'The same fan said, "Close to Thunder Alley but there were only 3 real food options."',
        reports: [
          {
            label: "A fan on Reddit, mid-August 2026",
            links: [
              link(
                "r/INDYCAR",
                "https://www.reddit.com/r/INDYCAR/comments/1vraqfx/people_who_attended_markham_in_person_this/"
              )
            ]
          }
        ]
      },
      {
        title: "Heat relief and water",
        text: 'The same fan said it was "Close to Pan-Am center which was mostly good for taking a break from the heat in air conditioning, and a bottle-filling station".',
        reports: [
          {
            label: "A fan on Reddit, mid-August 2026",
            links: [
              link(
                "r/INDYCAR",
                "https://www.reddit.com/r/INDYCAR/comments/1vraqfx/people_who_attended_markham_in_person_this/"
              )
            ]
          }
        ]
      },
      {
        title: "Getting there: the GO train",
        text: 'A fan in 2026 said, "I decided to take the GO train from my house, so it ended up being about 1/3 the price to park there, as I later found out."',
        reports: [
          {
            label: "A fan blog, August 2026",
            links: [
              link(
                "Steve's Motorsport Blog",
                "https://stevesmotorsport.blog/2026/08/18/2026-markham-indy/"
              )
            ]
          }
        ]
      },
      {
        title: "Getting around: pedestrian bridges",
        text: 'A fan attending with their father in 2026 said, "Dad couldn’t manage the pedestrian bridge, and despite a ground-level pit gate being right there, we were denied an accommodation to access the pit walk."',
        reports: [
          {
            label: "A fan on Reddit, mid-August 2026",
            links: [
              link(
                "r/INDYCAR",
                "https://www.reddit.com/r/INDYCAR/comments/1vq68a6/markham_indy_needs_to_do_better_for_disabled_fans/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 3 fans on Reddit and Steve's Motorsport Blog, August 2026. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    blocks: [
      {
        paragraphs: [
          "The first IndyCar race at Markham was on Sunday, August 16, 2026. It was the inaugural Ontario Honda Dealers Indy at Markham, over 90 laps."
        ]
      },
      {
        list: {
          items: [
            { lead: "Winner:", text: "Marcus Ericsson." },
            { lead: "Full results:", text: "Not listed yet." },
            {
              lead: "Friday:",
              text: "the on-track sessions did not take place. See the schedule above."
            }
          ]
        }
      },
      {
        paragraphs: [
          "There was no Toronto race in 2026, so Markham 2026 isn't a Toronto result."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Markham?",
      answer:
        "IndyCar's calendar lists August 13–15, 2027, with the race on Sunday, August 15. The organiser hasn't issued its own dates yet."
    },
    {
      question: "When do tickets go on sale?",
      answer: 'The organiser says "in the new year". No date yet.'
    },
    {
      question: "How much are tickets?",
      answer:
        "2027 prices: Not listed yet. In 2026, two-day general admission started at C$90 and two-day grandstand at C$120."
    },
    {
      question: "Is there a Friday programme?",
      answer:
        "Not listed yet. In 2026, the Friday on-track sessions did not take place, so check the 2027 programme before you plan around Friday."
    },
    {
      question: "What currency are the prices in?",
      answer: "Canadian dollars."
    },
    {
      question: "Can I get there by train?",
      answer:
        "Yes. GO Transit's Stouffville Line stops at Unionville GO, steps from the circuit."
    },
    {
      question: "Can I bring a cooler?",
      answer: "Not in 2026. 2027 rules: Not listed yet."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Ontario Honda Dealers Indy at Markham",
        text: [
          source("tickets", TICKETS),
          ", ",
          source("fan guide", FAN_GUIDE),
          " and ",
          source("2026 schedule (PDF)", SCHEDULE_2026)
        ]
      },
      {
        publisher: "Ontario Honda Dealers Indy at Markham",
        text: [source("Thank You, Fans!, August 21, 2026", THANK_YOU_FANS)]
      },
      {
        publisher: "GO Transit",
        text: [source("GO to Markham Indy", GO_TRANSIT)]
      },
      {
        publisher: "City of Markham",
        text: [source("event page", CITY_EVENT)]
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
          source("2027 Markham event page", INDYCAR_EVENT_2027)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      {
        label: "Circuit",
        text: "Streets of Markham, a temporary street circuit"
      },
      {
        label: "Where",
        text: "Markham Centre, Markham, Ontario, Canada",
        wide: true
      },
      { label: "Address", text: "16 Main Street, Unionville, ON L3R 0W7" },
      { label: "Length", text: "2.2 miles (3.52 km), 12 turns" },
      {
        label: "Pit lane",
        text: "Double-sided, in the Unionville GO car park"
      },
      { label: "Designer", text: "Tony Cotman" },
      {
        label: "Race in 2027",
        text: "IndyCar race, August 13–15 (IndyCar's calendar)",
        wide: true,
        sourceUrl: INDYCAR_EVENT_2027
      },
      {
        label: "Nearest big airports",
        text: "Toronto Pearson (YYZ), about 28 miles (45.8 km) and Billy Bishop Toronto City (YTZ), about 21 miles (34.6 km)",
        wide: true
      },
      { label: "Nearest station", text: "Unionville GO" }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    blocks: [
      {
        list: {
          items: [
            { lead: "Length:", text: "2.2 miles (3.52 km)." },
            { lead: "Turns:", text: "12." },
            {
              lead: "Type:",
              text: "a temporary street circuit, built in Markham Centre."
            },
            {
              lead: "Boundaries:",
              text: "between Kennedy Road, Enterprise Boulevard, the Unionville GO tracks and Highway 407."
            },
            {
              lead: "Pit lane:",
              text: "double-sided, in the Unionville GO car park."
            },
            { lead: "Designer:", text: "Tony Cotman." },
            {
              lead: "2027 layout:",
              text: "Not listed yet. The 2026 map is a reference only."
            },
            {
              lead: "Race distance:",
              text: "90 laps in 2026. 2027: Not listed yet."
            },
            { lead: "Lap record:", text: "Not listed yet." },
            {
              lead: "Track map:",
              text: [
                link("IndyCar's Markham event page", INDYCAR_EVENT_2027),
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
        list: {
          items: [
            {
              lead: "Address:",
              text: "16 Main Street, Unionville, ON L3R 0W7."
            },
            {
              lead: "GO Transit:",
              text: "take the Stouffville Line to Unionville GO, steps from the circuit. In 2026, special services ran on the Lakeshore West and Stouffville lines, and GO combo tickets that included general admission and a return trip cost C$55 for Saturday, C$80 for Sunday and C$95 for both days. Children 12 and under rode free. In 2026, parking and pick-up and drop-off at Unionville GO were closed from the Wednesday before the race, and the organiser pointed fans to Milliken GO or Centennial GO instead, each about 10 minutes away by car. 2027: Not listed yet."
            },
            {
              lead: "Local buses:",
              text: "YRT routes 1 and 8, and Viva Purple, run to Main Street Unionville. From there, walk south on Main Street Unionville to the Enterprise Boulevard / Unionville Gate entrance."
            },
            {
              lead: "Rideshare:",
              text: "the 2026 drop-off was at Bill Crothers Secondary School, 44 Main Street."
            },
            {
              lead: "Event parking:",
              text: "in 2026 the City ran shuttle lots at 8200 Warden Avenue and 101 Town Centre Boulevard, and parking cost C$35 to C$150. 2027: Not listed yet."
            },
            {
              lead: "How 2026 event parking was sold:",
              text: "online until it sold out, and it cost more on site. Prices are in Canadian dollars."
            },
            {
              lead: "Green Remington South lot (2026):",
              text: "beside the West Gate and the Turn 5 Remington Grandstand. A 3-day pass cost C$150, sold online only until July 27, 2026."
            },
            {
              lead: "Red Enterprise lot (2026):",
              text: "from C$35 a day or C$120 for 3 days, a 5 to 10 minute walk to the West Gate."
            },
            {
              lead: "Blue Remington/Aviva lot (2026):",
              text: "from C$35 a day or C$70 for 2 days, a 10 to 15 minute walk, around the Aviva Canada office in Downtown Markham. Enter from Birchmount Road and park near the Aviva building. An accessible shuttle ran from here to Gate 2."
            }
          ]
        }
      },
      {
        paragraphs: [
          { lead: "Airports", text: "" },
          "By road, from a map. These are map figures, not official figures, and race-weekend traffic will be slower."
        ]
      },
      {
        table: {
          columns: ["Airport", "Distance", "Drive time"],
          rows: [
            ["Toronto Pearson (YYZ)", "28 miles (45.8 km)", "About 44 minutes"],
            [
              "Billy Bishop Toronto City (YTZ)",
              "21 miles (34.6 km)",
              "About 33 minutes"
            ]
          ]
        }
      },
      {
        list: {
          title: "Airports by rail",
          items: [
            {
              lead: "Toronto Pearson (YYZ):",
              text: "hire a car or take a taxi, or take the UP Express or GO to Union Station, then the Stouffville line to Unionville GO."
            },
            {
              lead: "Billy Bishop Toronto City (YTZ):",
              text: "take a taxi to Union Station, then the GO Stouffville line."
            }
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
            { lead: "Leave extra time", text: "arriving and leaving." },
            { lead: "Road closures for 2027:", text: "Not listed yet." },
            {
              lead: "City shuttle:",
              text: "ran from two lots in 2026, about every 15 minutes. In 2026 they ran from 8:00 AM until about 9:30 PM to 10:00 PM on Friday and Saturday, and until about 4:40 PM on Sunday. 2027: Not listed yet."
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
        paragraphs: ["Pick an area, then check how you'll get to the circuit."]
      },
      {
        list: {
          items: [
            {
              lead: "Markham Centre and Unionville:",
              text: "the circuit is here. The Stouffville Line stops at Unionville GO."
            },
            {
              lead: "Toronto:",
              text: "the Stouffville Line GO connects Union Station to Unionville."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Hotel names and rates: Not listed yet. The organiser has no official accommodation list."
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
      question: "Where is the circuit?",
      answer:
        "In Markham Centre, Ontario. The address is 16 Main Street, Unionville, ON L3R 0W7."
    },
    {
      question: "How long is the track?",
      answer: "2.2 miles (3.52 km), with 12 turns."
    },
    {
      question: "How do I get there from Toronto?",
      answer: "Take the GO Transit Stouffville Line to Unionville GO."
    },
    {
      question: "Is there parking?",
      answer: "In 2026 the City ran shuttle lots. 2027: Not listed yet."
    },
    {
      question: "How far is Toronto Pearson?",
      answer: "About 28 miles (45.8 km), about 44 minutes by road."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "City of Markham",
        text: [source("event page", CITY_EVENT)]
      },
      {
        publisher: "GO Transit",
        text: [source("GO to Markham Indy", GO_TRANSIT)]
      },
      {
        publisher: "Ontario Honda Dealers Indy at Markham",
        text: [source("fan guide", FAN_GUIDE)]
      },
      {
        publisher: "IndyCar",
        text: [
          source("2027 Markham event page", INDYCAR_EVENT_2027),
          " and ",
          source("Markham 2026 news", INDYCAR_MARKHAM_2026_NEWS)
        ]
      },
      {
        publisher: "CBC News",
        text: [
          source(
            "report on the cancelled Friday sessions in 2026",
            CBC_FRIDAY_CANCELLED_2026
          )
        ]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const ORGANISER_DATES_PENDING =
  "IndyCar's calendar. The organiser's dates: Not listed yet."

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "CAD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: true,
    lowestPrice: { amount: null, currency: "CAD", blankReason: "not_on_sale" }
  },
  heroDateText: factText(RACE_PAGE.atAGlance, "Race day"),
  placeText: factText(CIRCUIT_GUIDE.atAGlance, "Where"),
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: factText(RACE_PAGE.atAGlance, "Race day"),
      meta: ORGANISER_DATES_PENDING,
      state: "warn"
    },
    {
      icon: "calendar",
      label: "Race weekend",
      value: "Friday, August 13 to Sunday, August 15, 2027",
      meta: ORGANISER_DATES_PENDING,
      state: "warn"
    },
    {
      icon: "flag",
      label: "Organiser",
      value: factText(RACE_PAGE.atAGlance, "Organiser")
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Street circuit, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`,
      meta: "2027 layout: Not listed yet. The 2026 map is a reference only.",
      state: "warn"
    },
    {
      icon: "flag",
      label: "Laps and distance",
      value: null,
      meta: "IndyCar's 2027 page lists the race distance as to be announced.",
      link: { text: "IndyCar's 2027 Markham page", url: INDYCAR_EVENT_2027 }
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "2027 tickets not on sale yet",
      meta: "In 2026, two-day general admission started at C$90.",
      state: "pending",
      link: { text: "Organiser's ticket page", url: TICKETS }
    },
    {
      icon: "users",
      label: "Children",
      value: null,
      meta: "In 2026, children 12 and under were free in general admission and the IndyCar paddock with a ticketed adult.",
      link: { text: "Organiser's fan guide", url: FAN_GUIDE }
    },
    {
      icon: "ticket",
      label: "Currency",
      value: factText(RACE_PAGE.atAGlance, "Currency")
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race weekend",
    "Distance",
    "Tickets",
    "Currency",
    "Organiser"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "2027 tickets",
      covers: unknownCoverage,
      price: null,
      blankReason: "not_on_sale",
      summary: "Tickets for 2027 are not on sale yet.",
      includes: [
        {
          included: true,
          text: "Fans who bought a two-day grandstand ticket in 2026 get a priority window to renew."
        }
      ],
      foot: 'The organiser says they go on sale "in the new year", with no date yet.'
    }
  ],
  sellerCta: "Sign up for ticket news",
  seating: null,
  mapKey: [],
  airports: [
    {
      code: "YYZ",
      name: "Toronto Pearson",
      distanceKm: 45.8,
      notes: [
        "About 44 minutes by road.",
        "Hire a car or take a taxi, or take the UP Express or GO to Union Station, then the Stouffville line to Unionville GO."
      ]
    },
    {
      code: "YTZ",
      name: "Billy Bishop Toronto City",
      distanceKm: 34.6,
      notes: [
        "About 33 minutes by road.",
        "Take a taxi to Union Station, then the GO Stouffville line."
      ]
    }
  ],
  stayAreas: [
    {
      name: "Markham Centre and Unionville",
      distanceKm: null,
      note: "The circuit is here. The Stouffville Line stops at Unionville GO."
    },
    {
      name: "Toronto",
      distanceKm: null,
      note: "The Stouffville Line GO connects Union Station to Unionville."
    }
  ],
  travelModes: [
    {
      id: "address-and-public-transport",
      icon: "train",
      title: "Address and public transport",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Address:",
        "GO Transit:",
        "Local buses:",
        "Toronto Pearson (YYZ):",
        "Billy Bishop Toronto City (YTZ):"
      ])
    },
    {
      id: "rideshare-and-parking",
      icon: "parking",
      title: "Rideshare and parking",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Rideshare:",
        "Event parking:",
        "How 2026 event parking was sold:",
        "Green Remington South lot (2026):",
        "Red Enterprise lot (2026):",
        "Blue Remington/Aviva lot (2026):"
      ])
    },
    {
      id: "closures-and-shuttle",
      icon: "car",
      title: "Road closures and the city shuttle",
      items: ledItems(CIRCUIT_GUIDE.gettingAround, [
        "Leave extra time",
        "Road closures for 2027:",
        "City shuttle:"
      ])
    }
  ],
  travelNotes: [
    ...noteParagraphs(CIRCUIT_GUIDE.gettingThere),
    ...noteParagraphs(CIRCUIT_GUIDE.whereToStay)
  ]
}

export const STREETS_OF_MARKHAM: IndyCarVenue = {
  slug: "streets-of-markham",
  name: "Streets of Markham",
  status: "built",
  eventName: MARKHAM_2027_DISPLAY_TITLE,
  weekend: { start: "2027-08-13", end: "2027-08-15" },
  raceDays: ["2027-08-15"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
