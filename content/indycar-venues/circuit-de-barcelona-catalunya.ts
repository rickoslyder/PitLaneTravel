import { passFor, unknownCoverage } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, priceRange, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Circuit de Barcelona-Catalunya: the 2027 IndyCar Grand Prix of Barcelona
 * race page, then the circuit's IndyCar guide. Prices and the schedule are
 * as of December 7, 2026, and the schedule is provisional.
 */

const CHECKED_ON = "2026-12-07"

const TICKETING_SITE = "https://indycarbarcelona.circuitcat.com/en/home/"
const RACE_ANNOUNCEMENT =
  "https://www.circuitcat.com/en/news/indycar/indycar-series-set-to-race-at-the-circuit-de-barcelona-catalunya-in-july-2027/"
const TICKETS_ON_SALE =
  "https://www.circuitcat.com/en/news/indycar/the-circuit-de-barcelona-catalunya-opens-ticket-sales-for-the-indycar-grand-prix-of-barcelona/"
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/Barcelona"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const INDYCAR_BROADCAST_TIMES =
  "https://www.indycar.com/news/2026/12/12-15-nics-broadcast-times"
const INDYCAR_MARQUEE =
  "https://www.indycar.com/news/2026/10/10-23-barcelona-2027"
const INDYCAR_FOLLOW_UP =
  "https://www.indycar.com/news/2026/10/10-26-barcelona-follow"
const ACCESS_FR = "https://www.circuitcat.com/fr/comment-y-arriver/"
const ACCESS_ES = "https://www.circuitcat.com/es/como-llegar/"
const ACCESS_CA = "https://www.circuitcat.com/ca/com-arribar/"
const F1_MOBILITY_PLAN_2026 =
  "https://www.circuitcat.com/en/news/formula-1-mobility-plan-for-the-f1-msc-cruises-gp-de-barcelona-catalunya-2026/"
const MONTMELO_COUNCIL = "https://www.montmelo.cat/municipi/com-arribar-hi"
const TRACK_MAP =
  "https://www.indycar.com/-/media/IndyCar/Schedules/TrackMaps/Barcelona_TrackMap.jpg"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string) => ({ text, url })
const cells = (row: string) => row.split(" | ")

/** The race title as the race page shows it. Open: the sponsor name. */
export const BARCELONA_2027_DISPLAY_TITLE =
  "IndyCar Grand Prix of Barcelona 2027"

/** Open: the circuit, IndyCar and a map route give three distances. */
export const BARCELONA_CITY_DISTANCE_TEXT = "About 16–20 miles (25–32 km)"

/** Open: the Paddock Pass price and launch offer line. */
export const BARCELONA_PADDOCK_PASS_TEXT =
  "From €95. Launch offer of up to 25% off, with limited availability."

const cityDistance = (text: string) =>
  `${text.charAt(0).toLowerCase()}${text.slice(1)}`

const RACE_PAGE: IndyCarRacePage = {
  title: BARCELONA_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale since December 1, 2026. Schedule provisional. The circuit's site lists the race from 6:00 PM on Sunday, July 18, 2027, and Fox's coverage begins at 5:00 PM at the track (11:00 AM ET).",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar's first race in Barcelona is on July 16–18, 2027, at the Circuit de Barcelona-Catalunya in Montmeló. It is the first IndyCar race in Europe since 2007 and the first outside North America since 2013.",
          "The circuit (run by Fira Circuit) and Penske Entertainment announced a multiyear agreement on October 23, 2026. The Catalan Government supports it.",
          "Àlex Palou, the five-time series champion, is the local favourite. The race is billed as a sunset race. The race start is published; practice, qualifying and gate times are not yet published for 2027, and the schedule can still change."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar Grand Prix of Barcelona. The first running.",
        wide: true,
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Circuit",
        text: "Circuit de Barcelona-Catalunya, Montmeló, northeast of Barcelona",
        wide: true,
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Race weekend",
        text: "Friday, July 16 to Sunday, July 18, 2027",
        wide: true,
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Race day",
        text: "Sunday, July 18, 2027",
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Race start",
        text: "From 6:00 PM at the track on the circuit's site (provisional). IndyCar's schedule lists 11:00 AM ET (5:00 PM), when Fox's coverage begins with an hour-long prerace show",
        sourceUrl: INDYCAR_BROADCAST_TIMES
      },
      {
        label: "Distance",
        text: "Not announced yet",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Cars on the grid",
        text: "25",
        wide: true,
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Tickets",
        text: "Three-day tickets from €95. Children 0–5 free.",
        wide: true,
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Distance from Barcelona",
        text: BARCELONA_CITY_DISTANCE_TEXT,
        wide: true
      },
      {
        label: "Official seller",
        text: "The circuit",
        sourceUrl: TICKETING_SITE
      }
    ],
    note: [
      link("Find tickets", TICKETING_SITE),
      " on the official IndyCar Barcelona site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: TICKETING_SITE,
    blocks: [
      {
        paragraphs: [
          "The schedule is provisional. The circuit's site lists the race from 6:00 PM CEST. IndyCar's schedule lists 11:00 AM ET (5:00 PM at the track), when Fox's coverage begins with an hour-long prerace show. Practice, qualifying and gate times, and the race distance, aren't published yet."
        ]
      },
      {
        days: [
          {
            date: "2027-07-16",
            dateText: "Friday, July 16",
            items: [{ text: "IndyCar free practice" }]
          },
          {
            date: "2027-07-17",
            dateText: "Saturday, July 17",
            items: [
              {
                text: "Qualifying, ending with the Fast Six, which decides pole"
              }
            ]
          },
          {
            date: "2027-07-18",
            dateText: "Sunday, July 18",
            items: [
              {
                time: "6:00 PM",
                text: "Pre-race ceremony. Race, a sunset race. The circuit's site lists it from 6:00 PM CEST (provisional). IndyCar's schedule lists the start at 11:00 AM ET (5:00 PM at the track), when Fox's coverage begins with an hour-long prerace show. Podium on the main straight."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          'Support races "will complement the sporting programme". The circuit hasn\'t said which series yet. Fan Zone, food and entertainment plans are not confirmed yet.'
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKETING_SITE,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, the circuit, through the official IndyCar Barcelona site. Tickets went on sale at 10:00 AM local time on December 1, 2026.",
          {
            lead: "Three-day tickets, Friday to Sunday.",
            text: "Each includes the public zones and their activities."
          }
        ]
      },
      {
        table: {
          columns: ["Zone", "From", "What the circuit says"],
          rows: [
            cells(
              "El Mirador | €95 | Grandstand and general admission. An elevated view of the circuit. Fan Zone activities."
            ),
            cells(
              "La Recta Principal | €115 | Start, pits and podium. A large covered grandstand. Fan Zone activities."
            ),
            cells(
              'L\'Estadi | €145 | The circuit calls it an "amphitheatre of emotions", with cars "just metres away". Music and food trucks.'
            )
          ]
        }
      },
      {
        list: {
          title: "Paddock Pass",
          items: [
            BARCELONA_PADDOCK_PASS_TEXT,
            "It gives access to the IndyCar paddock on the day shown on the pass.",
            "It needs a separate grandstand ticket. It isn't available with general admission."
          ]
        }
      },
      {
        list: {
          title: "Children",
          items: [
            "Children aged 0–5 are free.",
            "Discounts for ages 6–15, young people, over-65s, disability and companions: Not listed yet. The official page shows placeholders."
          ]
        }
      },
      {
        paragraphs: [
          { lead: "Contact:", text: "the circuit, +34 93 571 97 00." }
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: TICKETING_SITE,
    blocks: [
      {
        paragraphs: [
          "The circuit sells three zones. It hasn't published which grandstands sit in which zone, or a price for each one."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "El Mirador, from €95:",
              text: "an elevated view of the circuit, with grandstand and general admission."
            },
            {
              lead: "La Recta Principal, from €115:",
              text: "start, pits and podium. The large covered grandstand is here."
            },
            {
              lead: "L'Estadi, from €145:",
              text: "close to the cars, with music and food trucks."
            },
            {
              lead: "Àlex Palou grandstand:",
              text: "the circuit confirms a dedicated grandstand. Tickets go on sale later. Price: Not listed yet."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: the view and price for each grandstand, and which grandstands are in which zone."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: ACCESS_FR,
    blocks: [
      { paragraphs: ["The circuit's visitor rules say:"] },
      {
        list: {
          items: [
            "No glass, metal, ceramic or wooden containers.",
            "No plastic bottles or cartons over 1.5 litres, cap included.",
            "No alcohol. You can't bring it in or buy it. Soft drinks and 0.0 beer are sold inside.",
            "No knives, scissors or similar.",
            "No parasols with a spike or pointed top.",
            "No pets.",
            "No scooters, bikes or other personal mobility items.",
            "No flares or smoke canisters.",
            "No professional recording equipment or drones.",
            "No banners or flags that incite violence or terrorism, or that threaten, insult or harass people."
          ]
        }
      },
      {
        paragraphs: [
          "Bag size, coolers, chairs and ear defenders for the IndyCar weekend: Not listed yet."
        ]
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the circuit's own pages:"] },
      {
        tips: [
          {
            lead: "Plan for a late start.",
            text: 'The race is billed as a sunset race with "low light and less heat". July afternoons can be hot before then. The circuit hasn\'t published a weather forecast.',
            sourceLabel: "IndyCar Barcelona official site",
            sourceUrl: TICKETING_SITE,
            dated: CHECKED_ON
          },
          {
            lead: "Take the train.",
            text: "The R2 Nord line stops at Montmeló station. See Getting there below.",
            sourceLabel: "Circuit de Barcelona-Catalunya access page",
            sourceUrl: ACCESS_FR,
            dated: CHECKED_ON
          },
          {
            lead: "Don't bring alcohol.",
            text: "None can be brought in or bought.",
            sourceLabel: "Circuit de Barcelona-Catalunya access page",
            sourceUrl: ACCESS_FR,
            dated: CHECKED_ON
          },
          {
            lead: "Paddock Pass buyers:",
            text: "you need a grandstand ticket first.",
            sourceLabel: "IndyCar Barcelona official site",
            sourceUrl: TICKETING_SITE,
            dated: CHECKED_ON
          }
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar Grand Prix of Barcelona",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above. IndyCar hasn't raced at Barcelona yet, so these tips come from fans at F1 and MotoGP weekends at the same circuit. The series is named on each tip.",
    cards: [
      {
        title: "Where to sit: Tribuna A at Turn 2",
        text: 'A fan at the 2026 Spanish Grand Prix (F1) said, "We sat in Tribuna A at turn 2. Can see multiple turns and one of the few passing areas."',
        reports: [
          {
            label: "A fan on TripAdvisor, June 2026 (F1, 2026)",
            links: [
              link(
                "TripAdvisor",
                "https://www.tripadvisor.co.uk/ShowUserReviews-g1236025-d3237249-r1064411734-Circuit_de_Barcelona_Catalunya-Montmelo_Catalonia.html"
              )
            ]
          }
        ]
      },
      {
        title: "Getting there: the shuttle from Estacion del Norte",
        text: 'The same fan said, "The shuttle bus from Estacion del Norte was the best way to the track, dropping off about 10 minutes walk to Gate 4."',
        reports: [
          {
            label: "A fan on TripAdvisor, June 2026 (F1, 2026)",
            links: [
              link(
                "TripAdvisor",
                "https://www.tripadvisor.co.uk/ShowUserReviews-g1236025-d3237249-r1064411734-Circuit_de_Barcelona_Catalunya-Montmelo_Catalonia.html"
              )
            ]
          }
        ]
      },
      {
        title: "Shade: the covered main grandstand",
        text: 'A fan at the 2025 Catalan Grand Prix (MotoGP) wrote that a friend "advised me to book tickets for the ‘principal’ grandstand. The reason being that it was under cover & in the shade."',
        reports: [
          {
            label: "A fan on the UKGSer forum, September 2025 (MotoGP, 2025)",
            links: [
              link(
                "UKGSer",
                "https://www.ukgser.com/community/threads/barcelona-motogp-in-montmelo.494869/"
              )
            ]
          }
        ]
      },
      {
        title: "Getting there and getting away: walking, and the train home",
        text: 'A fan at the 2025 Spanish Grand Prix (F1) said, "As long as you’re physically able, you’ll likely save time by walking to the circuit, which takes about 30 minutes and passes through the town." The same fan said, "If you wait 2-3 hours after the race, there will be hardly any lines for the train at all."',
        reports: [
          {
            label:
              "A fan's reader report on GPDestinations, October 2025 (F1, 2025)",
            links: [
              link(
                "GPDestinations",
                "https://gpdestinations.com/readers-experiences-2025-spanish-grand-prix-in-barcelona/"
              )
            ]
          }
        ]
      },
      {
        title: "Food and drink",
        text: 'Another fan at the 2025 Spanish Grand Prix (F1) said, "Food and drink prices at the track were extortionate, and food was mediocre at best."',
        reports: [
          {
            label:
              "A fan's reader report on GPDestinations, October 2025 (F1, 2025)",
            links: [
              link(
                "GPDestinations",
                "https://gpdestinations.com/readers-experiences-2025-spanish-grand-prix-in-barcelona/"
              )
            ]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 4 fans on TripAdvisor, UKGSer and GPDestinations, September 2025 to June 2026, from F1 and MotoGP weekends. Last checked December 13, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race",
    sourceUrl: TICKETS_ON_SALE,
    blocks: [
      {
        paragraphs: [
          "There is no previous race. This is the first IndyCar Grand Prix of Barcelona.",
          "For context, the 2026 IndyCar season had eight different winners. Sixteen drivers and nine teams reached podiums, and there were more than 5,200 overtakes. Àlex Palou clinched the 2026 title, his fourth in a row."
        ]
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race in Barcelona?",
      answer:
        "The race weekend is July 16–18, 2027. The race is on Sunday, July 18, 2027."
    },
    {
      question: "What time does the race start?",
      answer:
        "From 6:00 PM at the track on Sunday, July 18, 2027, as the circuit's site lists it. The schedule is provisional, so the time can still change. IndyCar's schedule lists 11:00 AM ET (5:00 PM at the track), when Fox's coverage begins with an hour-long prerace show."
    },
    {
      question: "How much are tickets?",
      answer:
        "Three-day tickets start at €95 (El Mirador), €115 (La Recta Principal) and €145 (L'Estadi). Children aged 0–5 are free."
    },
    {
      question: "Is there a single-day ticket?",
      answer: "Only three-day tickets are priced so far."
    },
    {
      question: "How far is the circuit from Barcelona?",
      answer: `${BARCELONA_CITY_DISTANCE_TEXT}. See Getting there below.`
    },
    {
      question: "Can I bring alcohol?",
      answer:
        "No. The circuit's rules say none can be brought in or bought. Soft drinks and 0.0 beer are sold inside."
    },
    {
      question: "Can I get a Paddock Pass with general admission?",
      answer: "No. A Paddock Pass needs a separate grandstand ticket."
    },
    {
      question: "Is there a Palou grandstand?",
      answer: "Yes. Tickets for it go on sale later."
    },
    {
      question: "What is the lap record?",
      answer: "There isn't one. No IndyCar race has been held here before."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "IndyCar Barcelona",
        text: [source("official ticketing site", TICKETING_SITE)]
      },
      {
        publisher: "Circuit de Barcelona-Catalunya",
        text: [
          source(
            "IndyCar Series set to race at the Circuit de Barcelona-Catalunya in July 2027, October 23, 2026",
            RACE_ANNOUNCEMENT
          )
        ]
      },
      {
        publisher: "Circuit de Barcelona-Catalunya",
        text: [
          source(
            "The Circuit de Barcelona-Catalunya opens ticket sales for the IndyCar Grand Prix of Barcelona, December 1, 2026",
            TICKETS_ON_SALE
          )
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
          source("Barcelona event page", INDYCAR_EVENT),
          ", ",
          source(
            "Marquee event coming to Circuit de Barcelona-Catalunya in 2027, October 23, 2026",
            INDYCAR_MARQUEE
          ),
          " and ",
          source(
            "Barcelona is an ideal spot for IndyCar's latest international event, October 26, 2026",
            INDYCAR_FOLLOW_UP
          )
        ]
      },
      {
        publisher: "Circuit de Barcelona-Catalunya",
        text: [
          source("How to get to Montmeló", ACCESS_FR),
          " (in French), used for the visitor rules and for the circuit's official 32 km figure from Barcelona"
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Circuit de Barcelona-Catalunya" },
      {
        label: "Where",
        text: "Montmeló, northeast of Barcelona, Spain",
        wide: true,
        sourceUrl: RACE_ANNOUNCEMENT
      },
      { label: "Opened", text: "1991", sourceUrl: INDYCAR_EVENT },
      {
        label: "Length",
        text: "2.9 miles (4.657 km)",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Operated by",
        text: "Fira Circuit",
        sourceUrl: RACE_ANNOUNCEMENT
      },
      {
        label: "Race in 2027",
        text: "IndyCar Grand Prix of Barcelona, July 16–18",
        wide: true,
        sourceUrl: TICKETING_SITE
      },
      {
        label: "Distance from Barcelona",
        text: BARCELONA_CITY_DISTANCE_TEXT,
        wide: true
      },
      {
        label: "Nearest airport",
        text: "Josep Tarradellas Barcelona-El Prat Airport (BCN), about 28 miles (44.9 km)",
        wide: true
      },
      {
        label: "Nearest station",
        text: "Montmeló station",
        sourceUrl: ACCESS_FR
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
              text: "2.9 miles (4.657 km), as published by IndyCar."
            },
            { lead: "Opened:", text: "1991." },
            {
              lead: "Layout:",
              text: 'IndyCar says it "combines long straights, sweeping turns, and tight technical sections". The circuit says drivers will face "corners of varying speeds, heavy braking points and overtaking opportunities".'
            },
            { lead: "Cars:", text: "25 on the grid." },
            { lead: "Race distance:", text: "Not announced yet." },
            {
              lead: "Lap record:",
              text: "None for IndyCar. No IndyCar race has been held here before."
            },
            {
              lead: "Track map:",
              text: [
                link("IndyCar's official track map", TRACK_MAP),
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
    sourceUrl: ACCESS_FR,
    blocks: [
      {
        paragraphs: [
          `The circuit is ${cityDistance(BARCELONA_CITY_DISTANCE_TEXT)} from Barcelona. IndyCar's site says 25 km. The circuit's official access page says 32 km. A map route from the city centre is 27.7 km, about 28 minutes by car in free-flowing traffic.`
        ]
      },
      {
        list: {
          title: "Airports",
          items: [
            {
              lead: "Josep Tarradellas Barcelona-El Prat Airport (BCN):",
              text: "about 28 miles (44.9 km) from the circuit, about 40 minutes by road via the AP-7. The Montmeló town council gives the 40 minutes."
            },
            {
              lead: "Girona-Costa Brava Airport (GRO):",
              text: "about 46 miles (73.6 km), about 57 minutes by car."
            },
            "IndyCar's site names both as the airports connected to the race."
          ]
        }
      },
      {
        list: {
          title: "Train",
          items: [
            "Take Rodalies line R2 Nord (airport, Barcelona, Granollers Centre, Maçanet-Massanes) to Montmeló station.",
            "From Girona, take R11 and change at Granollers Centre for the R2 or R8.",
            "The AVE high-speed train runs between Figueres Vilafant, Girona and Barcelona Sants. Girona to Sants takes about 38 minutes."
          ]
        }
      },
      {
        list: {
          title: "Bus",
          items: [
            "Sagalés line 428 runs Montornès, Montmeló and Granollers.",
            "Night bus N72 runs to and from Barcelona and stops at Montmeló station.",
            "The circuit's access page lists two walking stops on Sagalés line 428, each about a 10-minute walk from the circuit. Verneda del Congost–Rec Molinar serves riders coming from Montmeló, and Can Cabanyes–Can Gordi serves riders coming from Granollers."
          ]
        }
      },
      {
        list: {
          title: "Car",
          items: [
            "Take the C-17 (exit Montmeló) or the AP-7 (exits 13, 14 and 15). Exits 14 and 15 join the C-17."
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
    sourceUrl: F1_MOBILITY_PLAN_2026,
    blocks: [
      {
        paragraphs: [
          "The circuit hasn't published its 2027 mobility plan. For reference, this is what it ran for the 2026 Formula 1 weekend. It isn't a promise for 2027."
        ]
      },
      {
        list: {
          items: [
            "Extra Rodalies trains every 10–15 minutes at peak on R2 Nord and R11. In 2026 that meant up to 470 trains and 200,000 extra seats over the three days.",
            "A free circuit bus from Montmeló station (near Gate 6) and from Parets (near Gate 7), from 8:00 AM Friday to Sunday. In 2026 the Montmeló stop was near Gate 6, on Calle Can Esteve. The Parets bus ran from Av. Josep Tarradellas at Calle Ramón y Cajal to a stop on Calle Impremta near Gate 7.",
            "Paid Sagalés coaches to Gate 3 from Barcelona Estació del Nord (C/ Alí Bei 80, next to Arc de Triomf, from 7:45 AM) and from Lloret de Mar on Saturday and Sunday. In 2026 you booked at sagales.com.",
            "Spectator parking, booked online in advance. In 2026, without it you could not drive up to the circuit perimeter. Motorbikes parked free, in H1 and the spectator car park.",
            "In 2026, taxi ranks were near Gate 1 (West) and Gate 3 (East). Only the Gate 3 rank operated when you left."
          ]
        }
      },
      {
        paragraphs: [
          "For 2027: trains, shuttles, parking and prices are not listed yet."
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
          "Pick an area, then check how you'll get to the circuit. Distances are by road, from a map, in free-flowing traffic."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Barcelona centre (Arc de Triomf and Estació del Nord):",
              text: "about 17 miles (27.7 km), about 28 minutes by car. Trains and coaches to the circuit leave from here."
            },
            {
              lead: "Montmeló:",
              text: "about 3.0 miles (4.9 km), about 9 minutes by car. The circuit's access page lists bus stops within walking distance."
            },
            {
              lead: "Granollers:",
              text: "about 4.0 miles (6.4 km), about 12 minutes by car. It also has bus stops within walking distance."
            },
            {
              lead: "Lloret de Mar:",
              text: "about 43 miles (69 km), about 55 minutes by car. A coach ran from here for the 2026 Formula 1 weekend."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Hotel names, rates and availability: not listed yet. The circuit has no official accommodation list for the IndyCar race."
        ]
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    blocks: [{ paragraphs: ["Zones and prices are on the race page above."] }]
  },
  faq: [
    {
      question: "How far is the circuit from Barcelona?",
      answer: `${BARCELONA_CITY_DISTANCE_TEXT}.`
    },
    {
      question: "How do I get there by train?",
      answer: "Take Rodalies R2 Nord to Montmeló station."
    },
    {
      question: "How far is Barcelona airport?",
      answer: "About 28 miles (44.9 km), about 40 minutes by road."
    },
    {
      question: "Is there a lap record?",
      answer:
        "There isn't one for IndyCar. This is the first IndyCar race at the circuit."
    },
    {
      question: "Can I walk from Montmeló?",
      answer:
        "The circuit's access page lists two walking stops on Sagalés line 428, each about a 10-minute walk from the circuit: Verneda del Congost–Rec Molinar, for riders coming from Montmeló, and Can Cabanyes–Can Gordi, for riders coming from Granollers. It doesn't give a walking time from Montmeló station or from the night bus."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "IndyCar Barcelona",
        text: [source("official ticketing site", TICKETING_SITE)]
      },
      {
        publisher: "IndyCar",
        text: [source("Barcelona event page", INDYCAR_EVENT)]
      },
      {
        publisher: "Circuit de Barcelona-Catalunya",
        text: [
          source("How to get to Montmeló", ACCESS_FR),
          " (in French). The circuit's official figure for the distance from Barcelona is 32 km."
        ]
      },
      {
        publisher: "Circuit de Barcelona-Catalunya",
        text: [
          source("Cómo llegar", ACCESS_ES),
          " (in Spanish) and ",
          source("Com arribar", ACCESS_CA),
          " (in Catalan). These pages, with the French access page, are the source for the 10-minute walk from the two line 428 stops."
        ]
      },
      {
        publisher: "Circuit de Barcelona-Catalunya",
        text: [source("Formula 1 mobility plan, 2026", F1_MOBILITY_PLAN_2026)]
      },
      {
        publisher: "Ajuntament de Montmeló",
        text: [source("How to get here", MONTMELO_COUNCIL)]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const START_TIME = {
  text: factText(RACE_PAGE.atAGlance, "Race start"),
  provisional: true
}

/** The Paddock Pass price, read from its editable line. */
const PADDOCK_PASS_PRICE = priceRange(BARCELONA_PADDOCK_PASS_TEXT).low

const stayArea = (name: string, distanceKm: number, note: string) => ({
  name,
  distanceKm,
  note
})

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "EUR",
    laps: null,
    distanceKm: null,
    startTime: START_TIME,
    scheduleProvisional: true,
    lowestPrice: { amount: 95, currency: "EUR", blankReason: null }
  },
  heroDateText: "July 16–18, 2027",
  placeText: "Montmeló, northeast of Barcelona, Spain",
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
      value: "July 16–18, 2027",
      meta: "Friday to Sunday"
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Road course, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`,
      meta: `Opened ${factText(CIRCUIT_GUIDE.atAGlance, "Opened")}`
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
      value: "Barcelona-El Prat (BCN)",
      meta: "About 28 miles (44.9 km)"
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "€95",
      meta: "Three-day tickets, El Mirador"
    },
    {
      icon: "users",
      label: "Children",
      value: "Ages 0–5 free",
      meta: "Discounts for ages 6–15, young people, over-65s, disability and companions: Not listed yet."
    },
    {
      icon: "flag",
      label: "Cars on the grid",
      value: factText(RACE_PAGE.atAGlance, "Cars on the grid")
    }
  ],
  tileRowLabels: [
    "Race weekend",
    "Race day",
    "Race start",
    "Distance",
    "Tickets",
    "Cars on the grid"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "El Mirador",
      covers: passFor("2027-07-16", "2027-07-18"),
      price: 95,
      from: true,
      unit: "three days",
      summary:
        "Grandstand and general admission. An elevated view of the circuit.",
      includes: [{ included: true, text: "Fan Zone activities." }]
    },
    {
      title: "La Recta Principal",
      covers: passFor("2027-07-16", "2027-07-18"),
      price: 115,
      from: true,
      unit: "three days",
      summary: "Start, pits and podium. A large covered grandstand.",
      includes: [{ included: true, text: "Fan Zone activities." }],
      featured: true
    },
    {
      title: "L'Estadi",
      covers: passFor("2027-07-16", "2027-07-18"),
      price: 145,
      from: true,
      unit: "three days",
      summary:
        'The circuit calls it an "amphitheatre of emotions", with cars "just metres away".',
      includes: [{ included: true, text: "Music and food trucks." }]
    },
    {
      title: "Paddock Pass",
      covers: unknownCoverage,
      price: PADDOCK_PASS_PRICE,
      from: true,
      summary: "Access to the IndyCar paddock on the day shown on the pass.",
      includes: [
        { included: false, text: "It needs a separate grandstand ticket." },
        { included: false, text: "It isn't available with general admission." }
      ],
      foot: BARCELONA_PADDOCK_PASS_TEXT
    }
  ],
  sellerCta: "Buy from the circuit",
  seating: {
    pick: "view",
    zones: [
      { id: "main", label: "Main straight", note: "Start, pits and podium" },
      { id: "t1", label: "Turn 1", note: "The braking zone" },
      { id: "last", label: "Final corners", note: "The run to the straight" }
    ],
    stands: [],
    mapNote:
      "Highlights show what each view looks onto, not where the stands are."
  },
  mapKey: [
    { title: "Montmeló station", text: "Rodalies line R2 Nord." },
    {
      title: "Granollers Centre station",
      text: "From Girona, take R11 and change at Granollers Centre for the R2 or R8."
    }
  ],
  airports: [
    {
      code: "BCN",
      name: "Josep Tarradellas Barcelona-El Prat Airport",
      distanceKm: 44.9,
      notes: [
        "About 40 minutes by road via the AP-7. The Montmeló town council gives the 40 minutes."
      ]
    },
    {
      code: "GRO",
      name: "Girona-Costa Brava Airport",
      distanceKm: 73.6,
      notes: [
        "About 57 minutes by car.",
        "IndyCar's site names both as the airports connected to the race."
      ]
    }
  ],
  stayAreas: [
    stayArea(
      "Montmeló",
      4.9,
      "About 9 minutes by car. The circuit's access page lists bus stops within walking distance."
    ),
    stayArea(
      "Granollers",
      6.4,
      "About 12 minutes by car. It also has bus stops within walking distance."
    ),
    stayArea(
      "Barcelona centre (Arc de Triomf and Estació del Nord)",
      27.7,
      "About 28 minutes by car. Trains and coaches to the circuit leave from here."
    ),
    stayArea(
      "Lloret de Mar",
      69,
      "About 55 minutes by car. A coach ran from here for the 2026 Formula 1 weekend."
    )
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "train", "Train"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "bus", "Bus"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "Car"),
    {
      id: "race-weekend",
      icon: "bus",
      title: CIRCUIT_GUIDE.gettingAround.title,
      intro: String(paragraphsOf(CIRCUIT_GUIDE.gettingAround)[0]),
      items: CIRCUIT_GUIDE.gettingAround.blocks.flatMap(block =>
        "list" in block ? block.list.items : []
      ),
      sourceUrl: CIRCUIT_GUIDE.gettingAround.sourceUrl
    }
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround).slice(1),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1)
  ]
}

export const CIRCUIT_DE_BARCELONA_CATALUNYA: IndyCarVenue = {
  slug: "circuit-de-barcelona-catalunya",
  name: "Circuit de Barcelona-Catalunya",
  status: "built",
  eventName: BARCELONA_2027_DISPLAY_TITLE,
  weekend: { start: "2027-07-16", end: "2027-07-18" },
  raceDays: ["2027-07-18"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
