import type { IndyCarVenue } from "@/content/indycar-venues/types"

/** A made-up venue for render tests. It is not in the registry. */
export const FIXTURE_SLUG = "fixture-speedway"

const DAY = "https://example.com/day"
const GUIDE = "https://example.com/guide"

export const FIXTURE_VENUE: IndyCarVenue = {
  slug: FIXTURE_SLUG,
  name: "Fixture Speedway",
  status: "built",
  eventName: "Fixture 200 2027",
  weekend: { start: "2027-07-16", end: "2027-07-18" },
  raceDays: ["2027-07-18"],
  racePage: {
    title: "Fixture 200 2027",
    statusText: "Tickets on sale.",
    summary: {
      key: "summary",
      title: "Summary",
      blocks: [{ paragraphs: ["The Fixture 200 is a made-up race for tests."] }]
    },
    atAGlance: {
      rows: [
        { label: "Race day", text: "Sunday, July 18, 2027", sourceUrl: DAY },
        { label: "Track", text: "4 km (2.5-mile) oval", wide: true },
        { label: "Laps", text: "  " }
      ],
      note: [
        { text: "Find tickets", url: "https://example.com/tickets" },
        " on the official site."
      ]
    },
    schedule: {
      key: "schedule",
      title: "Weekend schedule",
      sourceUrl: "https://example.com/schedule",
      blocks: [
        { paragraphs: ["Session times not yet published."] },
        {
          days: [
            {
              date: "2027-07-16",
              dateText: "Friday, July 16",
              items: [{ time: "10:30 a.m.", text: "Practice" }]
            },
            { date: "2027-07-18", items: [{ text: "Race" }] }
          ]
        }
      ]
    },
    tickets: {
      key: "tickets",
      title: "Tickets",
      blocks: [
        { paragraphs: ["Buy from the official seller."] },
        {
          table: {
            columns: ["Day", "Ticket", "Price"],
            rows: [["Race Day", "General admission", "US$55"]]
          }
        },
        { list: { title: "Good to know:", items: ["A child ticket is free."] } }
      ]
    },
    whereToSit: {
      key: "where-to-sit",
      title: "Where to sit",
      blocks: [
        {
          paragraphs: [
            {
              lead: "Still on sale on May 12, 2027.",
              text: "Prices are per seat."
            }
          ]
        },
        {
          stands: [
            {
              name: "Turn 1 Grandstand",
              prices: [{ label: "Oct 28–Jan 3", text: "US$86" }],
              facts: ["No cover. No seat backs."]
            }
          ]
        }
      ]
    },
    whatToBring: {
      key: "what-to-bring",
      title: "What to bring",
      sourceUrl: "https://example.com/policies",
      blocks: [
        {
          paragraphs: [
            [
              "The full list is in the ",
              {
                text: "first-timer guide",
                url: "/guides/fixture-2027-first-timer-guide"
              },
              "."
            ]
          ]
        },
        {
          list: {
            items: ["Ear protection", "Sunscreen", "A soft-sided cooler"]
          }
        }
      ]
    },
    raceDayTips: {
      key: "race-day-tips",
      title: "Race-day tips",
      blocks: [
        { paragraphs: ["From the venue's own pages:"] },
        {
          tips: [
            {
              lead: "Arrive early.",
              text: "Gates open at 7 a.m.",
              sourceLabel: "Venue visitor guide",
              sourceUrl: "https://example.com/tips",
              dated: "2027-05-12"
            }
          ]
        }
      ]
    },
    fansSay: {
      key: "fans-say",
      title: "What fans say: Fixture 200",
      intro: "What fans told other fans after past races.",
      cards: [
        {
          title: "Long walks",
          text: "Fans talk about long walks.",
          reports: [
            {
              label: "Fan report · May 2026",
              links: [
                { text: "Forum", url: "https://example.com/forum" },
                { text: "Forum", url: "https://example.com/forum/2" }
              ]
            }
          ]
        }
      ],
      footer: "Based on reports from 1 fan."
    },
    lastRace: {
      key: "last-race",
      title: "Last year's race: 2026",
      blocks: [{ paragraphs: ["There was no previous race."] }]
    },
    faq: [
      {
        question: "Can I bring a cooler to the IndyCar race?",
        answer: "Yes, a soft-sided cooler."
      },
      {
        question: "Is there parking?",
        answer: [
          "Yes, on site. See the ",
          { text: "parking page", url: "https://example.com/parking" },
          "."
        ]
      }
    ],
    sources: {
      intro: "Official pages, checked May 12, 2027.",
      items: [
        {
          publisher: "Fixture Speedway",
          text: [
            { text: "visitor guide", url: GUIDE, checkedOn: "2027-05-12" },
            " and ",
            { text: "track facts", url: DAY, checkedOn: "2027-05-12" }
          ]
        }
      ]
    }
  },
  circuitGuide: {
    atAGlance: {
      rows: [{ label: "Circuit", text: "Fixture Speedway", sourceUrl: DAY }]
    },
    trackFacts: {
      key: "track-facts",
      title: "Track facts",
      blocks: [
        { list: { items: [{ lead: "Layout:", text: "2.5-mile oval." }] } }
      ]
    },
    gettingThere: {
      key: "getting-there",
      title: "Getting there",
      blocks: [{ paragraphs: ["Ten minutes from the airport."] }]
    },
    gettingAround: {
      key: "getting-around",
      title: "Getting around on race weekend",
      blocks: [
        {
          list: {
            title: "Shuttle",
            items: ["A shuttle runs from the airport."]
          }
        }
      ]
    },
    whereToStay: {
      key: "where-to-stay",
      title: "Where to stay",
      blocks: [{ paragraphs: ["Stay downtown."] }]
    },
    whereToSit: {
      key: "where-to-sit",
      title: "Where to sit",
      blocks: [{ paragraphs: ["Prices are on the race page."] }]
    },
    faq: [
      { question: "How far is the airport?", answer: "About 10 km (6 miles)." }
    ],
    sources: {
      intro: "Official pages, checked May 12, 2027.",
      items: [
        {
          publisher: "Fixture Speedway",
          text: [
            {
              text: "access page",
              url: "https://example.com/access",
              checkedOn: "2027-05-12"
            }
          ]
        }
      ],
      notes: ["Distances are map figures."]
    }
  },
  photos: [
    {
      src: "/images/fixture.webp",
      srcSet: "/images/fixture-640.webp 640w, /images/fixture.webp 1280w",
      width: 1280,
      height: 720,
      alt: "Cars through the first corner",
      author: "Example Photographer",
      sourcePageUrl: "https://example.com/photo",
      credit: "Example Photographer, CC BY 4.0",
      creditHtml:
        '<a href="https://example.com/photo">Example Photographer</a>, CC BY 4.0',
      licence: "CC BY 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by/4.0/"
    }
  ]
}

/** The same venue with nothing built. */
export const FIXTURE_PENDING: IndyCarVenue = {
  slug: FIXTURE_SLUG,
  name: "Fixture Speedway",
  status: "pending"
}
