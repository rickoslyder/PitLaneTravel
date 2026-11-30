import type {
  FanTipBullet,
  FanTipSource,
  FanTipsBox
} from "./types"

const F1_2026_CALENDAR = "https://www.formula1.com/en/racing/2026"
const ABU_DHABI_FAQ = "https://www.abudhabigp.com/en/faq"
const ABU_DHABI_TERMS = "https://www.abudhabigp.com/en/terms-and-conditions"
const YAS_MALL_PARKING = "https://www.yasmall.ae/en/services/ticketless-parking"
const YAS_MALL_PARKING_FAQ =
  "https://www.yasmall.ae/en/ticketless-parking-faq"

const POSTS = {
  thread2025: { label: "2025 race thread", href: "https://redd.it/1pgkmfc" },
  thread2024: { label: "2024 race thread", href: "https://redd.it/1h9sfco" },
  taxi2024: { label: "Taxi report, 2024", href: "https://redd.it/1h9pxrg" },
  hospitality2025: {
    label: "Hospitality review, 2025",
    href: "https://redd.it/1pi2fsf"
  },
  prices2026: { label: "2026 ticket prices", href: "https://redd.it/1qwpnjc" }
} satisfies Record<string, FanTipSource>

const OFFICIAL_RULES: FanTipSource[] = [
  { label: "Abu Dhabi Grand Prix 2026 FAQ", href: ABU_DHABI_FAQ },
  { label: "conditions of entry, January 2025", href: ABU_DHABI_TERMS }
]

function fanItem(
  text: string,
  when: string,
  ...posts: FanTipSource[]
): FanTipBullet {
  return { text, report: { when, posts } }
}

export const abuDhabiGrandPrix2026FanTips: FanTipsBox = {
  raceSlug: "abu-dhabi-grand-prix-2026-f1-2026",
  heading: "What fans say: Abu Dhabi Grand Prix",
  calendarVerifiedOn: "2026-11-11",
  status: [
    "On the official F1 calendar as Round 23, with the race on Sunday, December 6, 2026. Checked November 11, 2026. Check ",
    { text: "formula1.com", href: F1_2026_CALENDAR },
    " before booking non-refundable travel."
  ],
  leads: [],
  slots: [
    {
      id: "getting-out",
      title: "Getting out",
      bullets: [
        fanItem(
          "Most 2025 reports describe one funnel: everyone heads for Yas Mall, buses run short and taxis are hard to get. One fan walked from the West Grandstand to the mall rather than queue, and said you only get a bus if you skip the podium. Another described people mobbing the shuttle when it arrived.",
          "December 2025",
          POSTS.thread2025
        ),
        fanItem(
          "If the shuttle stalls, a Yas Island hotel can be your way out. In 2025 a hospitality guest was sent to Gate 19 for the public shuttle, saw no buses after 10 minutes, and got a Careem from a nearby hotel. In 2024 another fan found no cars on the apps and finally got a Careem from a hotel at about 22:00.",
          "December 2024 and December 2025",
          POSTS.taxi2024,
          POSTS.thread2025
        ),
        fanItem(
          "Plenty of fans stay in Dubai. One fan who drove from Dubai in 2024 said it took about 1.5 hours each way. Another said that in 2025 they reached Yas Mall in about 1 hour 10 minutes, with no traffic until the mall car park.",
          "2024 and 2025",
          POSTS.thread2024,
          POSTS.thread2025
        )
      ]
    },
    {
      id: "queues",
      title: "Queues to expect",
      bullets: [
        fanItem(
          'The public pit-lane walk was crowded in both years. In 2024 one parent said the entrance was closed early and felt unsafe with a 6-year-old, and another fan was turned away at the end of the queue. In 2025 one fan called the evening walk "so close to stampede type situation".',
          "December 2024 and December 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "Paying for early access didn't help in 2025. Two fans said general admission got in first: one said they queued for about two hours, and the other said their line didn't move for an hour.",
          "December 2025",
          POSTS.thread2025
        ),
        fanItem(
          "One 2025 fan who had also been to Qatar said the food queues were shorter here. In 2024 one fan said the food stalls wouldn't take cash, so carry a card.",
          "2024 and 2025",
          POSTS.thread2024,
          POSTS.thread2025
        )
      ]
    },
    {
      id: "what-you-can-bring",
      title: "What you can bring",
      source: {
        label: "abudhabigp.com 2026 FAQ",
        href: ABU_DHABI_FAQ
      },
      bullets: [
        "No outside food or drink (baby food excepted). Refillable water containers allowed (2026 FAQ); other bottles, cans and flasks aren't.",
        "No large backpacks, coolers or anything that won't fit under your seat. There's no cloakroom at the circuit (January 2025 terms).",
        "Still cameras and phones are fine for personal photos. Cameras, including the lens, must be under 30 cm, and video cameras aren't allowed."
      ],
      note: "Rules can change. Check abudhabigp.com or the official app before you go."
    },
    {
      id: "heat-shade-weather",
      title: "Heat, shade and weather",
      bullets: [
        fanItem(
          "One 2024 fan in the upper level of the South Grandstand said it was hot but had a nice breeze.",
          "December 2024",
          POSTS.thread2024
        )
      ]
    },
    {
      id: "seat-and-view",
      title: "Seat and view gotchas",
      bullets: [
        fanItem(
          "For overtaking, fans in both years pointed to the West and South Grandstands.",
          "2024 and 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "Pick your block carefully in West Straight Premium. One 2025 fan in section 3 had the corner blocked by the bigger West Grandstand and recommends section 4 or higher. Another, in block 6, could see only the last two grid boxes and would pick block 7 or 8.",
          "December 2025",
          POSTS.thread2025
        ),
        fanItem(
          'Hospitality isn\'t always the best view. In 2025 one Horizon Terrace guest said the hill had a better view. A 360 at Sixteen guest said fewer than half of guests got a track-facing seat: "Great experience as a vibe, not great to follow the action."',
          "December 2025",
          POSTS.hospitality2025,
          POSTS.thread2025
        )
      ]
    },
    {
      id: "what-people-paid",
      title: "What people paid and whether it felt worth it",
      bullets: [
        fanItem(
          "In February 2026, one fan said they had paid AED 2,285 for West Premium in 2025 and were quoted AED 5,473 for 2026, including a AED 273 service fee. That's one fan's report, not an official price.",
          "February 2026",
          POSTS.prices2026
        ),
        fanItem(
          'Two 2025 fans felt short-changed by premium extras: one said they paid about €2,400 for two Horizon Terrace tickets and got a poor race view, and the other said they paid AED 600 for an early-access pit walk they called "an absolute shambles".',
          "December 2025",
          POSTS.thread2025,
          POSTS.hospitality2025
        )
      ]
    },
    {
      id: "fixed-or-got-worse",
      title: "Fixed or got worse",
      bullets: [
        fanItem(
          "Yas Mall parking got worse in 2025. Fans said it was no longer fully free. One fan was told the first 3 hours were free, then AED 20 an hour. Another said they paid about US$30 on the Friday and spent 45 minutes finding a space on the Sunday.",
          "December 2025",
          POSTS.thread2025
        ),
        fanItem(
          "The pit-lane walk crowding wasn't fixed between 2024 and 2025, and one fan said the Thursday pit walk is no longer included as standard for 2026.",
          "2024 to 2026",
          POSTS.thread2024,
          POSTS.thread2025,
          POSTS.prices2026
        )
      ]
    }
  ],
  footer:
    "Based on reports from 13 fans on r/GrandPrixTravel, December 2024 to February 2026. Last checked October 31, 2026.",
  sources: Object.values(POSTS),
  officialSources: [
    { label: "Formula 1, 2026 calendar", href: F1_2026_CALENDAR },
    { label: "Abu Dhabi Grand Prix 2026 FAQ", href: ABU_DHABI_FAQ },
    {
      label: "Abu Dhabi Grand Prix conditions of entry, January 2025",
      href: ABU_DHABI_TERMS
    },
    { label: "Yas Mall, ticketless parking", href: YAS_MALL_PARKING },
    { label: "Yas Mall, ticketless parking FAQ", href: YAS_MALL_PARKING_FAQ }
  ],
  knowBeforeYouGo: {
    intro:
      "Official rules and advice for this race. Fans' own experiences are further down, in What fans say.",
    groups: [
      {
        id: "what-you-can-bring",
        title: "What you can bring",
        bullets: [
          [
            "No outside food or drink (baby food excepted). Refillable water containers are allowed; other bottles, cans and flasks aren't."
          ],
          [
            "No large backpacks, coolers or anything that won't fit under your seat. There's no cloakroom at the circuit."
          ],
          [
            "Still cameras and phones are fine for personal photos. Cameras, including the lens, must be under 30 cm, and video cameras aren't allowed."
          ]
        ],
        note: "Rules can change. Check abudhabigp.com or the official app before you go.",
        sources: OFFICIAL_RULES
      },
      {
        id: "sun-and-heat",
        title: "Sun and heat",
        bullets: [
          [
            "Sunscreen isn't on the 2026 banned list, and the circuit's terms (January 2025) ask every fan to look after their own sun protection and hydration."
          ]
        ],
        sources: OFFICIAL_RULES
      },
      {
        id: "parking",
        title: "Parking at Yas Mall",
        bullets: [
          [
            "Normally the first 4 hours a day are free, then AED 20 for the 5th hour and AED 10 an hour after that, paid by Salik or QR code. Over the 2025 race weekend it charged more, with 3 free hours, then AED 30 and AED 20 an hour. No 2026 race-weekend rate has been published, so check yasmall.ae before you drive."
          ]
        ],
        sources: [
          { label: "Yas Mall, ticketless parking", href: YAS_MALL_PARKING },
          { label: "ticketless parking FAQ", href: YAS_MALL_PARKING_FAQ }
        ],
        sourceDetail: "checked October 31, 2026"
      },
      {
        id: "booking",
        title: "Booking",
        bullets: [
          [
            "If you can, book refundable or flexible fares, and a hotel you can cancel for free."
          ],
          [
            "Dates and session times can change. Check ",
            { text: "formula1.com", href: F1_2026_CALENDAR },
            " before booking non-refundable travel."
          ]
        ],
        sources: []
      }
    ]
  },
  keyFact: {
    term: "Parking at Yas Mall",
    text: "Normally the first 4 hours a day are free, then AED 20 for the 5th hour and AED 10 an hour after that, paid by Salik or QR code. Over the 2025 race weekend it charged more, with 3 free hours, then AED 30 and AED 20 an hour. No 2026 race-weekend rate has been published, so check yasmall.ae before you drive. Source: Yas Mall, ticketless parking and ticketless parking FAQ, checked October 31, 2026."
  }
}
