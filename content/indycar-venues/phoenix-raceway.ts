import { onDay, passFor } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, priceRange, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarFanBlock,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarStandRow,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Phoenix Raceway: the 2027 IndyCar race page, then the circuit's IndyCar
 * guide. Prices and what is on sale are as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const pr = (path: string) => `https://www.phoenixraceway.com${path}`

const SPRING_WEEKEND = pr("/events/spring-cup-race/")
const INDYCAR_PAGE = pr("/ntt-indy-car-series/")
const SPECIAL_OFFERS = pr("/special-offers-spring/")
const FAMILY = pr("/family/")
const FAQS = pr("/faqs/")
const PARKING = pr("/parkingdirections/")
const ABOUT = pr("/about-phoenix-raceway/")
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/Phoenix"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const TITLE_SPONSOR =
  "https://www.indycar.com/news/2026/12/12-02-phoenix-wurth250"
const WURTH_TITLE_NEWS =
  "https://www.phoenixraceway.com/news/2026/12/04/wurth-named-title-sponsor-of-ntt-indycar-series-race-at-phoenix-raceway/"
const RACE_REPORT =
  "https://www.indycar.com/news/2026/03/03-07-nics-race-phoenix"
const TRACKSIDEONLINE_2018 =
  "https://www.tracksideonline.com/2018/04/19/tso-tdzs-view-from-the-stands-phoenix-and-long-beach/"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** The race title as the race page shows it. */
export const PHOENIX_2027_DISPLAY_TITLE = "IndyCar Phoenix 2027"

/** The official name of the 2027 race, as its page shows it. No series prefix. */
export const PHOENIX_2027_OFFICIAL_NAME = "Würth 250"

/** The last day of the two-day ticket holiday offer. */
export const PHOENIX_OFFER_ENDS = "January 4, 2027"

/** The two-day ticket price line of the Prices list. */
export const PHOENIX_TWO_DAY_OFFER_TEXT = `from US$89, a holiday offer until ${PHOENIX_OFFER_ENDS}`

/** The soft-sided cooler line of What to bring and the FAQ. */
export const PHOENIX_COOLER_TEXT =
  "One soft-sided cooler per person, up to 36 × 36 × 36 cm (14 × 14 × 14 inches). Hard and foam coolers are not allowed in the grandstands."

/** The support series that races on the same day as IndyCar. */
const SATURDAY_SUPPORT_RACE = "O'Reilly Auto Parts Series race"

const reddit = (thread: string, comment: string) =>
  `https://www.reddit.com/r/INDYCAR/comments/${thread}/comment/${comment}/`

/** The "What fans say" block of the Phoenix race page. */
export const PHOENIX_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "A 2018 IndyCar visit",
      text: 'A report from the 2018 IndyCar race, published in April 2018, described the weekend as it was then. The oval has been reconfigured since, so these notes are not a guide to the 2027 seats or paddock. The author wrote, "while our grandstand seats in Turn 1 weren\'t much more than $50 apiece, and you could see almost the whole track, a single paddock pass ran you $50 exactly. With the redemption pickup point at Turn 4, prior to the infield tunnel, not outside of Turns 1 and 2, where most of the tens of thousands of fans would be sitting, you have a problem." They also wrote, "Phoenix, like some other ovals, remains a tough sell for fans with the quieter on-track schedule compared to the flat-out, nonstop schedules you get at most road and street courses."',
      reports: [
        {
          label: "Fan report · April 2018",
          links: [link("TrackSideOnline", TRACKSIDEONLINE_2018)]
        }
      ]
    },
    {
      title: "The infield on race day",
      text: 'A comment after the 2026 race said, "I was there today and saw a few Indy merch trucks just inside the raceway gates (between 3 and 4) where haulers are set up. We saw McLaren & Penske trucks as well as general Indy merch on a separate truck." It also said, "For the infield experience, I didn\'t see any Indycar garages for viewing but noticed a couple manned gates that required credentials to enter which I assume gets you to the Indy side. But we were able to walk close to the pit areas for many of the drivers, separated by a fence." Another comment that weekend was, "There were IndyCar merch trailers in the fan zone. Where the paddock is at Phoenix, it is not viewable from the infield fan zone area".',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [
            link("r/INDYCAR", reddit("1rmzxs1", "o93brwl")),
            link("r/INDYCAR", reddit("1rmzxs1", "o93asio"))
          ]
        }
      ]
    },
    {
      title: "Shade, and ticket prices fans reported",
      text: 'A comment in September 2025 said, "It’s good that you got the shaded seats too." And: "Honestly, one of the reasons I don’t go to as many races or baseball games is baking in the sun all day. I wish more race venues were set up with covered seating." Another comment that month, about a ticket purchase, said, "Holy crap $135 total for two races!! I commented the other day hey at least it\'ll be cheap and I was right.. We just bought two tickets at the start finish line all the way near the top For just 90 bucks!!!" Those were the prices that fan reported in September 2025, not the current listing.',
      reports: [
        {
          label: "Fan report · September 2025",
          links: [
            link("r/INDYCAR", reddit("1nntkqv", "nfpk9h2")),
            link("r/INDYCAR", reddit("1nntkqv", "nfn65oa"))
          ]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 5 fans on TrackSideOnline and r/INDYCAR, April 2018 to March 2026. Last checked December 7, 2026."
}

const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
) => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

const PARKING_LABEL = "Phoenix Raceway parking and directions"
const FAQS_LABEL = "Phoenix Raceway FAQs"

const RACE_PAGE: IndyCarRacePage = {
  title: PHOENIX_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale. Race starts 7:00 PM at the track (9:00 PM ET) on Saturday, March 13, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          `IndyCar is back at Phoenix Raceway on Saturday, March 13, 2027. It is round 2 of the 18-race 2027 season, on a one-mile oval in Avondale, Arizona. The race is part of a NASCAR weekend, so a Saturday ticket covers both the IndyCar race and the ${SATURDAY_SUPPORT_RACE}.`,
          "IndyCar returned here in 2026 for the first time since 2018. Josef Newgarden won that race, as he did in 2018."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar race at Phoenix. Round 2 of 18.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Official name",
        text: PHOENIX_2027_OFFICIAL_NAME,
        wide: true,
        sourceUrl: TITLE_SPONSOR
      },
      {
        label: "Circuit",
        text: "Phoenix Raceway, Avondale, Arizona",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race weekend",
        text: "Friday, March 12 to Sunday, March 14, 2027 (a NASCAR weekend)",
        wide: true,
        sourceUrl: SPRING_WEEKEND
      },
      {
        label: "Race day",
        text: "Saturday, March 13, 2027",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race start",
        text: "7:00 PM at the track (9:00 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not announced yet. The 2026 race was 250 laps.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Track",
        text: "1 mile (1.6 km) oval",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Two-day ticket",
        text: `From US$89 (Saturday and Sunday). A holiday offer until ${PHOENIX_OFFER_ENDS}.`,
        wide: true,
        sourceUrl: SPECIAL_OFFERS
      },
      {
        label: "Single-day Saturday ticket",
        text: "Not listed yet",
        wide: true
      },
      { label: "Official seller", text: "The track", sourceUrl: SPRING_WEEKEND }
    ],
    note: [
      link("Find tickets", SPRING_WEEKEND),
      " on the official Phoenix Raceway page (opens in a new tab)."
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
            date: "2027-02-23",
            dateText: "Tuesday, February 23, 2027",
            items: [
              {
                text: "Unser Open Test, rookie running, 1:00 PM–5:00 PM local time (Mountain Standard Time)."
              }
            ]
          },
          {
            date: "2027-02-24",
            dateText: "Wednesday, February 24, 2027",
            items: [
              {
                text: "Unser Open Test, all cars, 12:00 PM–4:00 PM and 6:00 PM–9:00 PM local time. Public access is not yet announced."
              }
            ]
          },
          {
            date: "2027-03-12",
            dateText: "Friday, March 12",
            items: [{ text: "ARCA race." }]
          },
          {
            date: "2027-03-13",
            dateText: "Saturday, March 13",
            items: [
              {
                time: "7:00 PM",
                text: "Race. IndyCar's schedule lists the start at 9:00 PM ET, which is 7:00 PM at the track."
              },
              { text: `${SATURDAY_SUPPORT_RACE}. Time: Not listed yet.` }
            ]
          },
          {
            date: "2027-03-14",
            dateText: "Sunday, March 14",
            items: [
              { text: "NASCAR Cup race. Not part of the IndyCar race day." }
            ]
          }
        ]
      },
      {
        paragraphs: [
          [
            "Check the ",
            link("official announcement", WURTH_TITLE_NEWS),
            " for the Unser Open Test."
          ]
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: SPRING_WEEKEND,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, the track, through its official page."
        ]
      },
      {
        paragraphs: [
          {
            lead: "Saturday ticket.",
            text: `It covers the IndyCar race and the ${SATURDAY_SUPPORT_RACE}. The track also sells a two-day ticket (Saturday and the Sunday Cup race) and Sunday-only tickets.`
          }
        ]
      },
      {
        list: {
          title: "Prices",
          items: [
            { lead: "Two-day ticket:", text: PHOENIX_TWO_DAY_OFFER_TEXT },
            {
              lead: "Single-day Saturday ticket and per-section prices:",
              text: "Not listed yet."
            }
          ]
        }
      },
      {
        list: {
          title: "Families and discounts",
          items: [
            "Youth 17 and under are free in sections 155–165 on Saturday, March 13, 2027, with an adult ticket purchase.",
            "Youth tickets from US$10 in select seats, with an adult.",
            "GOVX: 20% off select tickets for military, first responders, educators and healthcare workers."
          ]
        }
      },
      {
        list: {
          title: "Add-on",
          items: [
            {
              lead: "Infield Experience:",
              text: "an add-on that needs a daily admission ticket. It does not include IndyCar paddock access."
            }
          ]
        }
      },
      {
        paragraphs: [
          {
            lead: "Camping:",
            text: "on-site camping is available (Dunes, Trails and Flats). Prices aren't published online. You can ring the track on 866-408-7223."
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
          "The track's grandstand map and per-section prices aren't available from the official pages yet."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Reserved grandstands:",
              text: "the sections are numbered in the 100s."
            },
            {
              lead: "Hillside (lawn) admission:",
              text: "Sunday only. It is not an option on IndyCar race day."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: grandstand names, the view from each section and per-section prices."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: FAQS,
    blocks: [
      { paragraphs: ["From the track's FAQs:"] },
      {
        list: {
          items: [
            "Bags up to 46 × 46 × 36 cm (18 × 18 × 14 inches), two per person.",
            PHOENIX_COOLER_TEXT,
            "Sealed food and non-alcoholic drinks only. No alcohol and no glass.",
            "An empty insulated cup up to 64 oz (1.9 litres).",
            "Seat cushions without metal. No collapsible chairs in the grandstands.",
            "No tripods, drones or selfie sticks.",
            "Sunscreen is allowed.",
            "The track is cashless. Tickets are digital and can be opened in your account or in the NASCAR Tracks App."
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
          "From the track's FAQs, parking page and spring weekend page:"
        ]
      },
      {
        tips: [
          tip(
            "Arrive early",
            "for the best parking. The parking page says availability varies by event, and to arrive early for the best options in the free and paid lots. How early to arrive for the IndyCar race: Not listed yet.",
            PARKING_LABEL,
            PARKING
          ),
          tip(
            "You can rent a scanner.",
            "It is listed on the track's spring weekend page.",
            "Phoenix Raceway spring weekend page",
            SPRING_WEEKEND
          ),
          tip(
            "Tickets are digital.",
            "Open them in your account or in the NASCAR Tracks App.",
            FAQS_LABEL,
            FAQS
          ),
          tip(
            "Non-emergency help:",
            "call 623-772-2027, or text 627227 starting with PHXFAN.",
            FAQS_LABEL,
            FAQS
          ),
          tip(
            "Parking:",
            "general parking is free (see Getting there below). Parking prices for paid lots: Not listed yet.",
            PARKING_LABEL,
            PARKING
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar Phoenix",
    ...PHOENIX_FAN_BLOCK_TEXT
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT,
    blocks: [
      {
        paragraphs: [
          "The Good Ranchers 250 was on Saturday, March 7, 2026. It was 250 laps. It was IndyCar's first race at Phoenix since 2018."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Josef Newgarden (Penske). He started second and won by 1.7937 seconds."
            },
            {
              lead: "Next:",
              text: "Kyle Kirkwood was second, David Malukas third (he took the pole), Pato O'Ward fourth and Marcus Armstrong fifth."
            },
            {
              lead: "Palou:",
              text: "he finished 24th after contact, having completed 21 laps."
            },
            {
              lead: "Passing:",
              text: "565 on-track passes, a record for IndyCar at the track."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Phoenix?",
      answer: "Saturday, March 13, 2027. It is round 2 of the 18-race season."
    },
    {
      question: "What time does the race start?",
      answer:
        "7:00 PM at the track on Saturday, March 13, 2027 (9:00 PM ET), as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "Does a Saturday ticket cover both races?",
      answer: `Yes. A Saturday ticket covers the IndyCar race and the ${SATURDAY_SUPPORT_RACE}.`
    },
    {
      question: "How much are tickets?",
      answer: `Two-day tickets start at US$89 as a holiday offer until ${PHOENIX_OFFER_ENDS}. The single-day Saturday price is not listed yet.`
    },
    {
      question: "Can children get in free?",
      answer:
        "Youth 17 and under are free in sections 155–165 on Saturday, March 13, 2027, with an adult ticket purchase. Youth tickets start at US$10 in select seats."
    },
    {
      question: "Can I sit on the hillside?",
      answer: "Not on Saturday. Hillside admission is Sunday only."
    },
    { question: "Can I bring a cooler?", answer: PHOENIX_COOLER_TEXT },
    {
      question: "Can I bring alcohol?",
      answer: "No. Only sealed food and non-alcoholic drinks."
    },
    {
      question: "Can I camp?",
      answer:
        "Yes. On-site camping is available. Prices aren't published online."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Phoenix Raceway",
        text: [
          source("Spring Cup race weekend", SPRING_WEEKEND),
          ", ",
          source("IndyCar page", INDYCAR_PAGE),
          ", ",
          source("special offers", SPECIAL_OFFERS),
          ", ",
          source("family", FAMILY),
          ", ",
          source("FAQs", FAQS),
          ", ",
          source("parking and directions", PARKING),
          " and ",
          source("Würth title sponsor news, December 4, 2026", WURTH_TITLE_NEWS)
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
          source("Phoenix 2027 event page", INDYCAR_EVENT),
          ", ",
          source("Würth named title sponsor, December 2, 2026", TITLE_SPONSOR),
          " and ",
          source("2026 race report", RACE_REPORT)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Phoenix Raceway" },
      {
        label: "Where",
        text: "Avondale, Arizona, USA, about 6 miles (10 km) south of I-10. Venue address: 7602 Jimmie Johnson Dr., Avondale, AZ 85323",
        wide: true
      },
      {
        label: "Type",
        text: "One-mile oval, asphalt",
        wide: true,
        sourceUrl: ABOUT
      },
      { label: "Length", text: "1 mile (1.6 km)", sourceUrl: INDYCAR_EVENT },
      { label: "Banking", text: "0 to 11 degrees", sourceUrl: ABOUT },
      { label: "Opened", text: "1964", sourceUrl: ABOUT },
      {
        label: "Race in 2027",
        text: "IndyCar race at Phoenix, Saturday, March 13",
        wide: true,
        sourceUrl: INDYCAR_PAGE
      },
      {
        label: "Parking",
        text: "Free general parking, with a tram",
        wide: true,
        sourceUrl: PARKING
      },
      {
        label: "Camping",
        text: "On site (Dunes, Trails and Flats)",
        wide: true
      }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    sourceUrl: ABOUT,
    blocks: [
      {
        list: {
          items: [
            { lead: "Length:", text: "a one-mile (1.6 km) oval, asphalt." },
            { lead: "Banking:", text: "0 to 11 degrees." },
            { lead: "Opened:", text: "1964." },
            {
              lead: "Record:",
              text: "the track describes Arie Luyendyk's 1996 qualifying lap of 183.599 mph (295.5 km/h) as a one-lap world record on a true one-mile oval."
            },
            {
              lead: "IndyCar race:",
              text: "250 laps in 2026. The 2027 distance: Not announced yet."
            },
            {
              lead: "IndyCar at this track:",
              text: "the 2026 race was the first since 2018. A record 565 on-track passes were made."
            }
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
      { paragraphs: ["The track is about 6 miles (10 km) south of I-10."] },
      {
        list: {
          title: "Car",
          items: [
            {
              lead: "General admission parking:",
              text: "take Loop 202 exit 76 (Buckeye Road). From I-10 westbound, exits 126 (Estrella Parkway) and 128 (Litchfield) also lead to general parking."
            },
            {
              lead: "Parking pass holders and accessible parking:",
              text: "take Loop 202 exit 73 (Broadway)."
            },
            {
              lead: "Traffic and routes:",
              text: "for live traffic, check az511.com. The track publishes a map of parking, tram, camping and shuttle routes for each season."
            }
          ]
        }
      },
      {
        list: {
          title: "Parking",
          items: [
            {
              lead: "Free general parking:",
              text: "Entries J, K, L and M, with a tram from Cotton Lane and Harvick Lane."
            },
            {
              lead: "Paid parking:",
              text: "Preferred (Entry G), Premium and Curve (Entry E), El Mirage Road (Entry F) and motorcycles (Entry I). Prices: Not listed yet."
            },
            { lead: "Rideshare and taxi:", text: "drop-off at Entry E." }
          ]
        }
      },
      {
        list: {
          title: "Airports",
          items: [
            {
              lead: "Phoenix Sky Harbor International Airport (PHX):",
              text: [
                "the nearest airport (",
                link("skyharbor.com", "https://www.skyharbor.com/"),
                "). Hire a car or take a rideshare along I-10 West to Exit 131 (Avondale Blvd), then head south for about 6 miles (10 km)."
              ]
            },
            {
              lead: "Phoenix-Mesa Gateway Airport (AZA):",
              text: "by hire car."
            }
          ]
        }
      },
      {
        paragraphs: [
          { lead: "Public transport to the track:", text: "Not listed yet." }
        ]
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: PARKING,
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Tram:",
              text: "the free general parking lots have a tram from Cotton Lane and Harvick Lane."
            },
            { lead: "Rideshare and taxi:", text: "drop-off is at Entry E." },
            {
              lead: "The 2027 plan:",
              text: "gate times, tram hours and parking prices for race weekend are Not listed yet."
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
          "The track's site has no official hotel list, and drive times to the track aren't listed."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "On site:",
              text: "camping in the Dunes, Trails and Flats areas. Prices aren't published online. You can ring the track on 866-408-7223."
            },
            {
              lead: "Avondale and Goodyear:",
              text: "the West Valley cities next to the track, around I-10 Exit 131."
            },
            { lead: "Downtown Phoenix:", text: "along I-10 West." }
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
        paragraphs: ["Sections and admission types are on the race page above."]
      }
    ]
  },
  faq: [
    {
      question: "How far is the track from I-10?",
      answer: "About 6 miles (10 km) south of I-10."
    },
    {
      question: "Is parking free?",
      answer:
        "General parking is free at Entries J, K, L and M, with a tram. Paid lots are at other entries. Their prices are not listed yet."
    },
    { question: "Where do rideshares drop off?", answer: "At Entry E." },
    { question: "How long is the oval?", answer: "1 mile (1.6 km)." },
    { question: "When did the track open?", answer: "1964." },
    {
      question: "Can I camp at the track?",
      answer:
        "Yes. On-site camping is available in the Dunes, Trails and Flats areas."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Phoenix Raceway",
        text: [
          source("About Phoenix Raceway", ABOUT),
          ", ",
          source("parking and directions", PARKING),
          " and ",
          source("FAQs", FAQS)
        ]
      },
      {
        publisher: "IndyCar",
        text: [source("Phoenix 2027 event page", INDYCAR_EVENT)]
      },
      {
        publisher: "Phoenix Sky Harbor International Airport",
        text: [
          source(
            "Sky Harbor International Airport",
            "https://www.skyharbor.com/"
          )
        ]
      }
    ]
  }
}

const RACE_START = `Race start: ${factText(RACE_PAGE.atAGlance, "Race start")}`

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: true,
    lowestPrice: { amount: 89, currency: "USD", blankReason: null }
  },
  heroDateText: "March 12–14, 2027",
  placeText: "Avondale, Arizona, USA",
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
      value: "March 12–14, 2027",
      meta: "A NASCAR weekend"
    },
    {
      icon: "gauge",
      label: "Track",
      value: factText(RACE_PAGE.atAGlance, "Track"),
      meta: `Banking ${factText(CIRCUIT_GUIDE.atAGlance, "Banking")}`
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
      value: "Phoenix Sky Harbor International Airport (PHX)"
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "US$89 two-day ticket",
      meta: `Saturday and Sunday. A holiday offer until ${PHOENIX_OFFER_ENDS}.`
    },
    {
      icon: "users",
      label: "Children",
      value: "Youth 17 and under free",
      meta: "In sections 155–165 on Saturday, March 13, 2027, with an adult ticket purchase. Youth tickets from US$10 in select seats, with an adult."
    },
    {
      icon: "parking",
      label: "Parking",
      value: factText(CIRCUIT_GUIDE.atAGlance, "Parking")
    }
  ],
  tileRowLabels: [
    "Race weekend",
    "Race day",
    "Race start",
    "Distance",
    "Track",
    "Two-day ticket"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Type"),
  priceCards: [
    {
      title: "Two-day ticket, Saturday and Sunday",
      covers: passFor("2027-03-13", "2027-03-14"),
      price: 89,
      from: true,
      unit: "two days",
      summary: `A holiday offer until ${PHOENIX_OFFER_ENDS}.`,
      includes: [
        {
          included: true,
          text: `Saturday: IndyCar race and ${SATURDAY_SUPPORT_RACE}.`
        },
        { included: true, text: "Sunday: NASCAR Cup race." }
      ],
      featured: true
    },
    {
      title: "Saturday ticket",
      covers: onDay("2027-03-13"),
      price: null,
      blankReason: "not_on_sale",
      summary: `It covers the IndyCar race and the ${SATURDAY_SUPPORT_RACE}.`,
      includes: []
    }
  ],
  sellerCta: "Buy from the track",
  seating: null,
  mapKey: [],
  airports: [
    {
      code: "PHX",
      name: "Phoenix Sky Harbor International Airport",
      distanceKm: null,
      notes: [
        "Hire a car or take a rideshare along I-10 West to Exit 131 (Avondale Blvd), then head south for about 6 miles (10 km)."
      ]
    },
    {
      code: "AZA",
      name: "Phoenix-Mesa Gateway Airport",
      distanceKm: null,
      notes: ["By hire car."]
    }
  ],
  stayAreas: [
    {
      name: "On site",
      distanceKm: null,
      note: "Camping in the Dunes, Trails and Flats areas. Prices aren't published online. You can ring the track on 866-408-7223."
    },
    {
      name: "Avondale and Goodyear",
      distanceKm: null,
      note: "The West Valley cities next to the track, around I-10 Exit 131."
    },
    { name: "Downtown Phoenix", distanceKm: null, note: "Along I-10 West." }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "Car"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "parking", "Parking"),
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

export const PHOENIX_RACEWAY: IndyCarVenue = {
  slug: "phoenix-raceway",
  name: "Phoenix Raceway",
  status: "built",
  eventName: PHOENIX_2027_DISPLAY_TITLE,
  weekend: { start: "2027-03-12", end: "2027-03-14" },
  raceDays: ["2027-03-13"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
