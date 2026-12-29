import { passFor, unknownCoverage } from "@/lib/ticket-coverage"
import { factText, paragraphsOf, travelMode } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarContentSection,
  IndyCarFanBlock,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarStandRow,
  IndyCarTemplate,
  IndyCarTravelMode,
  IndyCarVenue
} from "./types"

/**
 * Streets of St. Petersburg: the 2027 IndyCar race page, then the circuit's
 * IndyCar guide. Prices and what is on sale are as of December 7, 2026.
 */

const CHECKED_ON = "2026-12-07"

const gp = (path: string) => `https://www.gpstpete.com${path}`

const TICKET_OPTIONS = gp("/buy-tickets/ticket-options")
const A_Z_GUIDE = gp("/plan-your-visit/a-z-info-guide")
const TRAVEL_OPTIONS = gp("/plan-your-visit/travel-options")
const SEATING_GUIDE = gp("/seating-guide")
const KNOW_BEFORE_YOU_GO_2026 = gp("/knowbeforeyougo")
const INDYCAR_EVENT = "https://www.indycar.com/Schedule/2027/St-Petersburg"
const INDYCAR_EVENT_2026 = "https://www.indycar.com/Schedule/2026/St-Petersburg"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const RACE_REPORT =
  "https://www.indycar.com/news/2026/03/03-01-nics-race-stpete"
const CITY_ROAD_CLOSURES = "https://www.stpete.org/news_detail_T30_R1602.php"
const TICKETS_ON_SALE =
  "https://www.indycar.com/news/2026/10/10-22-stpete-tickets"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** The race title as the race page shows it. */
export const ST_PETERSBURG_2027_DISPLAY_TITLE = "IndyCar St. Petersburg 2027"

/** "IndyCar race at St. Petersburg, March 5–7", the race in 2027. */
const RACE_IN_2027 = `IndyCar race at St. Petersburg, March 5–7`

const TRIPADVISOR =
  "https://www.tripadvisor.com/Attraction_Review-g34607-d6485224-Reviews-Firestone_Grand_Prix_of_St_Petersburg-St_Petersburg_Florida.html"
const TRACKFORUM =
  "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/6986737-gp-of-st-pete-general-admission-or-granstands"
const trackforum = (post: string) => `${TRACKFORUM}?p=${post}#post${post}`
const STADIUM_JOURNEY =
  "https://www.stadiumjourney.com/stadiums/streets-of-st-petersburg-s900"
const reddit = (thread: string, comment: string) =>
  `https://www.reddit.com/r/INDYCAR/comments/${thread}/comment/${comment}/`

/** The "What fans say" block of the St. Petersburg race page. */
export const ST_PETERSBURG_FAN_BLOCK_TEXT: IndyCarFanBlock = {
  intro:
    "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
  cards: [
    {
      title: "Advertising banners and general admission",
      text: 'Fans in 2024 and 2026 said advertising banners on the fences made general admission hard to use. One visitor in March 2026 wrote, "If you don\'t have grandstand seats then you will see ZERO." A visitor in March 2024 said, "The organizers placed advertising banners around the majority of the track. Impossible to see over! Spectators were climbing trees and struggling to find any way to see the race they paid to get into." A comment in January 2023 was, "The banners covering the fencing makes it really hard to even see the cars on the track. Not many vantage points."',
      reports: [
        {
          label: "Fan report · March 2026",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · March 2024",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · January 2023",
          links: [link("TrackForum", trackforum("6986759"))]
        }
      ]
    },
    {
      title: "Where to sit",
      text: 'Fans often recommend a grandstand, especially at Turn 1 or Turn 10. One comment in January 2023 was, "Turn 10 grandstands, at the end of the backstretch, are my preferred seats, and are where you\'ll find me a few weeks from now. Bigscreen is right in front of you to follow the action, lots of overtaking and attempted overtaking happening in front of you, nice view of the harbor, the sun isn\'t in your face, and not far away is the floating bar area which is fun to visit." Another was, "I\'ve been to this race a few times and recommend grandstand seating. Anywhere in the turn 1 stands or high up on the frontstretch stands towards turn 1." A visitor in March 2018 who sat in Grandstand 4, at the start/finish, said "those seats only show you the airport runway straightaway at a long distance, and the back of the pit boxes block seeing the crew activity. And the bleacher-type seats face *directly* into the sun." A comment in September 2025 said, "You really only want seats for the race itself, but you _do_ want them. The best view is probably outside Turn 1, as they all come screaming at you on start and restarts. If you like the ceremonies and pit action, choose the main grandstand instead. The Turn 10 stand is also a good place for race action, and tends to attract an enthusiastic and knowledgeable crowd (and you\'re at a slightly better angle for the Florida sun)." Another was, "Turn 1 and PL 7 grandstands are best. Turn 10 is ok, too, especially if you can get seats closest to the turn so you can see up the track as the approach and pass by."',
      reports: [
        {
          label: "Fan report · January 2023",
          links: [
            link("TrackForum", trackforum("6986783")),
            link("TrackForum", trackforum("6987009"))
          ]
        },
        {
          label: "Fan report · March 2018",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · September 2025",
          links: [
            link("r/INDYCAR", reddit("1ngu9j6", "nebi5sm")),
            link("r/INDYCAR", reddit("1ngu9j6", "ne8bre8"))
          ]
        }
      ]
    },
    {
      title: "Friday and walking the circuit",
      text: 'Friday is often described as the easier day, with open grandstands and closer access to the cars. A visitor in March 2019 wrote, "We were there Friday for practice,WOW so awesome rubbing shoulders with the drivers and their crews." A comment in January 2023 said, "For Friday and Saturday, as I recall, all grandstands are open to whomever wants to show up and sit there." Another was, "Friday - anything goes, general admission only" and "Definitely a lot of walking if you want to see everything." A comment in September 2025 said, "Plan to roam around on Friday and Saturday. They should allow anyone in the IndyCar paddock on Friday." And: "Friday is sit wherever you want, which is good."',
      reports: [
        {
          label: "Fan report · March 2019",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · January 2023",
          links: [
            link("TrackForum", trackforum("6986783")),
            link("TrackForum", trackforum("6987255"))
          ]
        },
        {
          label: "Fan report · September 2025",
          links: [
            link("r/INDYCAR", reddit("1ngu9j6", "nebi5sm")),
            link("r/INDYCAR", reddit("1ngu9j6", "ne8bre8"))
          ]
        }
      ]
    },
    {
      title: "Walk-up spots and the sun",
      text: 'A comment in January 2024 said, "Sunscreen and a hat are a must! It can get really hot and very sunny in the stands. Prepare for sun." It also pointed to "a spot between turns 9 & 10 on the back stretch right at the bend behind Al Lang stadium" Another comment that month said, "Pioneer park near turns near turns 8-9 is nice. Can sit in some shade. Relax in the grass. Get pretty close to the cars." A comment in September 2025 said, "The park at the north end of the track is a great shady comfortable place to get an up-close look at cars on track. The other really good walk-up is between Mahaffey and the Dali, as they go into Turn 10."',
      reports: [
        {
          label: "Fan report · January 2024",
          links: [
            link("r/INDYCAR", reddit("1965y3h", "khrrkrp")),
            link("r/INDYCAR", reddit("1965y3h", "khrltmp"))
          ]
        },
        {
          label: "Fan report · September 2025",
          links: [link("r/INDYCAR", reddit("1ngu9j6", "nebi5sm"))]
        }
      ]
    },
    {
      title: "Parking and the shuttle",
      text: 'A visitor in April 2021 "felt safe leaving our car at Tropicana field and taking the shuttle." A visitor in March 2018 wrote, "Park at Tropicana Field, take the free shuttles!" A 2024 report said, "Access is the ONLY complaint one may have about the Grand Prix of St. Petersburg, but even with the limited parking, it isn\'t hard to find a place to park on race day." A comment in February 2024 said, "Parking is easy at the stadium. Shuttles in the morning are good. We walked back after the race (maybe a mile) because we didn\'t care to wait what could have been 2+ hours." Another, in January 2024, was, "my hot tip there is after the race to just walk back from the track as it’s not that far and you’ll avoid any queues for the buses."',
      reports: [
        {
          label: "Fan report · April 2021",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · March 2018",
          links: [link("Tripadvisor", TRIPADVISOR)]
        },
        {
          label: "Fan report · March 2024",
          links: [link("Stadium Journey", STADIUM_JOURNEY)]
        },
        {
          label: "Fan report · February 2024",
          links: [link("r/INDYCAR", reddit("1avrf4k", "krcljht"))]
        },
        {
          label: "Fan report · January 2024",
          links: [link("r/INDYCAR", reddit("1965y3h", "khsh7lx"))]
        }
      ]
    }
  ],
  footer:
    "Based on reports from 16 fans on Tripadvisor, TrackForum, Stadium Journey and r/INDYCAR, March 2018 to March 2026. Last checked December 7, 2026."
}

const tip = (
  lead: string,
  text: string,
  sourceLabel: string,
  sourceUrl: string
) => ({ lead, text, sourceLabel, sourceUrl, dated: CHECKED_ON })

const RACE_PAGE: IndyCarRacePage = {
  title: ST_PETERSBURG_2027_DISPLAY_TITLE,
  statusText:
    "Three-day tickets on sale since October 23, 2026. Race starts 12:00 PM ET on Sunday, March 7, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "The IndyCar season opens on the streets of downtown St. Petersburg, Florida, on March 5–7, 2027. Race day is Sunday, March 7. The circuit is a temporary street circuit that includes a stretch of Albert Whitted Airport runway.",
          "Palou won the 2026 race by 12.4948 seconds, the largest winning margin in 23 editions. Only three-day tickets are on sale so far, and single-day tickets go on sale January 7, 2027. The race starts at 12:00 PM ET; practice, qualifying and gate times are not yet published for 2027."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      {
        label: "Race",
        text: "IndyCar race at St. Petersburg. The season opener.",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Official name",
        text: "Firestone Grand Prix of St. Petersburg",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Circuit",
        text: "Streets of St. Petersburg, downtown St. Petersburg, Florida",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race weekend",
        text: "Friday, March 5 to Sunday, March 7, 2027",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race day",
        text: "Sunday, March 7, 2027",
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Race start",
        text: "12:00 PM ET",
        sourceUrl: INDYCAR_SCHEDULE
      },
      {
        label: "Distance",
        text: "Not announced yet. In 2026 the race was 100 laps, about 180 miles (290 km).",
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Three-day tickets",
        text: "Grandstand from US$150 (adult). General admission US$95 (adult). Taxes and fees included.",
        wide: true,
        sourceUrl: TICKET_OPTIONS
      },
      {
        label: "Single-day tickets",
        text: "Go on sale January 7, 2027",
        sourceUrl: TICKET_OPTIONS
      },
      {
        label: "Paddock",
        text: "From US$55 for a single day",
        sourceUrl: TICKET_OPTIONS
      },
      {
        label: "Official seller",
        text: "The organiser, through its official site",
        wide: true,
        sourceUrl: TICKET_OPTIONS
      }
    ],
    note: [
      link("Find tickets", TICKET_OPTIONS),
      " on the official St. Petersburg Grand Prix site (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    blocks: [
      {
        paragraphs: [
          "The race start is published; practice, qualifying and gate times are not yet published for 2027. The organiser's guide shows gate opening as to be determined."
        ]
      },
      {
        days: [
          {
            date: "2027-03-05",
            dateText: "Friday, March 5",
            items: [
              {
                text: '"Green Flag Friday". The paddock is open to all fans. Grandstand seating is first come, first served for everyone. Session times: Not listed yet.'
              }
            ]
          },
          {
            date: "2027-03-06",
            dateText: "Saturday, March 6",
            items: [{ text: "Session times: Not listed yet" }]
          },
          {
            date: "2027-03-07",
            dateText: "Sunday, March 7",
            items: [
              {
                time: "12:00 PM",
                text: "Race. IndyCar's schedule lists the start at 12:00 PM ET."
              }
            ]
          }
        ]
      },
      {
        paragraphs: [
          "In 2026 the weekend ran February 27 to March 1, with two events the Thursday before. These are last year's events, not a 2027 promise:"
        ]
      },
      {
        list: {
          items: [
            "A 5K run on the track, Thursday, February 26, 2026.",
            "A free INDYCAR Party in the Park, Thursday, February 26, 2026, 4:00 PM–7:00 PM local time, in North Straub Park."
          ]
        }
      },
      { paragraphs: ["Support races for 2027: Not listed yet."] }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKET_OPTIONS,
    blocks: [
      {
        paragraphs: [
          "Buy from the organiser through the official site. Prices include taxes and fees. Three-day tickets went on sale on October 23, 2026."
        ]
      },
      {
        paragraphs: [
          {
            lead: "Three-day grandstand tickets.",
            text: "The organiser lists three price tiers. A grandstand ticket includes a reserved seat on Saturday and Sunday. On Friday, grandstands are first come, first served for everyone."
          }
        ]
      },
      {
        table: {
          columns: ["Tier", "Adult", "Junior (12 and under)"],
          rows: [
            ["Highest", "US$185", "US$165"],
            ["Middle", "US$170", "US$150"],
            ["Lowest", "US$150", "US$130"]
          ]
        }
      },
      { paragraphs: ["Which grandstands are in which tier: Not listed yet."] },
      {
        list: {
          title: "Three-day general admission",
          items: ["Adult US$95. Junior (12 and under) US$85."]
        }
      },
      {
        paragraphs: [
          {
            lead: "Single-day tickets:",
            text: "Go on sale January 7, 2027. Only three-day tickets are on the ticket page so far."
          }
        ]
      },
      {
        list: {
          title: "Paddock passes",
          items: [
            "Pit and Firestone INDYCAR Paddock, three days: US$170. Ages 18 and over. Only with a three-day grandstand ticket.",
            "Firestone INDYCAR Paddock, two days: US$85.",
            "Firestone INDYCAR Paddock, single day: US$55.",
            "The paddock is open to all fans on Green Flag Friday."
          ]
        }
      },
      {
        list: {
          title: "Good to know",
          items: [
            'No refunds or exchanges. The organiser says the series "will make their best efforts to compete in the rain".',
            "You can upgrade a ticket on site, if upgrades are available, at the Gate 5 booth or the Mahaffey Theater box office."
          ]
        }
      }
    ]
  },
  whereToSit: {
    key: "where-to-sit",
    title: "Where to sit",
    sourceUrl: SEATING_GUIDE,
    blocks: [
      {
        paragraphs: [
          "This comes from the organiser's seating guide. The guide may not yet reflect 2027, so check it again before you buy."
        ]
      },
      {
        list: {
          title: "Grandstands",
          items: [
            {
              lead: "Pit Lane Grandstands 3 to 7:",
              text: "along the front stretch. Grandstand 3 is at the pit entrance, Grandstand 4 is at the start/finish line and Grandstand 7 is at the pit exit. You see pit stops and the run from Turn 14 to Turn 1."
            },
            {
              lead: "Turn 1 grandstand:",
              text: "you see cars brake off the straight. The organiser says this is where the most passing happens."
            },
            {
              lead: "Turn 10 grandstand:",
              text: "it overlooks the Bayshore Drive braking zone. The west side has the best view of cars approaching."
            },
            {
              lead: "Upper rows",
              text: "give the best perspective, says the organiser."
            }
          ]
        }
      },
      {
        list: {
          title: "General admission viewing areas",
          items: [
            {
              lead: "Festival Plaza:",
              text: "between the Mahaffey Theater and The Dalí Museum. It is the braking zone for Turn 10, with video boards."
            },
            {
              lead: "Horse Soldier Bourbon Waterside Club:",
              text: "a floating dock near Turns 11–12. Open to everyone."
            },
            {
              lead: "Ultra Party Pit:",
              text: "a trackside beer garden by pit-in."
            },
            { lead: "Pioneer Park:", text: "shade, at Turns 7–9." },
            {
              lead: "NUTRL Victory Garden:",
              text: "across from Victory Circle, by pit exit. Turn 1 braking."
            },
            {
              lead: "Speed Zone:",
              text: "the family area, near Turns 5–6 and the Firestone Bridge."
            },
            "In 2026 the guide also named a Trackside Nowadays Club north of Al Lang Stadium and a Turn 1 viewing area."
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: the view and price for each individual grandstand."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    sourceUrl: A_Z_GUIDE,
    blocks: [
      {
        paragraphs: [
          "From the organiser's rules. Everything is subject to inspection."
        ]
      },
      {
        list: {
          title: "Allowed",
          items: [
            "Aerosol sunscreen.",
            "Binoculars, and cameras with a small case.",
            "Tripods and monopods outside the grandstands.",
            "Purses, backpacks and small bags.",
            "Refillable bottles.",
            "Seat cushions.",
            "Strollers.",
            "Umbrellas that don't block views.",
            "Service animals."
          ]
        }
      },
      {
        list: {
          title: "Not allowed",
          items: [
            "Coolers, and outside food and drink.",
            "Folding chairs and stadium seats.",
            "Glass, and large bags.",
            "Camera lenses over 25 cm (10 inches).",
            "Drones.",
            "Pets (service animals only).",
            "Bikes and scooters.",
            "Banners, inflatables, noise makers and poles.",
            "Alcohol. None may be brought in, and buyers must be 21 or over."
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
            "Redeem paddock passes early.",
            "The organiser says the lines are shorter earlier in the weekend. Saturday and Sunday paddock passes can be redeemed together.",
            "Grand Prix of St. Petersburg ticket options",
            TICKET_OPTIONS
          ),
          tip(
            "Friday is open seating.",
            "Friday grandstand seating is open to everyone, first come, first served.",
            "Grand Prix of St. Petersburg ticket options",
            TICKET_OPTIONS
          ),
          tip(
            "Use the official transport.",
            "SunRunner buses stop at Gate 1 and near Gate 5, with service until midnight. The Looper trolley is free through the weekend. See Getting there below.",
            "Grand Prix of St. Petersburg travel options",
            TRAVEL_OPTIONS
          ),
          tip(
            "Know which gate you need.",
            "Spectator Gate 1 is at 1st Avenue S and 1st Street S. Gate 5 is at 5th Avenue S and 2nd Street N. A hand stamp and your digital ticket let you re-enter.",
            "Grand Prix of St. Petersburg A–Z info guide",
            A_Z_GUIDE
          ),
          tip(
            "Cross the track on foot only where allowed.",
            "Ground-level crossings open at set times. Otherwise use the walkover bridges.",
            "Grand Prix of St. Petersburg A–Z info guide",
            A_Z_GUIDE
          )
        ]
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: IndyCar St. Petersburg",
    ...ST_PETERSBURG_FAN_BLOCK_TEXT
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT,
    blocks: [
      {
        paragraphs: [
          "The Firestone Grand Prix of St. Petersburg was on Sunday, March 1, 2026. It was 100 laps."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Alex Palou (Chip Ganassi). He started fourth, led 59 laps and won by 12.4948 seconds, the largest margin in 23 editions. It was his 20th career win, in his 99th start."
            },
            {
              lead: "Next:",
              text: "Scott McLaughlin was second and won the pole award. Christian Lundgaard was third after starting 12th. Kyle Kirkwood was fourth and Pato O'Ward fifth."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race in St. Petersburg?",
      answer:
        "The weekend is March 5–7, 2027. The race is on Sunday, March 7, 2027. It is the season opener."
    },
    {
      question: "What time does the race start?",
      answer:
        "12:00 PM ET on Sunday, March 7, 2027, as IndyCar's schedule lists it. Practice, qualifying and gate times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        "Three-day grandstand tickets are US$150 to US$185 for adults, and three-day general admission is US$95. Prices include taxes and fees. Junior (12 and under) prices are lower."
    },
    {
      question: "Is there a single-day ticket?",
      answer:
        "Not on sale yet. Single-day tickets go on sale January 7, 2027, and only three-day tickets are on the ticket page so far. Paddock passes come in single-day, two-day and three-day versions."
    },
    {
      question: "Can I bring a cooler or a folding chair?",
      answer:
        "No. The organiser's rules don't allow coolers, outside food and drink, or folding chairs. Refillable bottles are allowed."
    },
    {
      question: "Can I bring alcohol?",
      answer: "No. None may be brought in. Buyers must be 21 or over."
    },
    {
      question: "Where do I park?",
      answer:
        "The organiser says city garages will be available. The 2027 prices are not published yet. See Getting there below for the 2026 prices."
    },
    {
      question: "What happens if it rains?",
      answer:
        'There are no refunds or exchanges. The organiser says the series "will make their best efforts to compete in the rain".'
    },
    {
      question: "Is the Friday paddock open to everyone?",
      answer:
        "Yes. The organiser says the paddock is open to all fans on Green Flag Friday."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Grand Prix of St. Petersburg",
        text: [
          source("ticket options", TICKET_OPTIONS),
          ", ",
          source("A–Z info guide", A_Z_GUIDE),
          ", ",
          source("seating guide", SEATING_GUIDE),
          ", ",
          source("know before you go (2026 edition)", KNOW_BEFORE_YOU_GO_2026)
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
          source("St. Petersburg 2027 event page", INDYCAR_EVENT),
          ", ",
          source("St. Petersburg 2026 event page", INDYCAR_EVENT_2026),
          ", ",
          source("2026 race report", RACE_REPORT),
          " and ",
          source("2027 tickets on sale, October 22, 2026", TICKETS_ON_SALE)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Streets of St. Petersburg" },
      {
        label: "Where",
        text: "Downtown St. Petersburg, Florida, USA",
        wide: true
      },
      {
        label: "Type",
        text: "Temporary street circuit, including a stretch of Albert Whitted Airport runway",
        wide: true
      },
      {
        label: "Length",
        text: "1.8 miles (2.9 km)",
        sourceUrl: INDYCAR_EVENT_2026
      },
      {
        label: "Turns",
        text: "14 (five left, nine right)",
        sourceUrl: INDYCAR_EVENT_2026
      },
      {
        label: "Race in 2027",
        text: RACE_IN_2027,
        wide: true,
        sourceUrl: INDYCAR_EVENT
      },
      {
        label: "Nearest airports",
        text: "Tampa International Airport (TPA), about 22 miles (35.6 km). St. Pete–Clearwater International Airport (PIE), about 13 miles (21.5 km).",
        wide: true
      },
      {
        label: "Public transport",
        text: "SunRunner bus, with stops at Gate 1 and near Gate 5",
        wide: true,
        sourceUrl: TRAVEL_OPTIONS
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
              text: "1.8 miles (2.9 km), as published by IndyCar."
            },
            { lead: "Turns:", text: "14, five left and nine right." },
            {
              lead: "Layout:",
              text: "a long front straight, then a tight right at Turn 1 and a quick left at Turn 2, where IndyCar says many drivers have run into trouble. Two other long straights give overtaking chances."
            },
            {
              lead: "Setting:",
              text: "the streets of downtown St. Petersburg and a section of Albert Whitted Airport runway."
            },
            {
              lead: "Race distance:",
              text: "not announced for 2027. The 2026 race was 100 laps, about 180 miles (290 km)."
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
    sourceUrl: TRAVEL_OPTIONS,
    blocks: [
      {
        paragraphs: [
          "The circuit is at 1st Street S and 5th Avenue S, in downtown St. Petersburg."
        ]
      },
      {
        list: {
          title: "Airports",
          items: [
            {
              lead: "Tampa International Airport (TPA):",
              text: "about 22 miles (35.6 km), about 31 minutes by road. Car hire, taxi or rideshare."
            },
            {
              lead: "St. Pete–Clearwater International Airport (PIE):",
              text: "about 13 miles (21.5 km), about 21 minutes by road. Car hire, taxi or rideshare."
            },
            "These are map figures in normal traffic, not official figures. Race-day traffic will be slower."
          ]
        }
      },
      {
        list: {
          title: "Car",
          items: [
            "From Tampa and Clearwater, take I-275 south to I-175 east. Leave at exit 22 and keep left onto 5th Avenue S.",
            "From the south, take I-275 north over the Sunshine Skyway Bridge to I-175 east."
          ]
        }
      },
      {
        list: {
          title: "Bus and trolley",
          items: [
            {
              lead: "SunRunner",
              text: "(PSTA bus rapid transit) is the official transport. It stops at Gate 1 (1st Avenue N and 1st Street S) and at the 6th Avenue S station near Gate 5, with service until midnight."
            },
            "The Looper trolley is free and runs through the weekend.",
            "In 2026 you could buy a four-person Group Pass for US$3 in the Flamingo Fares app, with a promo code valid only on race weekend. Whether it returns in 2027: Not listed yet."
          ]
        }
      },
      {
        list: {
          title: "Gates",
          items: [
            { lead: "Gate 1:", text: "1st Avenue S and 1st Street S." },
            {
              lead: "Gate 5:",
              text: "5th Avenue S and 2nd Street N. Will Call is at the Gate 5 booth."
            },
            { lead: "Gate 6:", text: "the 24-hour credential gate." },
            "All gates are accessible. A hand stamp and your digital ticket allow re-entry."
          ]
        }
      },
      {
        paragraphs: [
          '2026 prices are shown for reference. The 2027 prices are not published yet. For 2027 the organiser says only that city garages "will be available".'
        ]
      },
      {
        list: {
          title: "Parking",
          items: [
            "Tropicana Field lots 6 and 7: US$30 a day in 2026, cashless (card only), first come, first served, with a free shuttle. In 2026 you entered at 3rd Avenue S and Dr MLK Jr Street S.",
            "The 2026 Tropicana Field shuttle ran from 10th Street (between 2nd and 3rd Avenue S) to 2nd Street (between 5th and 6th Avenue S). It ran 6:30 AM–7:00 PM on Friday, 6:30 AM–9:00 PM on Saturday and 6:30 AM–5:30 PM on Sunday.",
            "City garages: US$25 a day in 2026, including the new Central Garage at 1398 1st Avenue N. In 2026 it had more than 500 spaces and was near the SunRunner stops.",
            "Motorcycle parking: US$10 in 2026. In 2026, motorcycles parked on 1st Street S.",
            "Accessible parking: the USF garage for Gate 5, and the SouthCore garage for Gate 1."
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
              lead: "SunRunner and the Looper trolley",
              text: "are the organiser's official ways to reach the gates. See above."
            },
            {
              lead: "Walking:",
              text: "ground-level track crossings open at set times. Otherwise use the walkover bridges."
            },
            {
              lead: "Central Avenue Shuttle:",
              text: "in 2026 it ran with the Looper trolley between Grand Central Station and the Pier over the race weekend."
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
          "Pick an area, then check how you'll get to the gates. Distances are by road, from a map."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Downtown St. Petersburg:",
              text: "the circuit is in downtown, about 0.6 miles (1.0 km) away, around Albert Whitted Park. The free Looper trolley links downtown hotels."
            },
            {
              lead: "St. Pete Beach:",
              text: "about 11 miles (17.0 km), about 18 minutes by car. In 2026, the SunRunner ran between the beach and downtown every 15 minutes at peak times."
            }
          ]
        }
      },
      {
        paragraphs: [
          "Hotel names, rates and availability: not listed in this guide. The organiser points fans to Visit St. Pete/Clearwater and Discover Downtown for hotels and restaurants."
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
      question: "How do I get to the circuit?",
      answer:
        "Take the SunRunner bus to Gate 1 or the 6th Avenue S station near Gate 5, or the free Looper trolley. Service runs until midnight."
    },
    {
      question: "How far is Tampa airport?",
      answer:
        "About 22 miles (35.6 km), about 31 minutes by road in normal traffic."
    },
    {
      question: "Where do I park?",
      answer:
        "City garages will be available in 2027. In 2026 they were US$25 a day. Tropicana Field lots 6 and 7 were US$30 a day with a free shuttle. The 2027 prices are not published yet."
    },
    { question: "Which gate is Will Call?", answer: "The Gate 5 booth." },
    {
      question: "Can I cross the track?",
      answer:
        "At ground-level crossings when they are open, which is at set times. Otherwise use the walkover bridges."
    },
    {
      question: "How long is the track?",
      answer: "1.8 miles (2.9 km), with 14 turns."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Grand Prix of St. Petersburg",
        text: [
          source("travel options", TRAVEL_OPTIONS),
          ", ",
          source("A–Z info guide", A_Z_GUIDE),
          ", ",
          source("know before you go (2026 edition)", KNOW_BEFORE_YOU_GO_2026)
        ]
      },
      {
        publisher: "IndyCar",
        text: [
          source("St. Petersburg 2026 event page", INDYCAR_EVENT_2026),
          ", the source for the track length, turns and layout"
        ]
      },
      {
        publisher: "City of St. Petersburg",
        text: [source("road closures", CITY_ROAD_CLOSURES)]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

const RACE_START = `Race start: ${factText(RACE_PAGE.atAGlance, "Race start")}`

/** Grandstands as the organiser's seating guide places them. No stand has its own price yet. */
const STAND_ZONE: Record<string, string> = {
  "Pit Lane Grandstand 3": "pit-lane",
  "Pit Lane Grandstand 4": "pit-lane",
  "Pit Lane Grandstand 5": "pit-lane",
  "Pit Lane Grandstand 6": "pit-lane",
  "Pit Lane Grandstand 7": "pit-lane",
  "Turn 1 grandstand": "t1",
  "Turn 10 grandstand": "t10"
}

const STANDS: IndyCarStandRow[] = Object.keys(STAND_ZONE).map(name => ({
  name,
  zoneId: STAND_ZONE[name],
  positionConfidence: "official",
  status: "on_sale",
  prices: [],
  cover: null
}))

const listTitled = (section: IndyCarContentSection, title: string) =>
  section.blocks.flatMap(block =>
    "list" in block && block.list.title === title ? block.list.items : []
  )

/** The Parking card opens with the guide's line about last year's prices. */
const PARKING_CARD: IndyCarTravelMode = {
  id: "parking",
  icon: "parking",
  title: "Parking",
  intro: String(paragraphsOf(CIRCUIT_GUIDE.gettingThere)[1]),
  items: listTitled(CIRCUIT_GUIDE.gettingThere, "Parking"),
  sourceUrl: CIRCUIT_GUIDE.gettingThere.sourceUrl
}

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: true,
    lowestPrice: { amount: 95, currency: "USD", blankReason: null }
  },
  heroDateText: "March 5–7, 2027",
  placeText: factText(CIRCUIT_GUIDE.atAGlance, "Where"),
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
      value: "March 5–7, 2027",
      meta: "Friday to Sunday"
    },
    {
      icon: "gauge",
      label: "Track",
      value: `Temporary street circuit, ${factText(CIRCUIT_GUIDE.atAGlance, "Length")}`,
      meta: factText(CIRCUIT_GUIDE.atAGlance, "Turns")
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
      value: "St. Pete–Clearwater International Airport (PIE)",
      meta: "About 13 miles (21.5 km), about 21 minutes by road"
    },
    {
      icon: "ticket",
      label: "Tickets from",
      value: "US$95 general admission",
      meta: factText(RACE_PAGE.atAGlance, "Three-day tickets")
    },
    {
      icon: "ticket",
      label: "Single-day tickets",
      value: "Go on sale January 7, 2027"
    },
    {
      icon: "ticket",
      label: "Paddock",
      value: factText(RACE_PAGE.atAGlance, "Paddock")
    }
  ],
  tileRowLabels: [
    "Race weekend",
    "Race day",
    "Race start",
    "Distance",
    "Three-day tickets",
    "Single-day tickets",
    "Paddock"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "Three-day grandstand ticket",
      covers: passFor("2027-03-05", "2027-03-07"),
      price: 150,
      from: true,
      unit: "adult, three days",
      summary: "The organiser lists three price tiers.",
      includes: [
        {
          included: true,
          text: "A grandstand ticket includes a reserved seat on Saturday and Sunday."
        },
        {
          included: true,
          text: "On Friday, grandstands are first come, first served for everyone."
        },
        { included: true, text: "Taxes and fees included." }
      ],
      foot: "Three-day grandstand tickets are US$150 to US$185 for adults. Junior (12 and under) prices are lower.",
      footLink: { text: "Compare the grandstands", sectionKey: "where-to-sit" },
      featured: true
    },
    {
      title: "Three-day general admission",
      covers: passFor("2027-03-05", "2027-03-07"),
      price: 95,
      unit: "adult, three days",
      includes: [
        { included: true, text: "Junior (12 and under) US$85." },
        { included: true, text: "Taxes and fees included." }
      ],
      foot: "The paddock is open to all fans on Green Flag Friday."
    },
    {
      title: "Paddock pass",
      covers: unknownCoverage,
      price: 55,
      from: true,
      unit: "single day",
      summary:
        "Firestone INDYCAR Paddock, two days: US$85. Pit and Firestone INDYCAR Paddock, three days: US$170.",
      mentions: [{ price: "US$85", reason: "add_on" }],
      includes: [
        {
          included: false,
          text: "Ages 18 and over. Only with a three-day grandstand ticket."
        }
      ]
    },
    {
      title: "Single-day ticket",
      covers: unknownCoverage,
      price: null,
      blankReason: "not_on_sale",
      summary:
        "Go on sale January 7, 2027. Only three-day tickets are on the ticket page so far.",
      includes: []
    }
  ],
  sellerCta: "Buy from the organiser",
  seating: {
    pick: "zone",
    zones: [
      {
        id: "pit-lane",
        label: "Pit lane, front stretch",
        note: "Grandstand 3 is at the pit entrance, Grandstand 4 is at the start/finish line and Grandstand 7 is at the pit exit."
      },
      {
        id: "t1",
        label: "Turn 1",
        note: "The organiser says this is where the most passing happens."
      },
      {
        id: "t10",
        label: "Turn 10",
        note: "It overlooks the Bayshore Drive braking zone."
      }
    ],
    stands: STANDS,
    mapNote:
      "This comes from the organiser's seating guide. The guide may not yet reflect 2027, so check it again before you buy.",
    callout:
      "A grandstand ticket includes a reserved seat on Saturday and Sunday. On Friday, grandstands are first come, first served for everyone.",
    tableTitle: "Grandstands"
  },
  mapKey: [],
  airports: [
    {
      code: "PIE",
      name: "St. Pete–Clearwater International Airport",
      distanceKm: 21.5,
      notes: ["About 21 minutes by road. Car hire, taxi or rideshare."]
    },
    {
      code: "TPA",
      name: "Tampa International Airport",
      distanceKm: 35.6,
      notes: ["About 31 minutes by road. Car hire, taxi or rideshare."]
    }
  ],
  stayAreas: [
    {
      name: "Downtown St. Petersburg",
      distanceKm: null,
      note: "The circuit is in downtown, about 0.6 miles (1.0 km) away, around Albert Whitted Park. The free Looper trolley links downtown hotels."
    },
    {
      name: "St. Pete Beach",
      distanceKm: 17,
      note: "About 18 minutes by car. In 2026, the SunRunner ran between the beach and downtown every 15 minutes at peak times."
    }
  ],
  travelModes: [
    travelMode(CIRCUIT_GUIDE.gettingThere, "car", "Car"),
    travelMode(CIRCUIT_GUIDE.gettingThere, "bus", "Bus and trolley"),
    PARKING_CARD,
    travelMode(CIRCUIT_GUIDE.gettingThere, "ticket", "Gates"),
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
  travelNotes: [...paragraphsOf(CIRCUIT_GUIDE.whereToStay)]
}

export const STREETS_OF_ST_PETERSBURG: IndyCarVenue = {
  slug: "streets-of-st-petersburg",
  name: "Streets of St. Petersburg",
  status: "built",
  eventName: ST_PETERSBURG_2027_DISPLAY_TITLE,
  weekend: { start: "2027-03-05", end: "2027-03-07" },
  raceDays: ["2027-03-07"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
