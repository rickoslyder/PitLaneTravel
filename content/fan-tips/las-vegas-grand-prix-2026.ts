import type {
  FanTipBullet,
  FanTipSource,
  FanTipsBox
} from "./types"

const LAS_VEGAS_AZ_GUIDE_HREF = "https://f1lasvegasgp.com/plan/f1-az-guide/"
const F1_2026_CALENDAR = "https://www.formula1.com/en/racing/2026"
const F1_2027_CALENDAR = "https://www.formula1.com/en/racing/2027"
const F1_LAS_VEGAS_2027 = "https://www.formula1.com/en/racing/2027/las-vegas"

const AZ_GUIDE: FanTipSource = {
  label: "Las Vegas Grand Prix, 2026 A–Z Guide",
  href: LAS_VEGAS_AZ_GUIDE_HREF
}

const POSTS = {
  thread2024: { label: "2024 race thread", href: "https://redd.it/1gz5qv9" },
  tMobileZone2025: {
    label: "T-Mobile Zone at Sphere, 2025",
    href: "https://redd.it/1p3k5if"
  },
  hotelRoom2025: {
    label: "Watching from a hotel room, 2025",
    href: "https://redd.it/1omqvbg"
  },
  priceCuts2025: { label: "2025 price cuts", href: "https://redd.it/1ja8vgv" },
  mainGrandstand2024: {
    label: "Main grandstand view, 2024",
    href: "https://redd.it/1gymmah"
  },
  thread2025: { label: "2025 race thread", href: "https://redd.it/1p4lovo" }
} satisfies Record<string, FanTipSource>

function fanItem(
  text: string,
  when: string,
  ...posts: FanTipSource[]
): FanTipBullet {
  return { text, report: { when, posts } }
}

export const lasVegasGrandPrix2026FanTips: FanTipsBox = {
  raceSlug: "las-vegas-grand-prix-2026-f1-2026",
  heading: "What fans say: Las Vegas Grand Prix",
  calendarVerifiedOn: "2026-11-11",
  status: [
    "The 2026 Las Vegas Grand Prix was Round 21 of the official F1 calendar, with the race on Saturday, November 21, 2026, at 20:00 local time. The 2027 Las Vegas Grand Prix is on the official F1 calendar as Round 22, November 18–20, 2027, with the race on Saturday, November 20. Session times are still to be confirmed. Checked November 29, 2026. Check ",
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
          'Staying on the Strip and walking worked for several 2024 fans: one said it took about 20 minutes on foot from Planet Hollywood to their Turn 1 seat, an easy walk from Park MGM that was "quicker getting there, especially when leaving", and "easy in and out" from East Harmon.',
          "November 2024",
          POSTS.thread2024
        ),
        fanItem(
          "The monorail is the other way out. One 2024 fan stayed at a hotel with a monorail station, and another said they waited an hour after the race and then found no queue for it.",
          "November 2024",
          POSTS.thread2024
        ),
        fanItem(
          "Allow time on the pedestrian bridges. In 2025 one fan found escalators out after rain and one set of stairs per crossing, and another described a packed escalator that suddenly sped up on race day.",
          "November 2025",
          POSTS.thread2025
        ),
        fanItem(
          "2025 walking times varied. One fan staying at the Palazzo said they reached their seats in 30–40 minutes. Another, staying at the Aria, said the walk to the main grandstand took over an hour, and the crowd leaving was dense and felt unsafe on dark stairs.",
          "November 2025",
          POSTS.thread2025
        )
      ]
    },
    {
      id: "queues",
      title: "Queues to expect",
      bullets: [
        fanItem(
          'Queues were short in 2024 reports: one fan saw "no lines" for food. Soft drinks were hit and miss, though: some bars wouldn\'t hand them out free, and some sections ran out.',
          "November 2024",
          POSTS.thread2024
        ),
        fanItem(
          "One 2024 fan said the glass-floored viewing tower in the Heineken zone moved people on every 5 minutes.",
          "November 2024",
          POSTS.thread2024
        ),
        fanItem(
          "In 2025 several fans described long, slow entry: one said it took 45 minutes to get in, others reported 90-minute security queues, and one got in at 19:20 for the 20:00 race.",
          "November 2025",
          POSTS.thread2025
        ),
        fanItem(
          "After the 2025 race, fans reported 30-minute drinks queues, 40-minute toilet queues, and water running out in some areas. One fan in the grandstand said food and drinks were only sold behind the seats.",
          "November 2025",
          POSTS.thread2025
        )
      ]
    },
    {
      id: "what-you-can-bring",
      title: "What you can bring",
      source: {
        label: "Las Vegas GP A–Z Guide (2026)",
        href: LAS_VEGAS_AZ_GUIDE_HREF,
        detail: "Last checked 31 Oct 2026."
      },
      bullets: [
        "Clear bags only, no larger than 12 x 6 x 12 inches, plus a small clutch up to 8 x 5 inches. No backpacks, hydration packs, coolers, seat cushions, or go-pro sticks or poles.",
        "Empty clear plastic water bottles and factory-sealed clear plastic water bottles up to 20 oz (600 ml) are allowed, and there are water-refill stations. No other outside food or drink, and no cans, cartons, or glass.",
        "Non-professional cameras are allowed for still photos (no detachable lenses). The 2026 A–Z Guide does not mention sunscreen; aerosol sunscreen is banned, so cream is the safer option."
      ],
      note: `Rules can change. Check the official Las Vegas GP A–Z Guide before you go: ${LAS_VEGAS_AZ_GUIDE_HREF}`
    },
    {
      id: "heat-shade-weather",
      title: "Heat, shade and weather",
      bullets: [
        fanItem(
          'Night races are cold. 2024 fans described it as "FREEZING", with one saying 8–10C (46–50F) and that a mid-layer and coat were not optional. A 2025 fan sitting near the Sphere said it was "freezing, even in late November" and they left early.',
          "November 2024 and November 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "Rain stops play. In 2024 a storm delayed the race and emptied the stands, and in 2025 rain delayed Saturday again. Bring a jacket you don't mind getting wet: a 2024 fan said they didn't, and left soaked.",
          "November 2024 and November 2025",
          POSTS.thread2024,
          POSTS.thread2025
        )
      ]
    },
    {
      id: "seat-and-view",
      title: "Seat and view gotchas",
      bullets: [
        fanItem(
          "In 2024, two fans in the Sphere general admission zone (T-Mobile Zone at Sphere) said there was no assigned seating and it filled up for the race, so get there early. One watching from the Flamingo said Sphere seats face away from the track and you watch on the screen.",
          "November 2024 and November 2025",
          POSTS.thread2024,
          POSTS.tMobileZone2025,
          POSTS.hotelRoom2025
        ),
        fanItem(
          "Several 2024 fans were unhappy with limited views: Turn 1 at the Palazzo end went behind a building, a seat one fan said they paid US$600 for and called the worst they'd had, and an Oasis Club view that was \"85% LED screen\". One 2024 grandstand fan said you'd miss on-track action and have to watch the screen.",
          "November 2024 and November 2025",
          POSTS.mainGrandstand2024,
          POSTS.thread2024
        )
      ]
    },
    {
      id: "what-people-paid",
      title: "What people paid and whether it felt worth it",
      bullets: [
        fanItem(
          'One 2024 fan found track-view hotel rooms expensive: they said they paid about US$2,000 for a room, then about US$1,600 more at check-in for a premium view. The same fan said ordinary rooms "absolutely cratered" before the race. Another used points at a Strip hotel and got a "pretty darn good view".',
          "November 2025",
          POSTS.hotelRoom2025
        ),
        fanItem(
          "In 2025, fans said they paid about US$475 for Sphere general admission on race day, US$830 for a three-day T-Mobile Zone general admission pass, and US$620 for a three-day West Harmon seat on resale. One fan called the race about three times the price of similar seats elsewhere.",
          "November 2025",
          POSTS.thread2025,
          POSTS.tMobileZone2025
        )
      ]
    },
    {
      id: "fixed-or-got-worse",
      title: "Fixed or got worse",
      bullets: [
        fanItem(
          "The direction of prices was mixed between 2024 and 2025. One fan reported cuts at the top end. Another fan said their T-Mobile Zone section went from US$600 a ticket to a US$1,200 asking price.",
          "March and November 2025",
          POSTS.priceCuts2025,
          POSTS.tMobileZone2025
        ),
        fanItem(
          "Two fans who had been before said 2025 felt worse. One said the food that came with their ticket in 2024 was gone and the bars ran out, and the other said it had got worse every year.",
          "November 2025",
          POSTS.thread2025
        )
      ]
    }
  ],
  footer:
    "Based on reports from 34 fans on r/GrandPrixTravel, November 2024 to November 2025. Last checked October 31, 2026.",
  sources: Object.values(POSTS),
  officialSources: [
    AZ_GUIDE,
    { label: "Formula 1, 2026 calendar", href: F1_2026_CALENDAR },
    { label: "Formula 1, Las Vegas Grand Prix 2027", href: F1_LAS_VEGAS_2027 },
    { label: "Formula 1, 2027 calendar", href: F1_2027_CALENDAR }
  ],
  knowBeforeYouGo: {
    intro:
      "Official rules and advice for this race. Fans' own experiences are further down, in What fans say.",
    groups: [
      {
        id: "entry-times",
        title: "Entry times",
        bullets: [
          [
            "In 2026, doors opened at 16:00 on Thursday and Friday and 13:30 on Saturday, local time. Last entry was 30 minutes after the last session."
          ]
        ],
        sources: [AZ_GUIDE],
        sourceDetail: "checked October 31, 2026"
      },
      {
        id: "what-you-can-bring",
        title: "What you can bring",
        intro:
          "These are the 2026 rules. Check the official A–Z Guide again before the 2027 race.",
        bullets: [
          [
            "Clear bags only, no larger than 12 x 6 x 12 inches (about 30 x 15 x 30 cm), plus a small clutch up to 8 x 5 inches (about 20 x 13 cm). No backpacks, hydration packs, coolers, seat cushions, or go-pro sticks or poles."
          ],
          [
            "Empty clear plastic water bottles and factory-sealed clear plastic water bottles up to 20 oz (600 ml) are allowed, and there are water-refill stations. No other outside food or drink, and no cans, cartons, or glass."
          ],
          [
            "Non-professional cameras are allowed for still photos (no detachable lenses). The 2026 A–Z Guide does not mention sunscreen; aerosol sunscreen is banned, so cream is the safer option."
          ]
        ],
        note: "Rules can change. Check the official Las Vegas GP A–Z Guide before you go.",
        sources: [AZ_GUIDE],
        sourceDetail: "checked October 31, 2026"
      },
      {
        id: "booking",
        title: "Booking",
        bullets: [
          [
            "The 2027 Las Vegas Grand Prix is on the official F1 calendar for November 18–20, 2027. Session times are still to be confirmed. Check ",
            { text: "formula1.com", href: F1_LAS_VEGAS_2027 },
            " before booking non-refundable travel."
          ]
        ],
        sources: []
      }
    ]
  }
}
