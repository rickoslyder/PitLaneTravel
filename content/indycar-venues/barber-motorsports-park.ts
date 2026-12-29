import { unknownCoverage } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarFanBlock,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Barber Motorsports Park: the 2027 IndyCar race page, then the circuit's
 * IndyCar guide. What is on sale is as of December 7, 2026. Prices are not
 * published yet.
 */

const CHECKED_ON = "2026-12-07"

const iga = (path: string) => `https://www.indyalabama.com${path}`

const TICKET_TYPES = iga("/ticket-types/")
const FAN_INFORMATION = iga("/event-info/fan-information/")
const PARKING = iga("/event-info/parking/")
const RACING_SERIES = iga("/weekend-racing-series/")
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/Barber"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/Barber"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const RACE_REPORT =
  "https://www.indycar.com/news/2026/03/03-29-nics-barber-race"
const STADIUM_JOURNEY =
  "https://www.stadiumjourney.com/stadiums/barber-motorsports-park-s2344"
const IN_BIRMINGHAM = "https://inbirmingham.com/"
const OILPRESSURE = "https://oilpressure.com/2026/03/27/barber-preview-15/"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** The race title as the race page shows it. */
export const BARBER_2027_DISPLAY_TITLE = "IndyCar Barber 2027"

/** The military, veteran and first-responder offer, from the organiser's tickets page. */
export const BARBER_MILITARY_OFFER_TEXT =
  "active-duty military, veterans and first responders get free general admission on Friday and 20% off general admission on Saturday and Sunday, courtesy of Circle K"

/** The address of the park, as the organiser writes it. */
const PARK_ADDRESS =
  "6040 Barber Motorsports Parkway, Birmingham, Alabama 35094"

const reddit = (path: string) =>
  `https://www.reddit.com/r/INDYCAR/comments/${path}`

/** The "What fans say" block of the Barber race page. */
export const BARBER_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "Hillside viewing and the tram",
      text: 'A 2019 report, on a page updated in September 2025, said, "for a more picturesque view, there are several locations in which you can pitch a giant foldable party tent and bring some folding chairs and a cooler to watch the race from the hillside." It also said, "the track offers fans a free tram service that circles the course, allowing you to view the racing action from anywhere on the track."',
      reports: [
        {
          label: "Fan report · April 2019",
          links: [link("Stadium Journey", STADIUM_JOURNEY)]
        }
      ]
    },
    {
      title: "Earlier visits",
      text: 'A report published in March 2026 looked back on earlier visits to Barber, not the 2026 race. It said, "Hearing the tires screech as the cars navigated the multiple turns was all new to us. Watching the cars go up and down the hills throughout the natural terrain of the 2.3-mile road course was something we had never seen before. Combine that with the manicured flower beds, azaleas and dogwood surrounded by tall pines – it created an atmosphere that was surreal."',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [link("Oilpressure", OILPRESSURE)]
        }
      ]
    },
    {
      title: "Walk around, and Sunday under the trees",
      text: 'A May 2025 trip report said, "EXPLORE! Barber is one of the best road courses in America, and one of the most unique. I find new sculptures and new places to watch the on-track action every year. There are no bad spots at Barber, and the most fun thing is finding your own spot that you can call your own." It also said, "Go to the fan zone on Friday or Saturday, because Sunday is a lost cause. Get your merch early!" And: "Stock up on drinks and sunscreen." A comment on that report said, "If it\'s Sunday only, I\'d say somewhere along the backstretch under the trees. Just get there plenty early to stake out a good spot and hold it. It gets packed over there. The hills surrounding turns 2/3 and 14/15 are great too, just no shade so bring sunscreen or a cover of some kind."',
      reports: [
        {
          label: "Fan report · May 2025",
          links: [
            link("r/INDYCAR", reddit("1kccst7/the_beginners_guide_to_barber/")),
            link("r/INDYCAR", reddit("1kccst7/comment/mq40wcb/"))
          ]
        }
      ]
    },
    {
      title: "Getting there, and Saturday around the paddock",
      text: 'A comment in March 2025 said, "Get to the track as early as you can. ~7:30-8:00 AM. You\'ll want to see everything and wander around." It also said, "At Barber, there is a tram setup that circulates the track the full weekend. It\'s large trailers pulled by trucks that you just hop on at a tram stop. Saturday will be a very packed day because all of the support will still be there." And: "Regardless it never seems to get massively packed and you\'re not going to wait say two plus hours to leave." The same comment said, "For sure if you plan to get a paddock pass get in on Saturday. Do not get it on Sunday." And: "Best time to go to the paddock is Saturdays."',
      reports: [
        {
          label: "Fan report · March 2025",
          links: [link("r/INDYCAR", reddit("1jdkxpk/comment/mibbjta/"))]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 4 fans on Stadium Journey, Oilpressure and r/INDYCAR, April 2019 to March 2026. Last checked December 7, 2026."
}

const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
) => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

const FAN_INFO_LABEL = "Indy Grand Prix of Alabama fan information"
const PARKING_LABEL = "Indy Grand Prix of Alabama parking"

const RACE_PAGE: IndyCarRacePage = {
  title: BARBER_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale since November 10, 2026. Prices not listed yet. Race starts 12:00 PM at the track (1:00 PM ET) on Sunday, April 4, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar returns to Barber Motorsports Park, near Birmingham, Alabama, on April 2–4, 2027. It is round 4 of the 18-race season. The track is a permanent road course with hillside viewing and no reserved grandstands.",
          "Alex Palou won the 2026 race from pole, his third win at Barber. The race starts at 12:00 PM at the track (1:00 PM ET); practice, qualifying and gate times, and ticket prices, are not listed yet. Some of the organiser's pages still carry 2026 text, so check them again closer to the race."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar race at Barber. Round 4 of 18.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Official name",
        text: "Children's of Alabama Indy Grand Prix",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Circuit",
        text: "Barber Motorsports Park, Birmingham, Alabama",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race weekend",
        text: "Friday, April 2 to Sunday, April 4, 2027",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race day",
        text: "Sunday, April 4, 2027",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race start",
        text: "12:00 PM at the track (1:00 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      { label: "TV", text: "FOX in the US", sourceUrl: INDYCAR_EVENT },
      {
        label: "Distance",
        text: "Not announced yet. In 2026 the race was 90 laps, 207 miles (333 km).",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Track",
        text: "2.3 miles (3.7 km), 17 turns",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Seating",
        text: "Hillside general admission. No reserved grandstands.",
        wide: true,
        sourceUrl: FAN_INFORMATION
      },
      {
        label: "Tickets",
        text: "On sale since November 10, 2026. Prices: Not listed yet.",
        wide: true,
        sourceUrl: TICKET_TYPES
      },
      { label: "Children", text: "15 and under free", sourceUrl: TICKET_TYPES },
      {
        label: "Parking",
        text: "One free on-site parking pass with each ticket order",
        wide: true,
        sourceUrl: PARKING
      },
      {
        label: "Official seller",
        text: "The organiser, through its official site",
        wide: true,
        sourceUrl: TICKET_TYPES
      }
    ],
    note: [
      link("Find tickets", TICKET_TYPES),
      " on the official Indy Grand Prix of Alabama site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: INDYCAR_EVENT,
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not published yet. IndyCar lists the race on Sunday, April 4, at 1:00 PM ET, which is 12:00 PM at the track."
        ]
      },
      {
        days: [
          {
            date: "2027-04-01",
            dateText: "Thursday, April 1",
            items: [{ text: "Camping opens at 3:00 PM local time." }]
          },
          {
            date: "2027-04-02",
            dateText: "Friday, April 2",
            items: [{ text: "Session times: Not listed yet" }]
          },
          {
            date: "2027-04-03",
            dateText: "Saturday, April 3",
            items: [{ text: "Session times: Not listed yet" }]
          },
          {
            date: "2027-04-04",
            dateText: "Sunday, April 4",
            items: [
              {
                time: "12:00 PM",
                text: "Race. IndyCar's schedule lists the start at 1:00 PM ET, which is 12:00 PM at the track."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          "The 2026 timetable, for reference only. It is last year's schedule, not a 2027 promise. IndyCar lists these in Eastern Time. They are shown here in local Central Time:"
        ]
      },
      {
        list: {
          items: [
            { lead: "Friday, March 27, 2026:", text: "practice, 2:30 PM." },
            {
              lead: "Saturday, March 28, 2026:",
              text: "practice, 10:00 AM. Qualifying, 1:30 PM."
            },
            {
              lead: "Sunday, March 29, 2026:",
              text: "warm-up, 9:00 AM. Race, 12:00 PM."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Support races: the event site lists INDY NXT by Firestone, IMSA, McLaren Trophy America and Mustang Cup. Check the line-up again for 2027."
        ]
      }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKET_TYPES,
    blocks: [
      {
        paragraphs: [
          "Buy from the organiser through the official site. Tickets went on sale on Tuesday, November 10, 2026, at 10:00 AM local time."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "General admission:",
              text: "includes the Fan Zone and the Kids Zone. Adult, Garage Pass and weekend prices: Not listed yet."
            },
            {
              lead: "Garage Pass:",
              text: "a paid upgrade. It is not included in general admission."
            },
            { lead: "Children:", text: "15 and under are free." },
            {
              lead: "Parking:",
              text: "each ticket order includes one free on-site parking pass."
            },
            {
              lead: "Military, veterans and first responders:",
              text: `${BARBER_MILITARY_OFFER_TEXT}. A valid military or first-responder ID must be shown at the gate. This is from the organiser's tickets page.`
            },
            {
              lead: "Camping:",
              text: "Thursday, April 1, 3:00 PM to Monday, April 5, 10:00 AM local time. Tents and RVs go in Upper Lot D. RVs can also pick their own spot on Hilltop and at Turn 14. Camping prices: Not listed yet."
            }
          ]
        }
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: FAN_INFORMATION,
    blocks: [
      {
        paragraphs: [
          "There are no reserved grandstands at Barber. You watch from the hillsides."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Hillsides at Turns 2 and 3, and Turns 15 and 16:",
              text: "chairs and blankets are allowed. Tents and shade structures are allowed only on these hillsides, above the signage. None on the backstretch."
            },
            {
              lead: "Fan Zone:",
              text: "free grandstand seating, first come, first served."
            },
            { lead: "Accessible viewing:", text: "near Turn 14, by Lot E." }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: how the view compares from one hillside to another."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: FAN_INFORMATION,
    blocks: [
      {
        paragraphs: [
          "From the organiser's fan information page. Some of that page still carries 2026 text, so check it again before you go."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Coolers",
              text: "are allowed, subject to inspection. No glass."
            },
            {
              lead: "Chairs and blankets",
              text: "are allowed. Cameras are fine."
            },
            { lead: "Hearing protection", text: "is advised." },
            {
              lead: "Leashed dogs",
              text: "are allowed under the park's rules."
            },
            { lead: "Not allowed:", text: "drones, glass and weapons." },
            {
              lead: "Cashless:",
              text: "the event takes cards and phone payments only."
            },
            {
              lead: "Alcohol:",
              text: "guests must be 21 or over. None is allowed on the shuttles."
            },
            {
              lead: "Sensory support bags",
              text: "are available through KultureCity."
            },
            {
              lead: "First aid:",
              text: "there is a first-aid tent in the Fan Zone, and a severe-weather shelter."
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
      { paragraphs: ["From the organiser's own pages:"] },
      {
        tips: [
          tip(
            "Use the free trams",
            "to get around the park. There are eight stops.",
            FAN_INFO_LABEL,
            FAN_INFORMATION
          ),
          tip(
            "Park off site on Sunday for free.",
            "The Shops of Grand River in Leeds has free parking, with frequent shuttles from 7:00 AM to 7:00 PM.",
            PARKING_LABEL,
            PARKING
          ),
          tip("Rideshare", "drops off near Lot E.", PARKING_LABEL, PARKING),
          tip(
            "Don't bring alcohol on the shuttles.",
            "",
            FAN_INFO_LABEL,
            FAN_INFORMATION
          ),
          tip(
            "Barber Vintage Motorsports Museum:",
            "whether your event ticket includes it: Not listed yet. The organiser's pages disagree.",
            FAN_INFO_LABEL,
            FAN_INFORMATION
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar Barber",
    ...BARBER_FAN_BLOCK_TEXT
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT,
    blocks: [
      {
        paragraphs: [
          "The 2026 race was on Sunday, March 29, 2026. It was 90 laps."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Alex Palou. He took the pole, led 79 laps and won by 13.2775 seconds. It was his third win at Barber."
            },
            {
              lead: "Next:",
              text: "Christian Lundgaard was second. Graham Rahal was third, his first podium since August 2023. David Malukas was fourth and Kyle Kirkwood fifth."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Barber?",
      answer:
        "The weekend is April 2–4, 2027. The race is on Sunday, April 4, 2027. It is round 4 of 18."
    },
    {
      question: "What time does the race start?",
      answer:
        "12:00 PM at the track on Sunday, April 4, 2027 (1:00 PM ET), as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        "Not listed yet. Tickets are on sale, but the prices are not shown on the organiser's pages."
    },
    {
      question: "Are there grandstands?",
      answer:
        "There are no reserved grandstands. You watch from the hillsides. The Fan Zone has free first-come grandstand seating."
    },
    {
      question: "Can children get in free?",
      answer: "Yes. Children 15 and under are free."
    },
    {
      question: "Is parking free?",
      answer:
        "Each ticket order includes one free on-site parking pass. Sunday parking at The Shops of Grand River in Leeds is free, with a shuttle."
    },
    {
      question: "Can I bring a cooler and a chair?",
      answer:
        "Yes. Coolers, chairs and blankets are allowed, subject to inspection. No glass."
    },
    {
      question: "Can I bring my dog?",
      answer: "Leashed dogs are allowed under the park's rules."
    },
    {
      question: "Can I camp?",
      answer:
        "Yes. Camping runs from 3:00 PM on Thursday, April 1 to 10:00 AM on Monday, April 5, 2027."
    },
    {
      question: "Is there a discount for military or first responders?",
      answer: `Yes. The organiser's tickets page says ${BARBER_MILITARY_OFFER_TEXT}. A valid ID must be shown at the gate.`
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Indy Grand Prix of Alabama",
        text: [
          source("ticket types", TICKET_TYPES),
          ", ",
          source("fan information", FAN_INFORMATION),
          ", ",
          source("parking", PARKING),
          " and ",
          source("weekend racing series", RACING_SERIES)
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
          source("Barber 2027 event page", INDYCAR_EVENT),
          ", ",
          source("Barber 2026 event page", INDYCAR_EVENT_2026),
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
      { label: "Circuit", text: "Barber Motorsports Park" },
      { label: "Where", text: `${PARK_ADDRESS}, USA`, wide: true },
      { label: "Type", text: "Permanent road course" },
      {
        label: "Length",
        text: "2.3 miles (3.7 km)",
        sourceUrl: INDYCAR_EVENT_2026
      },
      { label: "Turns", text: "17", sourceUrl: INDYCAR_EVENT_2026 },
      {
        label: "Elevation change",
        text: "About 24 m",
        sourceUrl: INDYCAR_EVENT_2026
      },
      {
        label: "Track width",
        text: "About 14 m",
        sourceUrl: INDYCAR_EVENT_2026
      },
      {
        label: "Race in 2027",
        text: "IndyCar race at Barber, April 2–4",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Nearest airport",
        text: "Birmingham-Shuttlesworth International Airport (BHM), about 14 miles (23 km)",
        wide: true
      },
      {
        label: "Getting around",
        text: "Free trams inside the park, with eight stops",
        wide: true,
        sourceUrl: FAN_INFORMATION
      }
    ]
  },
  trackFacts: {
    key: "track-facts",
    title: "Track facts",
    sourceUrl: INDYCAR_EVENT_2026,
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Length:",
              text: "2.3 miles (3.7 km), as published by IndyCar."
            },
            { lead: "Turns:", text: "17." },
            { lead: "Elevation change:", text: "about 24 m." },
            { lead: "Width:", text: "about 14 m." },
            {
              lead: "Race distance:",
              text: "90 laps in 2026, 207 miles (333 km). The 2027 distance: Not announced yet."
            },
            { lead: "Seating:", text: "hillsides. No reserved grandstands." },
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
      { paragraphs: [`The park is at ${PARK_ADDRESS}.`] },
      {
        list: {
          title: "Airports",
          items: [
            {
              lead: "Birmingham-Shuttlesworth International Airport (BHM):",
              text: "about 14 miles (23 km), the organiser's figure. Car hire, taxi or rideshare."
            },
            {
              lead: "Hartsfield-Jackson Atlanta International Airport (ATL):",
              text: "hire a car and take I-20. Distance by road: Not listed yet."
            }
          ]
        }
      },
      {
        list: {
          title: "Parking",
          items: [
            "Each ticket order includes one free on-site parking pass. Reserve it at checkout, while passes last. Space is limited.",
            {
              lead: "Free off-site Sunday parking",
              text: "at The Shops of Grand River, 6200 Grand River Blvd E, Leeds, AL 35094, with frequent shuttles from 7:00 AM to 7:00 PM."
            },
            {
              lead: "Rideshare drop-off",
              text: "is near Lot E. Rideshare cars enter the park only if you show the rideshare app and a rideshare pass, which you need to get in advance."
            },
            {
              lead: "Camping:",
              text: "Upper Lot D for tents and RVs. RVs can also pick their own spot on Hilltop and at Turn 14."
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
              lead: "Free trams",
              text: "run inside the park from 7:30 AM until an hour after the last track session, with eight stops: Main Gate, Lot E / Fan Zone, Lot D / Turn 14, Turns 15/16 camping, the Garage, Lots B/C, Lot A and the museum. The organiser suggests using them to explore."
            },
            {
              lead: "Shuttles",
              text: "run from the Sunday off-site parking at The Shops of Grand River. No alcohol on the shuttles."
            },
            {
              lead: "Accessible viewing",
              text: "is near Turn 14, by Lot E."
            },
            { lead: "Gate times for 2027:", text: "Not listed yet." }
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
          [
            "The organiser points fans to the Greater Birmingham Convention and Visitors Bureau and ",
            link("inBirmingham", IN_BIRMINGHAM),
            " for places to stay."
          ]
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Camping at the park:",
              text: "Thursday, April 1 to Monday, April 5, 2027. Prices: Not listed yet."
            },
            {
              lead: "Leeds:",
              text: "the free Sunday off-site parking is at The Shops of Grand River in Leeds. Distance and drive time: Not listed yet."
            },
            {
              lead: "Greater Birmingham:",
              text: [
                "the Convention and Visitors Bureau and ",
                link("inBirmingham", IN_BIRMINGHAM),
                " list places to stay. Distances and drive times to the park: Not listed yet."
              ]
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
        paragraphs: ["Hillsides and viewing areas are on the race page above."]
      }
    ]
  },
  faq: [
    {
      question: "Where is Barber Motorsports Park?",
      answer: `${PARK_ADDRESS}.`
    },
    {
      question: "How far is Birmingham airport?",
      answer: "About 14 miles (23 km)."
    },
    {
      question: "Is there a shuttle?",
      answer:
        "On Sunday, free shuttles run from The Shops of Grand River in Leeds, from 7:00 AM to 7:00 PM. Free trams run inside the park."
    },
    {
      question: "How long is the track?",
      answer: "2.3 miles (3.7 km), with 17 turns."
    },
    { question: "Is there a lap record?", answer: "Not listed yet." },
    {
      question: "Can I camp?",
      answer: "Yes, from Thursday, April 1 to Monday, April 5, 2027."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Indy Grand Prix of Alabama",
        text: [
          source("fan information", FAN_INFORMATION),
          ", ",
          source("parking", PARKING),
          " and ",
          source("ticket types", TICKET_TYPES)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("Barber 2026 event page", INDYCAR_EVENT_2026),
          ", the source for the track length, turns, elevation change and width"
        ]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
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
    lowestPrice: { amount: null, currency: "USD", blankReason: "checkout_only" }
  },
  heroDateText: "April 2–4, 2027",
  placeText: "Birmingham, Alabama, USA",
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
      value: "April 2–4, 2027",
      meta: "Friday to Sunday"
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Road course, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`,
      meta: "17 turns"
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
      value: "Birmingham airport",
      meta: "About 14 miles (23 km)"
    },
    {
      icon: "ticket",
      label: "Tickets",
      value: "On sale since November 10, 2026",
      meta: "Prices: Not listed yet.",
      state: "warn"
    },
    { icon: "users", label: "Children", value: "15 and under free" },
    {
      icon: "parking",
      label: "Parking",
      value: "One free on-site parking pass",
      meta: "With each ticket order"
    }
  ],
  tileRowLabels: [
    "Race weekend",
    "Race day",
    "Race start",
    "Distance",
    "Track",
    "Tickets",
    "Children",
    "Parking"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "General admission",
      covers: unknownCoverage,
      price: null,
      blankReason: "checkout_only",
      summary: "Includes the Fan Zone and the Kids Zone.",
      includes: [
        { included: true, text: "Children 15 and under are free." },
        {
          included: true,
          text: "Each ticket order includes one free on-site parking pass."
        },
        { included: true, text: `${BARBER_MILITARY_OFFER_TEXT}.` }
      ],
      featured: true
    },
    {
      title: "Garage Pass",
      covers: unknownCoverage,
      price: null,
      blankReason: "checkout_only",
      summary: "A paid upgrade. It is not included in general admission.",
      includes: []
    }
  ],
  sellerCta: "Buy from the organiser",
  seating: null,
  mapKey: [],
  airports: [
    {
      code: "BHM",
      name: "Birmingham-Shuttlesworth International Airport",
      distanceKm: 23,
      notes: ["The organiser's figure. Car hire, taxi or rideshare."]
    },
    {
      code: "ATL",
      name: "Hartsfield-Jackson Atlanta International Airport",
      distanceKm: null,
      notes: ["Hire a car and take I-20."]
    }
  ],
  stayAreas: [
    {
      name: "Leeds",
      distanceKm: null,
      note: "The free Sunday off-site parking is at The Shops of Grand River in Leeds. Distance and drive time: Not listed yet."
    },
    {
      name: "Greater Birmingham",
      distanceKm: null,
      note: "The Convention and Visitors Bureau and inBirmingham list places to stay. Distances and drive times to the park: Not listed yet."
    }
  ],
  travelModes: [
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

export const BARBER_MOTORSPORTS_PARK: IndyCarVenue = {
  slug: "barber-motorsports-park",
  name: "Barber Motorsports Park",
  status: "built",
  eventName: BARBER_2027_DISPLAY_TITLE,
  weekend: { start: "2027-04-02", end: "2027-04-04" },
  raceDays: ["2027-04-04"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
