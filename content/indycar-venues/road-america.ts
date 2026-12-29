import { onDay, passFor } from "@/lib/ticket-coverage"
import { publishedTrackLength } from "./track-length"
import { factText, ledItems, noteParagraphs, tablePrice } from "./template-data"
import type {
  IndyCarCircuitGuide,
  IndyCarLink,
  IndyCarRacePage,
  IndyCarSourceLink,
  IndyCarTemplate,
  IndyCarVenue
} from "./types"

/**
 * Road America: the 2027 IndyCar race page, then the circuit's IndyCar
 * guide. Prices are as of December 7, 2026, and the schedule is not
 * published yet.
 */

const CHECKED_ON = "2026-12-07"

const EVENT_PAGE = "https://www.roadamerica.com/xpel-grand-prix-indycar-weekend"
const WEEKEND_GUIDE =
  "https://www.roadamerica.com/article/your-guide-xpel-grand-prix-road-america"
const FAQ = "https://www.roadamerica.com/faq"
const TICKET_STORE = "https://roadamerica.tixonlinenow.com/indycar/"
const GENERAL_RULES = "https://www.roadamerica.com/general-rules"
const GOOD_TIMES_GUIDE = "https://www.roadamerica.com/good-times-guide"
const MAPS = "https://www.roadamerica.com/maps"
const DIRECTIONS_PARKING = "https://www.roadamerica.com/directionsparking"
const LODGING = "https://www.roadamerica.com/lodging-site"
const CAMPING = "https://www.roadamerica.com/camping"
const AREA_VISITOR = "https://www.roadamerica.com/area-visitor-information"
const INDYCAR_EVENT_2027 = "https://www.indycar.com/Schedule/2027/Road-America"
const RACE_REPORT_2026 =
  "https://www.indycar.com/news/2026/06/06-21-nics-race-ra"
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"

const TRACKFORUM_FIRST_TRIP_2019 =
  "https://www.trackforum.org/forum/motorsports/rev-ed-s-ntt-indycar-series/6496506-first-trip-to-road-america"
const TRIPADVISOR_2023 =
  "https://www.tripadvisor.com/ShowUserReviews-g59857-d263620-r895963148-Road_America-Elkhart_Lake_Wisconsin.html"
const TRIPADVISOR_2019 =
  "https://www.tripadvisor.com/ShowUserReviews-g59857-d263620-r730446579-Road_America-Elkhart_Lake_Wisconsin.html"
const REDDIT_2024 = "https://www.reddit.com/r/INDYCAR/comments/1d3mnbr/comment/"
const REDDIT_2026 =
  "https://www.reddit.com/r/INDYCAR/comments/1xd0jp7/comment/19rievmejh8mc/"

const source = (text: string, url: string): IndyCarSourceLink => ({
  text,
  url,
  checkedOn: CHECKED_ON
})
const link = (text: string, url: string): IndyCarLink => ({ text, url })

/** The race title as the race page shows it. */
export const ROAD_AMERICA_2027_DISPLAY_TITLE = "Road America 2027"

/** Track length as IndyCar publishes it, in miles. */
export const ROAD_AMERICA_TRACK_LENGTH_MILES = 4.014
/** The same length, kilometres first: "4 miles (6.460 km)". */
export const ROAD_AMERICA_TRACK_LENGTH_TEXT = publishedTrackLength(
  ROAD_AMERICA_TRACK_LENGTH_MILES
)

const RACE_PAGE: IndyCarRacePage = {
  title: ROAD_AMERICA_2027_DISPLAY_TITLE,
  statusText:
    "Tickets on sale. Race starts 1:00 PM at the track (2:00 PM ET) on Sunday, June 27, 2027.",
  summary: {
    key: "summary",
    title: "Summary",
    blocks: [
      {
        paragraphs: [
          "IndyCar's race at Road America is on Sunday, June 27, 2027. Road America runs the whole event from Thursday, June 24 to Sunday, June 27. IndyCar lists the race weekend as June 25–27.",
          "There are no assigned grandstand seats. General admission lets you move around the 640-acre (259-hectare) property, in your own chair or on the bleachers that are available.",
          "The race starts at 1:00 PM at the track (2:00 PM ET); practice, qualifying and support-race times haven't yet been announced for 2027."
        ]
      }
    ]
  },
  atAGlance: {
    rows: [
      { label: "Race", text: "IndyCar race at Road America" },
      { label: "Official name", text: "XPEL Grand Prix INDYCAR Weekend" },
      { label: "Circuit", text: "Road America, Elkhart Lake, Wisconsin" },
      {
        label: "Event dates",
        text: "Thursday, June 24 to Sunday, June 27, 2027",
        wide: true
      },
      {
        label: "IndyCar race weekend",
        text: "Friday, June 25 to Sunday, June 27, 2027",
        wide: true
      },
      { label: "Race day", text: "Sunday, June 27, 2027" },
      {
        label: "Race start",
        text: "1:00 PM at the track (2:00 PM ET)",
        sourceUrl: INDYCAR_SCHEDULE
      },
      { label: "Distance", text: "Not listed yet for 2027. In 2026: 55 laps." },
      {
        label: "Support series",
        text: "INDY NXT by Firestone, USF Pro 2000, USF 2000, Radical Cup North America and Whelen Mazda MX-5 Cup",
        wide: true
      },
      {
        label: "Tickets",
        text: "General admission: Thursday US$35, Friday US$45, Saturday US$75, Sunday US$85, full event US$170",
        wide: true
      },
      { label: "Children", text: "16 and under free with a paying adult" },
      {
        label: "Seating",
        text: "General admission only. No assigned grandstand seats.",
        wide: true
      },
      { label: "Official seller", text: "Road America" }
    ],
    note: [
      link("Find tickets", TICKET_STORE),
      " on the official Road America ticket store (opens in a new tab)."
    ]
  },
  schedule: {
    key: "schedule",
    title: "Race weekend schedule",
    sourceUrl: EVENT_PAGE,
    blocks: [
      {
        paragraphs: [
          'The 2027 event page says "Coming in \'27. All times subject to change." The race start is published; practice, qualifying and other session times, and fan activities, are Not listed yet.'
        ]
      },
      {
        days: [
          {
            date: "2027-06-24",
            dateText: "Thursday, June 24",
            items: [
              {
                text: "Event opens. Gates open 7:00 AM. Programme: Not listed yet."
              }
            ]
          },
          {
            date: "2027-06-25",
            dateText: "Friday, June 25",
            items: [
              {
                text: "IndyCar race weekend begins. Programme: Not listed yet."
              }
            ]
          },
          {
            date: "2027-06-26",
            dateText: "Saturday, June 26",
            items: [{ text: "Programme: Not listed yet." }]
          },
          {
            date: "2027-06-27",
            dateText: "Sunday, June 27",
            items: [
              {
                time: "1:00 PM",
                text: "Race. IndyCar's schedule lists the start at 2:00 PM ET, which is 1:00 PM at the track. Programme: Not listed yet."
              }
            ]
          }
        ]
      },
      { paragraphs: ["Gates open at 7:00 AM. Closing times: Not listed yet."] }
    ]
  },
  tickets: {
    key: "tickets",
    title: "Tickets",
    sourceUrl: TICKET_STORE,
    blocks: [
      {
        paragraphs: [
          "Buy from the official seller, Road America, through its ticket store. All prices are US dollars. General admission includes gate admission and general parking."
        ]
      },
      {
        table: {
          columns: ["Ticket", "Price"],
          rows: [
            ["Thursday", "US$35"],
            ["Friday", "US$45"],
            ["Saturday", "US$75"],
            ["Sunday", "US$85"],
            ["Full event, Thursday to Sunday", "US$170"]
          ]
        }
      },
      {
        list: {
          items: [
            "The full-event price is an advance price. The store says advance pricing ends June 16, 2027.",
            [
              "Road America's October 2026 guide mentioned a limited-time US$140 advance price for the full event. The ticket store listed US$170 on December 7, 2026. Check the ",
              link("ticket store", TICKET_STORE),
              " for the current price."
            ],
            "Students with ID get US$10 off at the gate.",
            "All sales are final."
          ]
        }
      },
      {
        list: {
          title: "Children",
          items: ["Anyone 16 and under is free with a paying adult."]
        }
      },
      {
        list: {
          title: "Extras",
          items: [
            {
              lead: "Preferred parking:",
              text: "US$35, Thursday to Sunday. It gives walk-in paddock access."
            },
            { lead: "Free tram:", text: "runs on Saturday and Sunday." },
            {
              lead: "Golf-cart rentals, Friday to Sunday:",
              text: "US$460 for a two-seater, US$585 for a four-seater or utility, US$725 for a six-seater. Personal golf carts, ATVs, UTVs and scooters are not allowed."
            },
            { lead: "Souvenir program:", text: "US$3." }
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
          "Road America has no reserved grandstand seating. Its own guidance for where to watch:"
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Turn 5, Canada Corner or the Kink:",
              text: "where many fans head."
            },
            {
              lead: "The Beach area, Turn 11:",
              text: "another spot the circuit names."
            },
            {
              lead: "The Bluffs and the trails around the facility:",
              text: "panoramic views."
            },
            {
              lead: "The Family Fun Zone:",
              text: "also listed. Its location: Not listed yet."
            },
            {
              lead: "Big screens",
              text: "stand near several corners. Trackside radio is on FM 87.9. QR codes at each corner explain the turn."
            },
            { lead: "Fan map:", text: "a PDF on the circuit's maps page." }
          ]
        }
      },
      {
        paragraphs: [
          "Not listed yet: exact positions of each viewing spot. The official text pages don't give them."
        ]
      }
    ]
  },
  whatToBring: {
    key: "what-to-bring",
    title: "What to bring",
    blocks: [
      { paragraphs: ["The circuit's rules and guide say:"] },
      {
        list: {
          items: [
            {
              lead: "Carry-ins are allowed.",
              text: "Coolers are fine in open grass areas and campsites. They aren't allowed at concession stands or beside seating."
            },
            "No glass.",
            {
              lead: "Not allowed:",
              text: "drones, firearms, fireworks, and personal golf carts, ATVs, UTVs and scooters."
            },
            {
              lead: "Saving a spot:",
              text: "items left unattended are removed."
            },
            {
              lead: "Canopies and tents:",
              text: "at least 3 m from the fence, not blocking anyone's view, and not left overnight. Large party tents need prior arrangement."
            },
            { lead: "Bicycles", text: "must be walked in the paddock." },
            {
              lead: "Suggested packing:",
              text: "walking shoes, sunscreen, a hat, a rain layer, a folding chair and hearing protection."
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
            {
              lead: "Walk the paddock.",
              text: "It is open to fans on foot. Race cars have the right of way."
            },
            { lead: "Take the free tram", text: "on Saturday and Sunday." },
            {
              lead: "Download the Road America app",
              text: "for schedules, live cams, maps and PA audio."
            },
            {
              lead: "Plan for weather.",
              text: "Late June can be hot or wet. All events run rain or shine."
            },
            {
              lead: "Use the screens and radio.",
              text: "There are big screens near several corners, and trackside radio on FM 87.9."
            }
          ]
        }
      }
    ]
  },
  fansSay: {
    key: "fans-say",
    title: "What fans say: Road America",
    intro:
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above.",
    cards: [
      {
        title: "Arrive early, and get around",
        text: 'One fan\'s advice in 2019 was, "Get there as early as you can, like 7 or 8AM. It\'s a massive track and you\'ll want to explore it. Also pits and paddock are included in the tickets so enjoy." Another said a golf cart makes "getting around the expansive grounds for three days fun and easy. They really allow you to get to all the best areas, and every area for that matter, whenever you want, as many times as you want." A 2023 visitor wrote, "If you want to experience the entire track, mobility is a must. It’s big with a lot of elevation change." They rented a golf cart: "This was an excellent decision." A 2024 visitor said, "It’s basically a giant park. You can move freely .. there are no good or bad places and photography is great everywhere."',
        reports: [
          {
            label: "Fan report · May 2019",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TRIP_2019}?p=6496549#post6496549`
              ),
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TRIP_2019}?p=6496565#post6496565`
              )
            ]
          },
          {
            label: "Fan report · June 2023",
            links: [link("Tripadvisor", TRIPADVISOR_2023)]
          },
          {
            label: "Fan report · May 2024",
            links: [link("r/INDYCAR", `${REDDIT_2024}l69dvmg/`)]
          }
        ]
      },
      {
        title: "Where to watch",
        text: 'Views are a matter of taste. One 2019 fan said, "Go General Admission, rent a golf cart NOW as they sell out quickly. RA is a 4 mile track with great watching spots at T5 brake zone, the Carousel complex and Canada Corner." Another, planning a single race day, wrote, "Corner 5 should be home base. Good action and sounds and the screen. From there is easy walk to the paddock, your GA gets you in and you can see the Indy ad support races cars up close. Pay attention to the traffic there as the support racers drive right through!" The same fan said, "Also from 5 walk up the hill for another view of 5 and 14. Then a walk over the bridge to Hurry Downs." A 2024 visitor added, "Sitting on the hillside seats at 7 also has a big screen and you can see cars come through 6, 7, 8.  I like the exit of the carousel from the beach because sometimes the drivers get it wrong and end up off track.  Turn 11 is the kink and this year they built a new viewing area for it, but imo that turn is more exciting for other series with lower downforce where it’s a nearly but not always flat out turn."',
        reports: [
          {
            label: "Fan report · May 2019",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TRIP_2019}?p=6496558#post6496558`
              )
            ]
          },
          {
            label: "Fan report · May 2019",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TRIP_2019}?p=6496725#post6496725`
              )
            ]
          },
          {
            label: "Fan report · May 2024",
            links: [link("r/INDYCAR", `${REDDIT_2024}l68lypm/`)]
          }
        ]
      },
      {
        title: "Food and a cooler",
        text: 'A 2019 fan said, "No need for a cooler or hospitality, there\'s plenty of concessions stand and the food is very good and reasonable. Wouldnt hurt to have a small cooler with water, soda or beer, but you\'ll be able to buy some if you want." Another wrote, "No need to tote a cooler for one day while traveling, plenty of stands." A visitor at the 2019 IndyCar weekend said, "The Gearbox has the best track food, bar none, of any track I\'ve ever been to, and there\'s a fantastic new BBQ place near Turn 2." A 2024 visitor said, "Almost all places take cards. If I remember right, the stand on the inside of 5 and the food truck at “the beach” might not take cards, so it’s not bad to have a little cash."',
        reports: [
          {
            label: "Fan report · May 2019",
            links: [
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TRIP_2019}?p=6496549#post6496549`
              ),
              link(
                "TrackForum",
                `${TRACKFORUM_FIRST_TRIP_2019}?p=6496725#post6496725`
              )
            ]
          },
          {
            label: "Fan report · June 2019",
            links: [link("Tripadvisor", TRIPADVISOR_2019)]
          },
          {
            label: "Fan report · May 2024",
            links: [link("r/INDYCAR", `${REDDIT_2024}l68lypm/`)]
          }
        ]
      },
      {
        title: "What to bring, and leaving",
        text: 'A fan, writing in 2026, said, "Get ready to walk and spend time away from your car. Bring a camp chair or a stadium seat and plan to move around it\'s a big track you cannot see it all in a day. Have a backpack, small cooler, cold water, sunscreen and comfortable shoes will make for much better experience than counting on being in the shade or relying on the teams to get you around the track. They are always full and going the wrong direction." On the way out, the same fan wrote, "You will be out of the track in on your way in about 30 minutes, their traffic planning is exceptional."',
        reports: [
          {
            label: "Fan report · October 2026",
            links: [link("r/INDYCAR", REDDIT_2026)]
          }
        ]
      }
    ],
    footer:
      "Based on reports from 9 fans on TrackForum, Tripadvisor and r/INDYCAR, May 2019 to October 2026. Last checked December 7, 2026."
  },
  lastRace: {
    key: "last-race",
    title: "Last year's race: 2026",
    sourceUrl: RACE_REPORT_2026,
    blocks: [
      {
        paragraphs: [
          "The 2026 race was round 10, on Sunday, June 21, 2026, over 55 laps."
        ]
      },
      {
        list: {
          items: [
            {
              lead: "Winner:",
              text: "Christian Lundgaard, who started 12th. His time was 1:51:06.4432, an average of about 192 km/h (119 mph)."
            },
            {
              lead: "Podium:",
              text: "David Malukas was second, 0.6241 seconds behind. Will Power was third."
            },
            {
              lead: "Pole:",
              text: "Alex Palou started from pole and finished fifth."
            },
            {
              lead: "Fastest lap:",
              text: "Lundgaard, at about 220 km/h (137 mph)."
            },
            {
              lead: "Race flow:",
              text: "six lead changes and 11 caution laps."
            }
          ]
        }
      }
    ]
  },
  faq: [
    {
      question: "When is the IndyCar race at Road America?",
      answer:
        "Race day is Sunday, June 27, 2027. Road America's event runs June 24–27, and IndyCar lists the race weekend as June 25–27."
    },
    {
      question: "What time does the race start?",
      answer:
        "1:00 PM at the track on Sunday, June 27, 2027 (2:00 PM ET), as IndyCar's schedule lists it. Practice, qualifying and support-race times are not yet published for 2027."
    },
    {
      question: "How much are tickets?",
      answer:
        "General admission is US$35 on Thursday, US$45 on Friday, US$75 on Saturday and US$85 on Sunday. A full-event ticket is US$170."
    },
    {
      question: "Are there grandstand seats?",
      answer:
        "No. Road America has no assigned grandstand seats. Tickets are general admission."
    },
    {
      question: "Can children go free?",
      answer: "Yes, anyone 16 and under with a paying adult."
    },
    {
      question: "Can I bring a cooler?",
      answer:
        "Yes, in open grass areas and campsites. Not at concession stands or beside seating. No glass."
    },
    {
      question: "Is parking free?",
      answer:
        "General parking is free with an admission ticket. Preferred parking is US$35."
    },
    { question: "Can I camp?", answer: "Yes. See the circuit guide below." }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Road America",
        text: [
          source("event page", EVENT_PAGE),
          ", ",
          source("guide to the weekend", WEEKEND_GUIDE),
          " and ",
          source("FAQ", FAQ)
        ]
      },
      {
        publisher: "Road America",
        text: [source("ticket store", TICKET_STORE)]
      },
      {
        publisher: "Road America",
        text: [
          source("general rules", GENERAL_RULES),
          ", ",
          source("good times guide", GOOD_TIMES_GUIDE),
          " and ",
          source("maps", MAPS)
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
          source("2027 Road America event page", INDYCAR_EVENT_2027),
          " and ",
          source("2026 race report", RACE_REPORT_2026)
        ]
      }
    ]
  }
}

const CIRCUIT_GUIDE: IndyCarCircuitGuide = {
  atAGlance: {
    rows: [
      { label: "Circuit", text: "Road America" },
      { label: "Where", text: "Elkhart Lake, Wisconsin, USA" },
      { label: "Address", text: "N7390 State Highway 67, Plymouth, WI 53073" },
      { label: "Opened", text: "1955" },
      {
        label: "Length",
        text: `${ROAD_AMERICA_TRACK_LENGTH_TEXT}, 14 turns`,
        sourceUrl: INDYCAR_EVENT_2027
      },
      { label: "Site", text: "640 acres (259 hectares)" },
      {
        label: "Race in 2027",
        text: "IndyCar race, June 25–27 (event June 24–27)"
      },
      {
        label: "Nearest airport",
        text: "Sheboygan County Memorial Airport (SBM) for small aircraft, about 11 miles (18.5 km)",
        wide: true
      },
      {
        label: "Nearest big airports",
        text: "Green Bay (GRB), Milwaukee (MKE) and Appleton (ATW)",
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
                `${ROAD_AMERICA_TRACK_LENGTH_TEXT}, as published by IndyCar. Road America's own guide and FAQ give a slightly different figure. See the `,
                link("FAQ", FAQ),
                "."
              ]
            },
            { lead: "Turns:", text: "14." },
            { lead: "Opened:", text: "1955." },
            { lead: "Type:", text: "a permanent road course." },
            {
              lead: "Race distance:",
              text: "55 laps in 2026. 2027: Not listed yet."
            },
            { lead: "Lap record:", text: "Not listed yet." },
            {
              lead: "Track map:",
              text: [
                "the circuit's maps page has a fan map PDF (opens in a new tab). See ",
                link("maps", MAPS),
                "."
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
    sourceUrl: DIRECTIONS_PARKING,
    blocks: [
      {
        list: {
          items: [
            {
              lead: "Address:",
              text: "N7390 State Highway 67, Plymouth, WI 53073. The track is by Elkhart Lake."
            },
            {
              lead: "From Green Bay or Minneapolis:",
              text: "take I-43 south, exit onto Highway 23 west to Plymouth, then Highway 67 north for 3.5 miles (5.6 km)."
            },
            {
              lead: "From Milwaukee or Chicago:",
              text: "take I-43 north to Highway 57 north, then County Road J west and Highway 67 north."
            },
            {
              lead: "From the west:",
              text: "take Highway 23 east to Highway 67 north."
            },
            {
              lead: "Gates open at 7:00 AM:",
              text: "the Main Gate on Highway 67. Gates 3 and 4 on County Road J (Gate 3 is for credentials and golf carts, and Gate 4 is for camping). Gate 5 on Highway 67, Saturday and Sunday only."
            }
          ]
        }
      },
      {
        paragraphs: [
          { lead: "Airports", text: "" },
          "All are by road, with car hire. These are map figures, not official figures, and race-weekend traffic will be slower."
        ]
      },
      {
        table: {
          columns: ["Airport", "Distance", "Drive time"],
          rows: [
            [
              "Milwaukee Mitchell International (MKE)",
              "63 miles (101.7 km)",
              "About 60 minutes"
            ],
            [
              "Appleton International (ATW)",
              "65 miles (104.8 km)",
              "About 45 minutes"
            ],
            [
              "Green Bay Austin Straubel International (GRB)",
              "56 miles (89.6 km)",
              "About 60 minutes"
            ],
            [
              "Sheboygan County Memorial (SBM), small aircraft",
              "11 miles (18.5 km)",
              "About 10 minutes"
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
              text: "general parking is free with an admission ticket. It is on most grass areas that aren't marked as campsites."
            },
            {
              lead: "Preferred parking:",
              text: "US$35, Thursday to Sunday, with walk-in paddock access. It is near the VIP Tower."
            },
            {
              lead: "Club parking:",
              text: "the Corvette Corral (outside Turn 3, enter Gate 4) and Porsche Park (north of Gate 3, between the start-finish line and Turn 1) are free. You still need a race ticket."
            },
            { lead: "Tram:", text: "a free tram runs on Saturday and Sunday." },
            {
              lead: "Paddock:",
              text: "open to fans on foot. Race cars have the right of way."
            },
            { lead: "Shuttles from town:", text: "Not listed yet." }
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
              lead: "Elkhart Lake:",
              text: "about 3.0 miles (4.9 km), about 8 minutes by car. A village next to the track."
            },
            {
              lead: "Plymouth:",
              text: "about 4.8 miles (7.8 km), about 10 minutes by car. A town on the Highway 23 and Highway 67 route."
            },
            {
              lead: "Sheboygan:",
              text: "about 18 miles (29.0 km), about 27 minutes by car. A lakeshore city off I-43."
            }
          ]
        }
      },
      {
        paragraphs: [
          "The official site points to its area visitor page for places to stay in the Elkhart Lake, Plymouth and Sheboygan area. Hotel names and rates: Not listed yet. Road America has no official hotel list for the IndyCar weekend."
        ]
      },
      { paragraphs: [{ lead: "On site", text: "" }] },
      {
        list: {
          items: [
            {
              lead: "Cabins and chalet:",
              text: "12 trackside cabins along the front straight, each with dedicated parking and a private fire pit, and a hillside five-bedroom chalet. Prices: Not listed yet."
            },
            {
              lead: "Camping:",
              text: "more than 1,000 sites, mostly about 6 × 12 m. Campers enter through Gate 4."
            },
            {
              lead: "Camping prices:",
              text: "wristband US$85 per person over 16 (required). Tent pop-up site US$100. RV non-trackside US$200. RV trackside US$375. RV electric non-trackside US$440. RV electric trackside US$520."
            },
            {
              lead: "Camping rules:",
              text: "each site needs a full-event ticket, and a wristband for each camper over 16. Six people at most per site. No water hook-ups."
            }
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
      question: "Where is Road America?",
      answer:
        "Elkhart Lake, Wisconsin. The address is N7390 State Highway 67, Plymouth, WI 53073."
    },
    {
      question: "How far is it from Milwaukee airport?",
      answer: "About 63 miles (101.7 km), about 60 minutes by road."
    },
    {
      question: "How long is the track?",
      answer: `${ROAD_AMERICA_TRACK_LENGTH_TEXT}, with 14 turns.`
    },
    { question: "When do the gates open?", answer: "At 7:00 AM." },
    {
      question: "Can I camp?",
      answer:
        "Yes. There are more than 1,000 sites. Each needs a full-event ticket."
    },
    {
      question: "Can I walk the paddock?",
      answer: "Yes. It is open to fans on foot."
    }
  ],
  sources: {
    intro: "Official pages, checked December 7, 2026.",
    items: [
      {
        publisher: "Road America",
        text: [
          source("directions and parking", DIRECTIONS_PARKING),
          ", ",
          source("FAQ", FAQ),
          ", ",
          source("guide to the weekend", WEEKEND_GUIDE),
          " and ",
          source("event page", EVENT_PAGE)
        ]
      },
      {
        publisher: "Road America",
        text: [
          source("lodging", LODGING),
          ", ",
          source("camping", CAMPING),
          ", ",
          source("area visitor information", AREA_VISITOR),
          " and ",
          source("ticket store", TICKET_STORE)
        ]
      },
      {
        publisher: "IndyCar",
        text: [source("2027 Road America event page", INDYCAR_EVENT_2027)]
      }
    ],
    notes: ["Distances by road are map figures, not official figures."]
  }
}

/** Thursday general admission, the cheapest ticket, read from the table. */
const LOWEST_PRICE = tablePrice(RACE_PAGE.tickets, "Thursday")

const TEMPLATE: IndyCarTemplate = {
  race: {
    currency: "USD",
    laps: null,
    distanceKm: null,
    startTime: null,
    scheduleProvisional: true,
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
      value: factText(RACE_PAGE.atAGlance, "IndyCar race weekend"),
      meta: "Road America runs the whole event from Thursday, June 24 to Sunday, June 27."
    },
    {
      icon: "flag",
      label: "Support series",
      value: "INDY NXT by Firestone",
      meta: "USF Pro 2000, USF 2000, Radical Cup North America and Whelen Mazda MX-5 Cup"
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
      meta: "Thursday general admission. Friday US$45, Saturday US$75, Sunday US$85, full event US$170."
    },
    {
      icon: "users",
      label: "Children",
      value: "16 and under free",
      meta: "With a paying adult."
    },
    {
      icon: "flag",
      label: "Seating",
      value: "General admission only",
      meta: "No assigned grandstand seats."
    }
  ],
  tileRowLabels: [
    "Race day",
    "IndyCar race weekend",
    "Distance",
    "Tickets",
    "Children",
    "Seating",
    "Support series"
  ],
  trackCaption: factText(CIRCUIT_GUIDE.atAGlance, "Length"),
  priceCards: [
    {
      title: "Full event, Thursday to Sunday",
      covers: passFor("2027-06-24", "2027-06-27"),
      price: tablePrice(RACE_PAGE.tickets, "Full event, Thursday to Sunday"),
      unit: "four days",
      summary:
        "An advance price. General admission includes gate admission and general parking.",
      includes: [
        { included: true, text: "16 and under free with a paying adult." }
      ],
      foot: "The store says advance pricing ends June 16, 2027.",
      featured: true
    },
    {
      title: "Friday general admission",
      covers: onDay("2027-06-25"),
      price: tablePrice(RACE_PAGE.tickets, "Friday"),
      unit: "one day",
      summary: "Gate admission and general parking.",
      includes: []
    },
    {
      title: "Saturday general admission",
      covers: onDay("2027-06-26"),
      price: tablePrice(RACE_PAGE.tickets, "Saturday"),
      unit: "one day",
      summary: "Gate admission and general parking.",
      includes: [
        { included: true, text: "16 and under free with a paying adult." }
      ],
      foot: "Take the free tram on Saturday and Sunday."
    },
    {
      title: "Sunday general admission",
      covers: onDay("2027-06-27"),
      price: tablePrice(RACE_PAGE.tickets, "Sunday"),
      unit: "race day",
      summary: "Gate admission and general parking.",
      includes: [
        { included: true, text: "16 and under free with a paying adult." }
      ],
      foot: "Students with ID get US$10 off at the gate. All sales are final.",
      mentions: [{ price: "US$10", reason: "concession" }]
    }
  ],
  sellerCta: "Buy from Road America",
  seating: {
    pick: "view",
    zones: [
      { id: "turn-5", label: "Turn 5", note: "Where many fans head." },
      {
        id: "canada-corner",
        label: "Canada Corner",
        note: "Where many fans head."
      },
      { id: "the-kink", label: "The Kink", note: "Where many fans head." },
      {
        id: "the-beach",
        label: "The Beach area, Turn 11",
        note: "Another spot the circuit names."
      },
      {
        id: "the-bluffs",
        label: "The Bluffs and the trails around the facility",
        note: "Panoramic views."
      },
      {
        id: "family-fun-zone",
        label: "The Family Fun Zone",
        note: "Also listed. Its location: Not listed yet."
      }
    ],
    stands: [],
    mapNote:
      "Highlights show where each place to watch is. Road America has no reserved grandstand seating."
  },
  mapKey: [],
  airports: [
    {
      code: "MKE",
      name: "Milwaukee Mitchell International",
      distanceKm: 101.7,
      notes: ["About 60 minutes by road."]
    },
    {
      code: "ATW",
      name: "Appleton International",
      distanceKm: 104.8,
      notes: ["About 45 minutes by road."]
    },
    {
      code: "GRB",
      name: "Green Bay Austin Straubel International",
      distanceKm: 89.6,
      notes: ["About 60 minutes by road."]
    },
    {
      code: "SBM",
      name: "Sheboygan County Memorial",
      distanceKm: 18.5,
      notes: ["For small aircraft.", "About 10 minutes by road."]
    }
  ],
  stayAreas: [
    {
      name: "Elkhart Lake",
      distanceKm: 4.9,
      note: "About 8 minutes by car. A village next to the track."
    },
    {
      name: "Plymouth",
      distanceKm: 7.8,
      note: "About 10 minutes by car. A town on the Highway 23 and Highway 67 route."
    },
    {
      name: "Sheboygan",
      distanceKm: 29,
      note: "About 27 minutes by car. A lakeshore city off I-43."
    }
  ],
  travelModes: [
    {
      id: "by-road",
      icon: "car",
      title: "By road",
      items: ledItems(CIRCUIT_GUIDE.gettingThere, [
        "Address:",
        "From Green Bay or Minneapolis:",
        "From Milwaukee or Chicago:",
        "From the west:",
        "Gates open at 7:00 AM:"
      ])
    },
    {
      id: "parking",
      icon: "parking",
      title: "Parking",
      items: ledItems(CIRCUIT_GUIDE.gettingAround, [
        "Parking:",
        "Preferred parking:",
        "Club parking:"
      ])
    },
    {
      id: "tram-and-paddock",
      icon: "bus",
      title: "Tram and paddock",
      items: ledItems(CIRCUIT_GUIDE.gettingAround, [
        "Tram:",
        "Paddock:",
        "Shuttles from town:"
      ])
    },
    {
      id: "camping-and-cabins",
      icon: "camping",
      title: "Camping and cabins",
      items: ledItems(CIRCUIT_GUIDE.whereToStay, [
        "Cabins and chalet:",
        "Camping:",
        "Camping prices:",
        "Camping rules:"
      ])
    }
  ],
  travelNotes: [
    ...noteParagraphs(CIRCUIT_GUIDE.gettingThere),
    ...noteParagraphs(CIRCUIT_GUIDE.whereToStay)
  ]
}

export const ROAD_AMERICA: IndyCarVenue = {
  slug: "road-america",
  name: "Road America",
  status: "built",
  eventName: ROAD_AMERICA_2027_DISPLAY_TITLE,
  weekend: { start: "2027-06-24", end: "2027-06-27" },
  raceDays: ["2027-06-27"],
  racePage: RACE_PAGE,
  circuitGuide: CIRCUIT_GUIDE,
  template: TEMPLATE,
  photos: []
}
