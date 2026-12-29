import { onDay } from "@/lib/ticket-coverage"
import { formatDistanceKm } from "@/lib/format-distance"
import { factText, paragraphsOf, priceRange, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarFanBlock,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarScheduleDay,
  IndyCarSourceLink,
  IndyCarStandCard,
  IndyCarStandRow,
  IndyCarStandStatus,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Indianapolis Motor Speedway: the 2027 Indianapolis 500 race page, then the
 * circuit's IndyCar guide. Prices and what is on sale are as of
 * December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const ims = (path: string) => `https://www.indianapolismotorspeedway.com${path}`

const RACE_DAY_TICKETS = ims("/events/indy500/buy-tickets/tickets-race-day")
const TICKET_PRICES = ims("/events/indy500/buy-tickets/ticket-prices")
const ON_SALE_RELEASE = ims(
  "/news-multimedia/news/2026/10/28/10-28-2027imstix-onsale"
)
const MONTH_OF_MAY = ims("/events/indy500/event-info/future-schedule")
const LEGENDS_DAY = ims("/events/indy500/buy-tickets/tickets-legends-day")
const CARB_DAY = ims("/events/indy500/buy-tickets/Carb-Day/products-carb-day")
const QUALIFYING = ims("/events/indy500/buy-tickets/tickets-quals")
const PRACTICE = ims("/events/indy500/buy-tickets/tickets-non-race-day")
const SNAKE_PIT = ims("/events/snakepit/buy-tickets/products-snake-pit")
const VICTORY_CELEBRATION = ims(
  "/events/indy500/buy-tickets/products-victory-celebration"
)
const BADGES = ims("/events/indy500/buy-tickets/products-badges")
const SHUTTLE_FAQS = ims("/events/indy500/buy-tickets/shuttle-faqs")
const PARKING = ims("/events/indy500/plan-ahead/parking")
const CAMPING = ims("/events/indy500/plan-ahead/camping")
const SHUTTLES = ims("/events/indy500/buy-tickets/products-shuttles")
const TRANSPORT = ims("/events/indy500/plan-ahead/transportation-services")
const DIRECTIONS = ims("/events/indy500/plan-ahead/directions")
const REGULATIONS = ims("/events/indy500/plan-ahead/gate-regulations")
const FAMILY_GUIDE = ims("/events/indy500/plan-ahead/family-guide")
const FAQS = ims("/events/indy500/buy-tickets/faqs")
const PLAN_AHEAD = ims("/events/indy500/plan-ahead")
const LODGING = ims("/events/indy500/plan-ahead/lodging")
const PREMIUM = ims("/events/indy500/buy-tickets/premium")
const MASTER_MAP = ims("/-/media/IMS/maps/2027/master/27IMSMaster.pdf")
const RACE_REPORT = ims(
  "/news-multimedia/news/2026/05/24/05-24-500-race-lead-ims"
)
const PLAN_AHEAD_RELEASE = ims(
  "/news-multimedia/news/2026/05/19/05-19-500-planahead-ims"
)
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/Indianapolis-500"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const VISIT_INDY = "https://www.visitindy.com"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** Cells of one table row, as the copy writes it on one line. */
const cells = (row: string) => row.split(" | ")

/** The race title as the race page shows it. Open: the sponsor name. */
export const INDY500_2027_DISPLAY_TITLE = "Indianapolis 500 2027"

/** Open: the Silver Badge benefit and price row of the ticket table. */
export const IMS_SILVER_BADGE_TEXT =
  "Silver Badge | As Bronze, plus pit lane | US$650"

/** Cooler size line. Open: centimetres first, or inches first. */
export const IMS_COOLER_SIZE_TEXT = "46 × 38 × 38 cm (18 × 15 × 15 inches)"

/** The Open Test line of the month of May schedule. */
export const IMS_OPEN_TEST_TEXT =
  "Open Test. Moved from May 4–5. It isn't a ticketed speedway event, and 2027 fan entry isn't published yet."
/** Whether the race page shows the Open Test line. */
export const SHOW_IMS_OPEN_TEST_ON_RACE_PAGE = true

/** Open: the Race Day shuttle pass line, which changes with availability. */
export const IMS_SHUTTLE_PASS_TEXT =
  "Airport and downtown Race Day shuttle passes are on sale at US$50 each. Checked December 7, 2026. You can't buy a pass at the pick-up lots on Race Day. The passes sold out before race day in 2026, so don't wait."

/** Where the race page sends fans for the full bring list. */
export const IMS_FIRST_TIMER_GUIDE_PATH =
  "/guides/indianapolis-500-2027-first-timer-guide"

const REDDIT_500_TIPS_2025 =
  "https://www.reddit.com/r/INDYCAR/comments/1kkfmaa/tips_for_best_1st_500/"
const AUTOSPORT_2024 =
  "https://forums.autosport.com/topic/226043-indycar-2024-advice-on-visiting-indy-500-on-race-day/"
const TRIPADVISOR_500 =
  "https://www.tripadvisor.com/Attraction_Review-g37209-d8820259-Reviews-Indy_500-Indianapolis_Indiana.html"
const TRIPADVISOR_IMS =
  "https://www.tripadvisor.com/Attraction_Review-g37209-d24094225-Reviews-Indianapolis_Motor_Speedway-Indianapolis_Indiana.html"

/** Open: the "What fans say" block of the Indianapolis 500 race page. */
export const IMS_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "Arrive early",
      text: 'Fans say race-day traffic builds early, and that the pre-race ceremonies are part of the day. One fan\'s advice in 2025 was, "I would not recommend arriving after 9am. We usually get there between 6 and 7am. If you arrive much after 9am, there will be a lot of traffic once you are within 5 miles of the track." Another said, "leave EARLY race day. traffic gets insane at like 7am. so be there early." A 2024 visitor who arrived at 9:00 AM said they "had to sit in traffic for about an hour to get to a place to park."',
      reports: [
        {
          label: "Fan report · May 2025",
          links: [
            link("r/INDYCAR", `${REDDIT_500_TIPS_2025}mrv0zmg/`),
            link("r/INDYCAR", `${REDDIT_500_TIPS_2025}mrutw36/`)
          ]
        },
        {
          label: "Fan report · May 2024",
          links: [link("Autosport Forums", AUTOSPORT_2024)]
        }
      ]
    },
    {
      title: "Long walks",
      text: 'The grounds are huge, and fans talk about long walks from the car park, even from a prepaid lot. One 2025 tip was, "If you have not paid for parking in advance, plan to walk a mile or so to and from the car." A fan in their 70s, visiting in 2026, said the walk to the front gates was "Approximately 2 miles" (about 3 km). Another, the same year, wrote, "Be prepared to walk, for what seems like miles."',
      reports: [
        {
          label: "Fan report · May 2025",
          links: [link("r/INDYCAR", `${REDDIT_500_TIPS_2025}mrv0zmg/`)]
        },
        {
          label: "Fan report · June 2026",
          links: [link("Tripadvisor", TRIPADVISOR_500)]
        }
      ]
    },
    {
      title: "Getting out takes around two hours",
      text: 'Two-hour waits in the car park come up again and again. One 2024 visitor said it was "2 hours to leave the park." A 2026 visitor wrote, "Once at the car we had to sit and wait two hours to get out of the parking lot." A 2025 tip was to stay in the stand after the flag: "my strategy is to just chill in my seat for an hour, watch all the post race stuff on the Jumbotron, and the winner drive around the track. Then I walk to my car. In the end I don\'t think it makes any difference on how fast I get out but makes for much less stress."',
      reports: [
        {
          label: "Fan report · June 2024",
          links: [link("Tripadvisor", TRIPADVISOR_500)]
        },
        {
          label: "Fan report · June 2026",
          links: [link("Tripadvisor", TRIPADVISOR_500)]
        },
        {
          label: "Fan report · May 2025",
          links: [link("r/INDYCAR", `${REDDIT_500_TIPS_2025}mrvan7s/`)]
        }
      ]
    },
    {
      title: "Heat, sun and weather",
      text: 'Many grandstands have no cover. One fan said, "Although there have been races with cool weather, it is often hot and sunny. Not many of the seats are covered. […] Bring a hat, plenty of sunscreen and water." Another, in 2024, said, "it can get really hot in Indiana in late May," and a regular said, "Normally around 80F I\'d say, but I\'ve seen it in the 50s on race day and at least in the 90s." One 2024 visitor "took cover in one of the tunnels during the rain delay."',
      reports: [
        {
          label: "Fan report · May 2025",
          links: [link("r/INDYCAR", `${REDDIT_500_TIPS_2025}mrv0zmg/`)]
        },
        {
          label: "Fan report · May 2024",
          links: [link("Autosport Forums", AUTOSPORT_2024)]
        },
        {
          label: "Fan report · June 2024",
          links: [link("Tripadvisor", TRIPADVISOR_500)]
        }
      ]
    },
    {
      title: "Ear protection and your own food",
      text: 'Fans say it is loud close to the cars, and that bringing your own food beats the concession queues. One wrote, "If you are close to the action it will be extremely loud. I highly recommend ear protection wherever your seats may be." Another said, "better be safe than sorry: Bring along at least ear plugs!" On food, a 2024 visitor said, "The track lets you bring in your own food so take advantage," and another wrote, "bring your own drinks and food (the concession stand options are not great and the lines were long)."',
      reports: [
        {
          label: "Fan report · May 2025",
          links: [link("r/INDYCAR", `${REDDIT_500_TIPS_2025}mrv0zmg/`)]
        },
        {
          label: "Fan report · May 2024",
          links: [link("Autosport Forums", AUTOSPORT_2024)]
        },
        {
          label: "Fan report · June 2024",
          links: [link("Tripadvisor", TRIPADVISOR_500)]
        }
      ]
    },
    {
      title: "Turn vistas or the frontstretch",
      text: 'Where to sit is a matter of taste. There is no single "best" grandstand, and several fans say you cannot see the whole oval from any one seat. For a first visit, one 2024 comment recommended "somewhere on the front stretch and down low" so you can "really see the pre-race ceremonies, watch the pit lane, and get a true sense of the speed of the cars." A regular who prefers the Northeast Vista said you can see "the exit of turn 2, all of the back stretch, all of turn 3, the short chute between 3 and 4, and almost all of 4," but "you won\'t see the prerace festivities, pit action, start/finish line, etc." A long-time South Vista regular said, "I wouldn\'t take a seat on the straights if it was free."',
      reports: [
        {
          label: "Fan report · September 2024",
          links: [
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/1fdt62u/best_seats_at_indy/lmie8dd/"
            ),
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/1fdt62u/best_seats_at_indy/lmk4ncj/"
            )
          ]
        },
        {
          label: "Fan report · January 2018",
          links: [
            link(
              "TrackForum",
              "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/219868-looking-for-seating-advice-for-indianapolis-500"
            )
          ]
        }
      ]
    },
    {
      title: "The Snake Pit is more of a party than a place to watch the race",
      text: 'Fans describe the Snake Pit as a concert and party in Turn 3, often as a morning stop or a separate experience. One said, "if you\'re doing the snake pit you wont really get to see much of the race. […] Overall, if you\'re going for the race, the snake pit is a bad choice." Another wrote, "I don\'t think it\'s a particularly great place to watch the race - it\'s pretty loud and I\'m not sure where you could have a good view of the track from there." A 2024 visitor "came early to go to the Snake Pit at 8am for the live DJ sets," then "finished in the Paddock to the watch the race."',
      reports: [
        {
          label: "Fan report · April 2022",
          links: [
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/u89lbu/first_time_going_to_indy500/i5lyrmv/"
            )
          ]
        },
        {
          label: "Fan report · May 2023",
          links: [
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/13r27c1/deleted_by_user/jljwp04/"
            )
          ]
        },
        {
          label: "Fan report · June 2024",
          links: [link("Tripadvisor", TRIPADVISOR_500)]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 16 fans on r/INDYCAR, Autosport Forums, TrackForum and Tripadvisor, January 2018 to June 2026. Last checked December 7, 2026."
}

/** Open: the "What fans say" block of the Indianapolis road course. */
export const IMS_ROAD_COURSE_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "A quieter weekend than the 500",
      text: 'Fans describe the road-course race as calmer and less crowded than the Indianapolis 500. One 2024 visitor wrote, "We walked straight through the front gates, scanned our tickets and didn\'t have to wait. There was no wait for food or the bathrooms. […] The day was just so easy and relaxed." A 2025 comment said, "Not very many people there. No lines anywhere. […] Parking relatively easy also." Another fan put the crowd at "Only about 40,000 people there which is small for IMS."',
      reports: [
        {
          label: "Fan report · May 2024",
          links: [link("Tripadvisor", TRIPADVISOR_IMS)]
        },
        {
          label: "Fan report · January 2025",
          links: [
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/1i0wlse/indy_grand_prix_tips/m71fx4m/"
            ),
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/1i0wlse/indy_grand_prix_tips/m73pb4x/"
            )
          ]
        }
      ]
    },
    {
      title: "Where to sit, and the mounds",
      text: 'Views are a matter of taste. One fan recommended Stand E, "along the last couple turns heading back towards the start/finish line," and liked that it is covered, with a view of the last few turns, some of Turn 1, cars on the backstretch, and pit road. A 2024 visitor in Stand E, "close to the top of the stands," "could see the last 4 turns and down the front straight," and said "I do recommend listening live on the app, because we could only hear the announcers when cars weren\'t driving by." Others prefer general admission on the mounds. One said, "I recommend you get GA and sit in the mounds at turn 1 of the road course (the exit of turn 4 on the oval) or turn 7 after the long back straight. […] the people who go are on the infield mounds." Another short tip was, "Bring a bag chair and wander. Get a flex ticket."',
      reports: [
        {
          label: "Fan report · January 2024",
          links: [
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/196x3hd/where_to_sit_for_sonsio_grand_prix/khwq2ns/"
            ),
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/196x3hd/where_to_sit_for_sonsio_grand_prix/khwql9f/"
            )
          ]
        },
        {
          label: "Fan report · May 2024",
          links: [link("Tripadvisor", TRIPADVISOR_IMS)]
        },
        {
          label: "Fan report · December 2025",
          links: [
            link(
              "r/INDYCAR",
              "https://www.reddit.com/r/INDYCAR/comments/1pi98n2/sonsio_grand_prix_advice/nt4blhv/"
            )
          ]
        }
      ]
    },
    {
      title: "Getting there",
      text: 'The same 2024 Stand E visitor said, "We decided to Uber to and from the track. We had our driver drop us off and pick us up in Speedway, IN. It helped to avoid all the traffic ans confusion with parking."',
      reports: [
        {
          label: "Fan report · May 2024",
          links: [link("Tripadvisor", TRIPADVISOR_IMS)]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 6 fans on r/INDYCAR and Tripadvisor, January 2024 to December 2025. Last checked December 7, 2026."
}

const NO_COVER_NO_BACKS = "No cover. No seat backs."

const stand = (
  name: string,
  first: string,
  second: string,
  third: string,
  facts: string[] = [NO_COVER_NO_BACKS]
): IndyCarStandCard => ({
  name,
  prices: [
    { label: "Oct 28–Jan 3", text: first },
    { label: "Jan 4–Feb 28", text: second },
    { label: "Mar 1–May 30", text: third }
  ],
  facts
})

/** Grandstands still on sale on December 7, 2026, in the copy's order. */
const STANDS_ON_SALE: IndyCarStandCard[] = [
  stand("South Terrace", "US$86", "US$91", "US$96"),
  stand("North Vista", "US$86–112", "US$91–118", "US$96–123"),
  stand(
    "Northeast Vista, backstretch (sections 26–37)",
    "US$86–118",
    "US$91–123",
    "US$91–128"
  ),
  stand("G Stand", "US$112", "US$118", "US$123"),
  stand("South Vista", "US$123", "US$128", "Check with IMS"),
  stand("H Stand", "US$123", "US$128", "US$128"),
  stand("J Stand", "US$128", "US$134–139", "US$139"),
  stand("Tower Terrace", "US$134–161", "US$139–166", "US$144–166", [
    "Benches with backs"
  ]),
  stand("Pit Road Terrace", "US$144", "US$150", "US$155", ["Not listed yet"]),
  stand("Northeast Vista, turn (sections 1–25)", "US$150", "US$155", "US$160"),
  stand("Northwest Vista", "US$155", "US$166", "US$166"),
  stand("Southeast Vista", "US$155", "US$166", "US$166"),
  stand("C Stand", "US$166", "US$171", "US$171", ["Not listed yet"])
]

/** Sold out in all three windows on December 7, 2026. */
const SOLD_OUT_STANDS: { name: string }[] = [
  "A Stand",
  "B Stand",
  "E Stand",
  "Paddock",
  "Southwest Vista",
  "Vista decks"
].map(name => ({ name }))

const MONTH_OF_MAY_DAYS: IndyCarScheduleDay[] = [
  ...(SHOW_IMS_OPEN_TEST_ON_RACE_PAGE
    ? [
        {
          date: "2027-04-29",
          dateText: "April 29–30",
          items: [{ text: IMS_OPEN_TEST_TEXT }]
        }
      ]
    : []),
  {
    date: "2027-05-14",
    dateText: "May 14–15",
    items: [{ text: "Indianapolis road course. It has its own page." }]
  },
  {
    date: "2027-05-18",
    dateText: "May 18–20",
    items: [
      {
        text: "Practice. Opening Day is Tuesday, May 18. General admission US$25."
      }
    ]
  },
  {
    date: "2027-05-21",
    dateText: "May 21",
    items: [
      {
        text: "Fast Friday, the last practice before qualifying. General admission US$25."
      }
    ]
  },
  {
    date: "2027-05-22",
    dateText: "May 22–23",
    items: [
      {
        text: "Armed Forces Qualifying. General admission US$30 a day. Military get in free with a valid ID. The Fast Six decides the pole on the second day."
      }
    ]
  },
  {
    date: "2027-05-24",
    dateText: "May 24",
    items: [{ text: "Practice. General admission US$25." }]
  },
  {
    date: "2027-05-28",
    dateText: "May 28",
    items: [
      {
        text: "Carb Day. General admission US$40. Final practice and a concert. Artists are not announced yet."
      }
    ]
  },
  {
    date: "2027-05-29",
    dateText: "May 29",
    items: [
      {
        text: "Legends Day. General admission US$20. Autograph session and a Public Drivers' Meeting."
      }
    ]
  },
  {
    date: "2027-05-30",
    dateText: "May 30",
    items: [
      {
        time: "12:00 PM",
        text: "Race, the Indianapolis 500. IndyCar's event page lists the race at 12:00 PM ET; Fox's coverage begins at 10:00 AM ET with the prerace show. Snake Pit line-up is not announced yet."
      }
    ]
  },
  {
    date: "2027-05-31",
    dateText: "May 31",
    items: [{ text: "Victory Celebration, 5:00 PM ET. US$400." }]
  }
]

const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
) => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

const RACE_PAGE: IndyCarRacePage = {
  title: INDY500_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale. Race starts 12:00 PM ET on Sunday, May 30, 2027, and Fox's coverage begins at 10:00 AM ET.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "The 111th Indianapolis 500 is on Sunday, May 30, 2027, at Indianapolis Motor Speedway in Speedway, Indiana. It is 200 laps and 500 miles (805 km) on a 2.5-mile (4.0 km) oval.",
          "Tickets are on sale with limited inventory, because so many fans renewed. Many grandstands are sold out in all three price windows. Race Day parking shows a sold-out banner, though some lots were still listed for sale on December 7, 2026.",
          "IndyCar's event page lists the race at 12:00 PM ET, and Fox's coverage begins at 10:00 AM ET with the prerace show. In 2026 the race was scheduled for 12:30 PM ET. Practice, qualifying and gate times for 2027 are not yet announced."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      { label: "Race", text: "Indianapolis 500", sourceUrl: RACE_DAY_TICKETS },
      {
        label: "Official name",
        text: "111th Running of the Indianapolis 500 presented by Gainbridge",
        wide: true,
        sourceUrl: RACE_DAY_TICKETS
      },
      {
        label: "Race day",
        text: "Sunday, May 30, 2027",
        sourceUrl: MONTH_OF_MAY
      },
      {
        label: "Race start",
        text: "12:00 PM ET",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Distance",
        text: "200 laps, 500 miles (805 km)",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Track",
        text: "2.5-mile (4 km) oval",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Month of May at the speedway",
        text: "May 18–30, 2027",
        wide: true,
        sourceUrl: MONTH_OF_MAY
      },
      {
        label: "TV",
        text: "FOX in the US. Coverage begins at 10:00 AM ET; the race starts at 12:00 PM ET.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Cheapest race-day entry",
        text: "General admission, US$55: infield mounds only, no grandstand access. US$70 at event-day pricing.",
        wide: true,
        sourceUrl: RACE_DAY_TICKETS
      },
      { label: "Reserved seats", text: "From US$86", sourceUrl: TICKET_PRICES },
      {
        label: "Children",
        text: "15 and under free with a paying adult in general admission areas. A reserved seat needs a ticket at any age.",
        wide: true,
        sourceUrl: RACE_DAY_TICKETS
      },
      {
        label: "Service fee",
        text: "US$5 per ticket, waived on tickets bought before January 4, 2027",
        wide: true,
        sourceUrl: ON_SALE_RELEASE
      },
      {
        label: "Race Day parking",
        text: "Sold-out banner on the parking page; some lots still showed Buy Now (checked December 7, 2026)",
        wide: true,
        sourceUrl: PARKING
      }
    ],
    note: [
      link("Find tickets", RACE_DAY_TICKETS),
      " on the official Indy 500 ticket page (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "The month of May, 2027",
    sourceUrl: MONTH_OF_MAY,
    blocks: [
      {
        paragraphs: [
          "Dates are from the speedway, and the race start is from IndyCar's event page. Practice, qualifying and gate times for 2027 are not yet announced. Each day needs its own ticket."
        ]
      },
      { days: MONTH_OF_MAY_DAYS }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: RACE_DAY_TICKETS,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, Indianapolis Motor Speedway (IMS). Prices are face value, before the US$5 service fee."
        ]
      },
      {
        table: {
          columns: ["Day", "Ticket", "Price"],
          rows: [
            cells(
              "Practice (May 18–21 and 24) | General admission | US$25 a day"
            ),
            cells(
              "Armed Forces Qualifying (May 22–23) | General admission | US$30 a day"
            ),
            cells("Carb Day (May 28) | General admission | US$40"),
            cells("Legends Day (May 29) | General admission | US$20"),
            cells(
              "Race Day (May 30) | General admission, infield mounds only | US$55 (US$70 at event-day pricing)"
            ),
            cells("Race Day (May 30) | Reserved seat | From US$86"),
            cells(
              "Snake Pit (May 30) | Wristband, 18 and over. Not valid for gate admission. | US$50"
            ),
            cells(
              "Carb Day concert pit | Wristband. Not valid for gate admission. | US$35"
            ),
            cells("Victory Celebration (May 31) | Ticket | US$400"),
            cells(
              "Bronze Badge | Gate admission and garage access on May 14, 18–24 and 28–29 | US$170"
            ),
            cells(IMS_SILVER_BADGE_TEXT)
          ]
        }
      },
      {
        list: {
          title: "Good to know:",
          items: [
            "A reserved seat includes general admission access to the mounds.",
            "Badges don't cover Race Day. You also need a Race Day ticket.",
            "Tickets are mailed from March, or you can use digital tickets in the IMS App.",
            "Group tickets are available for 20 or more people. Email the speedway's ticket sales team at sales@brickyard.com.",
            "IMS runs an official fan marketplace for parking and camping. It closes on March 1, 2027, at 4:00 PM ET.",
            "Ticket Office: 4790 W. 16th Street, Indianapolis. Phone +1 317 492 6700, Monday to Friday, 9:00 AM–5:00 PM ET.",
            "Accessible tickets and parking: ask the Ticket Office or email ada@brickyard.com."
          ]
        }
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: TICKET_PRICES,
    blocks: [
      {
        paragraphs: [
          "Reserved seats come with a guaranteed seat. General admission is the infield mounds only, first come, first served. Expect a lot of stairs in the stands. You can rent or buy seat cushions at the speedway.",
          {
            lead: "Still on sale on December 7, 2026.",
            text: "Prices are per seat in three windows. Seat backs and cover are from the speedway's price table."
          }
        ]
      },
      { stands: STANDS_ON_SALE },
      {
        paragraphs: [
          {
            lead: "Sold out in all three windows on December 7, 2026:",
            text: "A Stand, B Stand, E Stand, Paddock, Southwest Vista, and the Vista decks."
          }
        ]
      },
      {
        list: {
          title: "Where the grandstands are, from the speedway's 2027 map:",
          items: [
            {
              lead: "Pit side, on the frontstretch:",
              text: "J, H, C, Tower Terrace, Paddock, A, B and E. The Pagoda is on this side."
            },
            {
              lead: "Turn 1 and the short chute to Turn 2:",
              text: "E, Southwest Vista and South Vista, next to the Main Gate."
            },
            { lead: "Turn 2:", text: "Southeast Vista and G Stand." },
            { lead: "Backstretch and Turn 3:", text: "Northeast Vista." },
            { lead: "Turn 4 side:", text: "North Vista and Northwest Vista." },
            {
              lead: "Infield:",
              text: "the mounds, the Fan Midway and the Snake Pit stage at Turn 3."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: the view and sun for each grandstand. The speedway links a 3D seating map from its ticket pages."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: REGULATIONS,
    blocks: [
      {
        paragraphs: [
          [
            "The full list is in the ",
            link("Indy 500 first-timer guide", IMS_FIRST_TIMER_GUIDE_PATH),
            ". The basics:"
          ]
        ]
      },
      {
        list: {
          items: [
            `A cooler up to ${IMS_COOLER_SIZE_TEXT}, hard or soft. Food and drink are allowed. No glass.`,
            "Beer and wine are allowed in non-glass containers.",
            "Walking shoes, sunscreen and hearing protection.",
            "Card or phone payment. The speedway is cashless.",
            "Binoculars, scanners and headsets are allowed.",
            "Collapsible chairs and wagons are allowed on Race Day.",
            "Leave bags and luggage that are too large at your hotel or camp. Bags are searched at the gate."
          ]
        }
      }
    ]
  },
  raceDayTips: {
    key: "race-day-tips",
    title: "Race-day tips",
    blocks: [
      { paragraphs: ["From the speedway's own pages:"] },
      {
        tips: [
          tip(
            "Arrive early.",
            "In 2026 the gates opened at 6:00 AM ET and the speedway asked fans to arrive as early as that. Be at the gate nearest your seat before 10:00 AM ET. Allow at least 45 minutes to get through the gate and to your seat, as well as the walk.",
            "IMS Indy 500 plan-ahead release",
            PLAN_AHEAD_RELEASE
          ),
          tip(
            "Check gate waits.",
            "In 2026 the IMS App updated gate wait times every 30 seconds.",
            "IMS Indy 500 plan-ahead release",
            PLAN_AHEAD_RELEASE
          ),
          tip(
            "Be in your seat for the pre-race show.",
            "The speedway describes it as running from about an hour before the race.",
            "IMS family guide",
            FAMILY_GUIDE
          ),
          tip(
            "Bring your own food and drink.",
            "It saves queuing at concession stands.",
            "IMS family guide",
            FAMILY_GUIDE
          ),
          tip(
            "After the race,",
            "cars can be held in the lots for around two hours. Traffic is routed to the nearest interstate for the part of the grounds you parked in, not to your destination.",
            "IMS Indy 500 parking info",
            PARKING
          ),
          tip(
            "Want a quieter visit?",
            "The speedway says the road-course race, qualifying and practice days are less crowded but still have cars on track.",
            "IMS family guide",
            FAMILY_GUIDE
          ),
          tip(
            "Museum:",
            "adults US$25, youth 6–16 US$18, children 5 and under free. A race ticket doesn't include it.",
            "IMS family guide",
            FAMILY_GUIDE
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Indianapolis 500",
    ...IMS_FAN_BLOCK_TEXT
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT,
    blocks: [
      {
        paragraphs: ["The 110th Indianapolis 500 was on Sunday, May 24, 2026."]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Felix Rosenqvist, by 0.0233 seconds over David Malukas. It is the closest finish in the race's history. The old record was 0.043 seconds, in 1992."
            },
            {
              lead: "Next:",
              text: "Scott McLaughlin was third, Pato O'Ward fourth and Marcus Armstrong fifth."
            },
            {
              lead: "Pole:",
              text: "Alex Palou. He led 59 laps, a race high, and finished seventh."
            },
            {
              lead: "Race facts:",
              text: "70 lead changes, an event record. 7 cautions. 0.4360 seconds covered the top five."
            },
            {
              lead: "Crowd:",
              text: "the speedway described it as a capacity crowd of 350,000."
            },
            {
              lead: "Winners before that:",
              text: "Alex Palou (2025), Josef Newgarden (2024 and 2023), Marcus Ericsson (2022), Helio Castroneves (2021)."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the Indianapolis 500 in 2027?",
      answer: "Sunday, May 30, 2027. The Month of May runs May 18–30, 2027."
    },
    {
      question: "What time does it start?",
      answer:
        "12:00 PM ET on Sunday, May 30, 2027, as IndyCar's event page lists it. Fox's coverage begins at 10:00 AM ET. In 2026 it was scheduled for 12:30 PM ET."
    },
    {
      question: "How much are tickets?",
      answer:
        "General admission on Race Day is US$55, rising to US$70 at event-day pricing. It covers the infield mounds only. Reserved seats start at US$86. There is a US$5 service fee per ticket, waived before January 4, 2027."
    },
    {
      question: "Do children need a ticket?",
      answer:
        "Children 15 and under are free with a paying adult in general admission areas. A reserved seat needs a ticket at any age."
    },
    {
      question: "Can I bring a cooler?",
      answer: `Yes, up to ${IMS_COOLER_SIZE_TEXT}. No glass. Coolers aren't allowed in the Carb Day concert pit.`
    },
    {
      question: "Is parking available on Race Day?",
      answer: [
        "The speedway's parking page shows a banner saying 2027 Race Day parking is sold out. In the same table, some lots (Lot 1C, the bus lot and motorcycle parking) still showed Buy Now. Check the ",
        link("official parking page", PARKING),
        ". Checked December 7, 2026. There is a paid shuttle from two lots. See the circuit guide below."
      ]
    },
    {
      question: "Is the race on TV?",
      answer:
        "Yes, on FOX in the US. Coverage begins at 10:00 AM ET with the prerace show, and the race starts at 12:00 PM ET."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("Indianapolis 500 Race Day tickets", RACE_DAY_TICKETS)]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("Reserved seat ticket prices", TICKET_PRICES)]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source(
            "2027 tickets on sale announcement, October 28, 2026",
            ON_SALE_RELEASE
          )
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("Month of May events", MONTH_OF_MAY)]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Legends Day", LEGENDS_DAY),
          ", ",
          source("Carb Day", CARB_DAY),
          ", ",
          source("Armed Forces Qualifying", QUALIFYING),
          " and ",
          source("Practice", PRACTICE),
          " tickets"
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Snake Pit", SNAKE_PIT),
          ", ",
          source("Victory Celebration", VICTORY_CELEBRATION),
          " and ",
          source("Bronze and Silver Badges", BADGES)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("Indy 500 parking info", PARKING)]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Family guide", FAMILY_GUIDE),
          ", ",
          source("Indy 500 regulations", REGULATIONS),
          " and ",
          source("Event FAQs", FAQS)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Premium and group sales", PREMIUM),
          ", used for group tickets only"
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("2027 master map (PDF)", MASTER_MAP)]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source(
            "2026 Indianapolis 500 race report, May 24, 2026",
            RACE_REPORT
          ),
          " and ",
          source(
            "Indy 500 plan-ahead release, May 19, 2026",
            PLAN_AHEAD_RELEASE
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
          source("Indianapolis 500 event page", INDYCAR_EVENT)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Indianapolis Motor Speedway" },
      {
        label: "Where",
        text: "Speedway, Indiana, USA",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Track",
        text: "2.5-mile (4 km) oval",
        sourceUrl: INDYCAR_EVENT
      },
      { label: "Site", text: "About 253 acres", sourceUrl: FAMILY_GUIDE },
      {
        label: "Races in 2027",
        text: "Indianapolis road course, May 14–15. Indianapolis 500, May 30.",
        wide: true,
        sourceUrl: MONTH_OF_MAY
      },
      {
        label: "Official names",
        text: "Sonsio Grand Prix (road course). 111th Running of the Indianapolis 500 presented by Gainbridge.",
        wide: true,
        sourceUrl: MONTH_OF_MAY
      },
      {
        label: "Nearest airport",
        text: "Indianapolis International Airport (IND), about 13 miles (21.6 km)",
        wide: true
      },
      {
        label: "Downtown Indianapolis",
        text: "About 5 miles (8.6 km)",
        wide: true
      },
      { label: "Town of Speedway", text: "About 1.5 miles (2.4 km)" },
      { label: "Seating capacity", text: "Not listed yet" }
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
              lead: "Layout:",
              text: "2.5-mile oval with four corners, each banked 9°12′."
            },
            { lead: "Straights:", text: "5/8 mile (about 1 km)." },
            {
              lead: "Indianapolis 500:",
              text: "200 laps, 500 miles (805 km)."
            },
            {
              lead: "Crowd in 2026:",
              text: "the speedway described it as a capacity crowd of 350,000."
            },
            {
              lead: "Winners:",
              text: "2025 Alex Palou. 2024 and 2023 Josef Newgarden. 2022 Marcus Ericsson. 2021 Helio Castroneves."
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
    sourceUrl: TRANSPORT,
    blocks: [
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
              text: "about 13 miles (21.6 km), about 27 minutes by car."
            },
            {
              lead: "Downtown Indianapolis:",
              text: "about 5 miles (8.6 km), about 15 minutes by car."
            },
            {
              lead: "Town of Speedway:",
              text: "about 1.5 miles (2.4 km), about 5 minutes by car. Within walking distance."
            },
            {
              lead: "Chicago O'Hare International Airport (ORD):",
              text: "about 200 miles (322.6 km), about 4 hours 20 minutes by car. Hire a car and take I-65. A long-distance gateway only. Not for race morning."
            }
          ]
        }
      },
      {
        paragraphs: [
          "The speedway runs paid shuttles on Race Day from the airport lot and a downtown lot. See the next section."
        ]
      }
    ]
  },
  gettingAround: {
    key: "getting-around",
    title: "Getting around on race weekend",
    sourceUrl: TRANSPORT,
    blocks: [
      {
        paragraphs: [
          "This is the speedway's current plan for the Indianapolis 500. Some of its wording is still from 2026. The speedway hasn't published a 2027 plan yet, so check again in spring 2027."
        ]
      },
      {
        list: {
          title: "Race-day shuttle (Indianapolis 500 only)",
          items: [
            "Two lots: Indianapolis International Airport lot (1904 S High School Road) and a downtown lot (402 Kentucky Avenue).",
            "Shuttle pass: US$50. Parking at the lot is US$20 a vehicle and is not included. The airport lot takes cards only. The downtown lot takes cash or card.",
            "Lots open at 6:00 AM ET. Shuttles to the speedway run from 7:00 AM to about 12:30 PM ET. Return shuttles leave from 50 laps to go and keep running until two hours after the race.",
            "The shuttles run on school buses.",
            "Shuttles drop you at the Main Gate lot, across from Gate 2.",
            "Everyone needs a pass. Vans with ramps are available.",
            IMS_SHUTTLE_PASS_TEXT
          ]
        }
      },
      {
        list: {
          title: "Rideshare and taxi",
          items: [
            "Drop-off and pick-up on Indianapolis 500 race day is at 10th and Polco Streets.",
            "On other May days it is at Lot 3P."
          ]
        }
      },
      {
        list: {
          title: "Bikes",
          items: [
            "Bike parking is outside Gates 1, 6 and 9. Bikes aren't allowed inside the gates."
          ]
        }
      },
      {
        list: {
          title: "Driving and parking",
          items: [
            "All parking is pre-purchased only. The parking page shows a banner saying 2027 Race Day parking is sold out. In the same table, some lots (Lot 1C, the bus lot and motorcycle parking) still showed Buy Now. Check the official parking page. Checked December 7, 2026.",
            "Lots are on Georgetown Road, 16th Street and 30th Street.",
            "Roads between 16th Street and Olin Avenue close to inbound traffic from about 11:00 AM ET on race day.",
            "In 2026, Georgetown Road south of 25th Street closed at 5:00 AM ET, and northbound Polco Street was closed from 10th Street.",
            [
              "The speedway's 2027 map notes the 16th Street bridge over the White River is closed. The 2027 parking map isn't published yet; the ",
              link("speedway's parking page", PARKING),
              " shows the 2026 map in its place (checked December 13, 2026)."
            ],
            "Other May days: Legends Day has free parking in the infield, and paid parking in Lot 2 (US$10). Qualifying weekend has free parking at Turn 3 and in Lot 7, and paid parking in Lot 2, the Main Gate lot and Lot 3G (US$15). Practice has free parking in the infield and Lot 7. Part of the speedway's parking page still shows 2026 dates, so check the date before you buy.",
            "After the race, expect to be held in the lot for around two hours, until the crowd on foot has cleared."
          ]
        }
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
          "Pick an area first, then check how you'll reach the speedway."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Downtown Indianapolis:",
              text: "about 5 miles (8.6 km) from the speedway, about 15 minutes by car. The downtown shuttle lot is here."
            },
            {
              lead: "Town of Speedway:",
              text: "about 1.5 miles (2.4 km) from the speedway. Within walking distance."
            },
            {
              lead: "Near the airport:",
              text: "about 13 miles (21.6 km) from the speedway, about 27 minutes by car. The airport shuttle lot is here."
            }
          ]
        }
      },
      {
        paragraphs: [
          [
            "For accommodation listings, the speedway points fans to ",
            link("Visit Indy", VISIT_INDY),
            ", the official visitor organisation."
          ]
        ]
      },
      {
        list: {
          title: "Camping at the speedway (Indianapolis 500 only)",
          items: [
            "RV and tent camping in lots on Georgetown Road, 16th Street and 30th Street.",
            "Four-day passes run Thursday to Sunday, May 27–30, 2027. Check-in is from 7:00 AM ET on Thursday. Leave by 12:00 PM ET on Monday, May 31.",
            "Staging starts at 3:00 PM ET on Wednesday, May 26, in Lot 1C or the Main Gate lot.",
            "Qualifying-weekend camping runs Friday to Sunday, May 21–23, 2027.",
            "An RV pass includes six wristbands. A tent pass includes four.",
            "Almost every lot is sold out. On December 7, 2026, only Lot 1C wasn't marked sold out.",
            "Camping prices: Not listed yet."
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
          "Grandstand prices and sold-out lists are on the race page above."
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Indianapolis road course",
    ...IMS_ROAD_COURSE_FAN_BLOCK_TEXT
  },
  faq: [
    {
      question: "How far is the speedway from Indianapolis airport?",
      answer:
        "About 13 miles (21.6 km) by road, about 27 minutes by car in free-flowing traffic."
    },
    {
      question: "Can I walk to the speedway from the town of Speedway?",
      answer:
        "The town is about 1.5 miles (2.4 km) away. The speedway describes it as walk-in distance. Allow extra time on race day."
    },
    {
      question: "Can I camp at the speedway?",
      answer:
        "Yes, for the Indianapolis 500 and the qualifying weekend. Almost every camping lot is sold out for 2027. Checked December 7, 2026."
    },
    {
      question: "Is there a museum?",
      answer:
        "Yes. Entry is separate from race tickets: adults US$25, youth 6–16 US$18, children 5 and under free."
    },
    {
      question: "Does the speedway take cash?",
      answer:
        "No. It is cashless, so bring a card or use tap to pay. There is a cash-to-card machine in Pagoda Plaza."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Transportation options", TRANSPORT),
          " and ",
          source("Directions by day", DIRECTIONS)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Indy 500 parking info", PARKING),
          ", ",
          source("Camping", CAMPING),
          " and ",
          source("Race Day shuttle passes", SHUTTLES)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [source("Shuttle FAQs", SHUTTLE_FAQS)]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("Lodging", LODGING),
          ", ",
          source("Family guide", FAMILY_GUIDE),
          " and ",
          source("Plan ahead", PLAN_AHEAD)
        ]
      },
      {
        publisher: "Indianapolis Motor Speedway",
        text: [
          source("2027 master map (PDF)", MASTER_MAP),
          " and the ",
          source("2026 Indianapolis 500 race report", RACE_REPORT)
        ]
      },
      {
        publisher: "IndyCar",
        text: [source("Indianapolis 500 event page", INDYCAR_EVENT)]
      },
      { publisher: "Visit Indy", text: [source("visitindy.com", VISIT_INDY)] }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

/** Where each stand sits, from the speedway's 2027 map. Null: not mapped. */
const STAND_ZONES: Record<string, string | null> = {
  "South Terrace": null,
  "North Vista": "north",
  "Northeast Vista, backstretch (sections 26–37)": "back",
  "G Stand": "t2",
  "South Vista": "south",
  "H Stand": "front",
  "J Stand": "front",
  "Tower Terrace": "front",
  "Pit Road Terrace": null,
  "Northeast Vista, turn (sections 1–25)": "t3",
  "Northwest Vista": "t4",
  "Southeast Vista": "t2",
  "C Stand": "front",
  "A Stand": "front",
  "B Stand": "front",
  "E Stand": "t1",
  Paddock: "front",
  "Southwest Vista": "t1",
  "Vista decks": null
}

const standRow = (
  name: string,
  status: IndyCarStandStatus,
  prices: IndyCarStandCard["prices"],
  cover: string | null
): IndyCarStandRow => {
  const zoneId = STAND_ZONES[name] ?? null
  return {
    name,
    zoneId,
    positionConfidence: zoneId ? "approximate" : "unmapped",
    status,
    prices: prices.map(price => ({ ...price, ...priceRange(price.text) })),
    cover
  }
}

const LAPS = 200
const RACE_DISTANCE_KM = 805

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: LAPS,
    distanceKm: RACE_DISTANCE_KM,
    startTime: null,
    scheduleProvisional: false,
    lowestPrice: { amount: 55, currency: "USD", blankReason: null }
  },
  heroDateText: "Sunday, May 30, 2027",
  keyFactsDates: `Race day Sunday, May 30, 2027. Month of May: ${factText(RACE_PAGE.atAGlance, "Month of May at the speedway")}.`,
  placeText: "Speedway, Indiana, USA",
  tiles: [
    {
      icon: "calendar",
      label: "Race day",
      value: "Sunday, May 30, 2027",
      meta: `Race start: ${factText(RACE_PAGE.atAGlance, "Race start")}`
    },
    {
      icon: "calendar",
      label: "Month of May",
      value: factText(RACE_PAGE.atAGlance, "Month of May at the speedway"),
      meta: "Practice, qualifying, Carb Day and Legends Day"
    },
    {
      icon: "gauge",
      label: "Track",
      value: factText(RACE_PAGE.atAGlance, "Track"),
      meta: "Four corners, each banked 9°12′"
    },
    {
      icon: "flag",
      label: "Race distance",
      value: `${LAPS} laps, ${formatDistanceKm(RACE_DISTANCE_KM, { style: "long" })}`
    },
    {
      icon: "plane",
      label: "Nearest airport",
      value: "Indianapolis International Airport (IND)",
      meta: "About 13 miles (21.6 km)"
    },
    {
      icon: "ticket",
      label: "Race day from",
      value: "US$55 general admission",
      meta: "Reserved seats from US$86"
    },
    {
      icon: "users",
      label: "Children",
      value: "15 and under free",
      meta: "With a paying adult in general admission areas. A reserved seat needs a ticket at any age."
    },
    {
      icon: "parking",
      label: "Race Day parking",
      value: "Sold-out banner on the parking page",
      meta: "Some lots still showed Buy Now (checked December 7, 2026)",
      state: "warn"
    }
  ],
  tileRowLabels: [
    "Race day",
    "Race start",
    "Month of May at the speedway",
    "Track",
    "Distance",
    "Reserved seats",
    "Children",
    "Race Day parking"
  ],
  trackCaption: factText(RACE_PAGE.atAGlance, "Track"),
  priceCards: [
    {
      title: "General admission, Race Day",
      covers: onDay("2027-05-30"),
      price: 55,
      summary: "Infield mounds only, first come, first served.",
      includes: [
        {
          included: true,
          text: "15 and under free with a paying adult in general admission areas."
        },
        {
          included: true,
          text: "Collapsible chairs and wagons are allowed on Race Day."
        },
        { included: false, text: "No grandstand access." }
      ],
      foot: "US$70 at event-day pricing."
    },
    {
      title: "Reserved seat, Race Day",
      covers: onDay("2027-05-30"),
      price: 86,
      from: true,
      summary: "Reserved seats come with a guaranteed seat.",
      includes: [
        {
          included: true,
          text: "A reserved seat includes general admission access to the mounds."
        },
        {
          included: false,
          text: "Many grandstands are sold out in all three price windows."
        }
      ],
      footLink: { text: "Compare the stands", sectionKey: "where-to-sit" },
      featured: true
    },
    {
      title: "Snake Pit wristband",
      covers: onDay("2027-05-30"),
      price: 50,
      summary: "Wristband, 18 and over.",
      includes: [{ included: false, text: "Not valid for gate admission." }],
      foot: "Snake Pit line-up is not announced yet."
    }
  ],
  sellerCta: "Buy from the Speedway",
  seating: {
    pick: "zone",
    zones: [
      { id: "front", label: "Main straight (pit side)" },
      { id: "t1", label: "Turn 1" },
      { id: "south", label: "South short chute" },
      { id: "t2", label: "Turn 2" },
      { id: "back", label: "Backstretch" },
      { id: "t3", label: "Turn 3" },
      { id: "north", label: "North short chute" },
      { id: "t4", label: "Turn 4" }
    ],
    stands: [
      ...STANDS_ON_SALE.map(item =>
        standRow(item.name, "on_sale", item.prices, item.facts.join(" "))
      ),
      ...SOLD_OUT_STANDS.map(item => standRow(item.name, "sold_out", [], null))
    ],
    mapNote:
      "Zones are approximate and placed from the stand list the Speedway publishes.",
    callout:
      "A reserved seat includes general admission access to the mounds. Expect a lot of stairs in the stands."
  },
  mapKey: [
    { title: "Airport shuttle lot", text: "1904 S High School Road." },
    { title: "Downtown shuttle lot", text: "402 Kentucky Avenue." },
    {
      title: "Rideshare and taxi point",
      text: "10th and Polco Streets, on Indianapolis 500 race day."
    }
  ],
  airports: [
    {
      code: "IND",
      name: "Indianapolis International Airport",
      distanceKm: 21.6,
      notes: [
        "About 27 minutes by car.",
        "Race-day shuttle from the airport lot."
      ]
    },
    {
      code: "ORD",
      name: "Chicago O'Hare International Airport",
      distanceKm: 322.6,
      notes: [
        "About 4 hours 20 minutes by car. Hire a car and take I-65.",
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
      note: "About 15 minutes by car. The downtown shuttle lot is here."
    },
    {
      name: "Near the airport",
      distanceKm: 21.6,
      note: "About 27 minutes by car. The airport shuttle lot is here."
    }
  ],
  travelModes: [
    travelMode(
      CIRCUIT_GUIDE.gettingAround,
      "bus",
      "Race-day shuttle (Indianapolis 500 only)"
    ),
    travelMode(CIRCUIT_GUIDE.gettingAround, "car", "Driving and parking"),
    travelMode(CIRCUIT_GUIDE.gettingAround, "rideshare", "Rideshare and taxi"),
    travelMode(CIRCUIT_GUIDE.gettingAround, "bike", "Bikes"),
    travelMode(
      CIRCUIT_GUIDE.whereToStay,
      "camping",
      "Camping at the speedway (Indianapolis 500 only)"
    )
  ],
  travelNotes: [
    ...paragraphsOf(CIRCUIT_GUIDE.gettingAround),
    ...paragraphsOf(CIRCUIT_GUIDE.gettingThere).slice(1),
    ...paragraphsOf(CIRCUIT_GUIDE.whereToStay)
  ]
}

export const INDIANAPOLIS_MOTOR_SPEEDWAY: IndyCarVenue = {
  slug: "indianapolis-motor-speedway",
  name: "Indianapolis Motor Speedway",
  status: "built",
  eventName: INDY500_2027_DISPLAY_TITLE,
  weekend: { start: "2027-05-18", end: "2027-05-30" },
  raceDays: ["2027-05-30"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
