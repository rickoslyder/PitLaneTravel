import type {
  FanTipBullet,
  FanTipSource,
  FanTipsBox
} from "./types"

const F1_2026_CALENDAR = "https://www.formula1.com/en/racing/2026"
const F1_2027_CALENDAR = "https://www.formula1.com/en/racing/2027"
const F1_QATAR_2027 = "https://www.formula1.com/en/racing/2027/qatar"
const LUSAIL_TERMS =
  "https://www.lcsc.qa/terms-conditions/formula-1-qatar-airways-grand-prix-qatar-2026-lic-ticket-terms-conditions"
const LUSAIL_SITE = "https://www.lcsc.qa/"

const POSTS = {
  thread2024: { label: "2024 race thread", href: "https://redd.it/1h4b6e8" },
  thread2025: { label: "2025 race thread", href: "https://redd.it/1pas7t8" },
  reducedMobility2024: {
    label: "Reduced-mobility report, 2024",
    href: "https://redd.it/1h3pad6"
  },
  t2Photos2024: { label: "T2 photo views, 2024", href: "https://redd.it/1h5mhc3" },
  hotelCancellation2025: {
    label: "Hotel cancellation, 2025",
    href: "https://redd.it/1p00g1i"
  }
} satisfies Record<string, FanTipSource>

function fanItem(
  text: string,
  when: string,
  ...posts: FanTipSource[]
): FanTipBullet {
  return { text, report: { when, posts } }
}

export const qatarGrandPrix2026FanTips: FanTipsBox = {
  raceSlug: "qatar-grand-prix-2026-f1-2026",
  heading: "What fans say: Qatar Grand Prix",
  calendarVerifiedOn: "2026-11-11",
  status: [
    "The 2026 Qatar Grand Prix was Round 22 of the official F1 calendar, with the race on Sunday, November 29, 2026. The 2027 Qatar Grand Prix is on the official F1 calendar as Round 23, December 3–5, 2027, with the race on Sunday, December 5. It's a sprint weekend. Session times are still to be confirmed. Checked November 29, 2026. Check ",
    { text: "formula1.com", href: F1_2026_CALENDAR },
    " before booking non-refundable travel."
  ],
  leads: [
    fanItem(
      "In 2025 one fan's five-star Doha hotel booking was cancelled a week before the race, and the same fan passed on reports of another hotel doing the same.",
      "November 2025",
      POSTS.hotelCancellation2025
    )
  ],
  slots: [
    {
      id: "getting-out",
      title: "Getting out",
      bullets: [
        fanItem(
          "In 2024 fans said the Friday Uber queue barely moved, and that the organisers then stopped Uber pick-ups for the rest of the weekend and sent people to the metro shuttle. Several fans said taxis and Ubers were close to impossible after sessions. By Sunday there were enough buses: one fan said they queued for about 5 minutes, and another said they left at 21:10 and were back near the Pearl by 22:35.",
          "December 2024",
          POSTS.thread2024
        ),
        fanItem(
          "In 2025 fans said the free shuttle had a queue but moved. One fan said T2 is far from the shuttles: it took them an hour to get on a bus after qualifying, and on race night they waited an hour on benches and then walked straight on.",
          "November–December 2025",
          POSTS.thread2025
        ),
        fanItem(
          "If walking is hard for you, plan for it. One fan reported that in 2024 the internal shuttle to the grandstands stopped early: at 18:00 on Friday and Saturday, and 16:00 on Sunday. A fan with a relative of reduced mobility was left with about 2 km (1.2 miles) to walk to the taxi area, then more.",
          "November–December 2024",
          POSTS.reducedMobility2024,
          POSTS.thread2024
        )
      ]
    },
    {
      id: "queues",
      title: "Queues to expect",
      bullets: [
        fanItem(
          'Food was the complaint fans repeated most in both years. In 2024 fans said they waited 70 minutes for fries, and over two hours without getting pizza. In 2025 fans described the queues as "often over an hour long".',
          "December 2024 and November 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "Two fans, a year apart, suggested ordering on the Snoonu app and collecting from its pick-up points to skip the food queue.",
          "December 2024 and December 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "In 2024 fans found plenty of clean toilets with short queues. In 2025 several fans reported long, slow queues for the women's toilets, and one found no toilets inside their grandstand.",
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
        label: "Lusail 2026 ticket terms",
        href: LUSAIL_TERMS,
        detail:
          "The 2024 itemised list fills the gaps, because Lusail hasn't published a 2026 banned-items list."
      },
      bullets: [
        "No outside food or drink (baby food excepted), and no bottles, cans or glass (2026 terms). An empty non-glass water bottle was allowed in 2024.",
        "Bags over 75 cm were banned in 2024 and every bag is searched. There were no lockers in 2024 and only one power bank was allowed, so pack light.",
        "Still cameras and phones are fine for personal photos (2026 terms). Lenses over 30 cm, tripods and selfie sticks were banned in 2024, and the 2026 terms ban drones and selfie sticks."
      ],
      note: "Rules can change. Lusail says updated venue information comes through the Lusail Tickets app closer to the event, so check it or lcsc.qa before you go."
    },
    {
      id: "heat-shade-weather",
      title: "Heat, shade and weather",
      bullets: [
        fanItem(
          'Free water was easy to find in both years. One 2024 fan said staff were "literally begging you to take" it.',
          "2024 and 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "Evenings get cool. Fans in both years said to pack a light jacket, because it was around 20°C at night in 2024 and cold and windy after sunset in 2025.",
          "December 2024 and December 2025",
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
          'Two 2024 fans spent more time on Lusail Hill (the general admission area at Turns 1–2) than in their own grandstands. One called it "Probably one of the only circuits where GA has better viewing than any actual grandstand." A 2025 fan called the hill superb value.',
          "2024 and 2025",
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "T2 seats weren't allocated in 2024, so you had to arrive well before the action for a good spot. A 2025 T2 fan said to get there early on Sunday for a view of Turn 1. For photos, one fan recommended the Gate A end of T2.",
          "2024 and 2025",
          POSTS.t2Photos2024,
          POSTS.thread2024,
          POSTS.thread2025
        ),
        fanItem(
          "One 2025 fan said the North Grandstand had good visibility if you sat high enough.",
          "November 2025",
          POSTS.thread2025
        )
      ]
    },
    {
      id: "what-people-paid",
      title: "What people paid and whether it felt worth it",
      bullets: [
        fanItem(
          'One 2025 fan said they paid about £200 for a T2 ticket and £178 for a four-star room near National Museum station, and called it "crazy good value". Another called the ticket very reasonable for F1, F2 and Porsche racing.',
          "November–December 2025",
          POSTS.thread2025
        ),
        fanItem(
          "One 2025 fan found getting around cheap: they said they paid about £7 for an Uber from near the airport and about £14 for two chicken burger meals at the circuit. Fans in both years said the metro was free with a race ticket, and one fan said a day pass cost about QAR 6 anyway.",
          "2024 and 2025",
          POSTS.thread2024,
          POSTS.thread2025
        )
      ]
    },
    {
      id: "fixed-or-got-worse",
      title: "Fixed or got worse",
      bullets: [
        fanItem(
          "Transport got better: 2024's Uber-queue chaos gave way to 2025 reports of a shuttle that \"works fine\". Food queues didn't improve: several fans in both years said they waited over an hour.",
          "2024 to 2025",
          POSTS.thread2024,
          POSTS.thread2025
        )
      ]
    }
  ],
  footer:
    "Based on 16 fan reports from r/GrandPrixTravel, November 2024 to November 2025. Last checked October 31, 2026.",
  sources: Object.values(POSTS),
  officialSources: [
    { label: "Formula 1, 2026 calendar", href: F1_2026_CALENDAR },
    { label: "Formula 1, Qatar Grand Prix 2027", href: F1_QATAR_2027 },
    { label: "Formula 1, 2027 calendar", href: F1_2027_CALENDAR },
    { label: "Lusail 2026 ticket terms", href: LUSAIL_TERMS }
  ],
  knowBeforeYouGo: {
    intro:
      "Official rules and advice for this race. Fans' own experiences are further down, in What fans say.",
    groups: [
      {
        id: "what-you-can-bring",
        title: "What you can bring",
        intro:
          "These are the rules for the 2026 race: the Lusail 2026 ticket terms, plus the 2024 itemised list. Lusail hasn't published a 2026 banned-items list.",
        bullets: [
          [
            "No outside food or drink (baby food excepted), and no bottles, cans or glass (2026 terms). An empty non-glass water bottle was allowed in 2024."
          ],
          [
            "Bags over 75 cm were banned in 2024 and every bag is searched. There were no lockers in 2024 and only one power bank was allowed, so pack light."
          ],
          [
            "Still cameras and phones are fine for personal photos (2026 terms). Lenses over 30 cm, tripods and selfie sticks were banned in 2024, and the 2026 terms ban drones and selfie sticks."
          ]
        ],
        note:
          "Rules can change. Lusail says updated venue information comes through the Lusail Tickets app closer to the event, so check it or lcsc.qa before you go. For 2027, check the rules again before you travel.",
        sources: [
          {
            label:
              "Lusail International Circuit, 2026 ticket terms and 2024 itemised list",
            href: LUSAIL_SITE
          }
        ]
      },
      {
        id: "booking",
        title: "Booking",
        bullets: [
          [
            "If you can, book refundable or flexible fares, and a hotel you can cancel for free."
          ],
          [
            "The 2027 Qatar Grand Prix is on the official F1 calendar for December 3–5, 2027. Session times are still to be confirmed. Check ",
            { text: "formula1.com", href: F1_QATAR_2027 },
            " before booking non-refundable travel."
          ]
        ],
        sources: []
      }
    ]
  }
}
