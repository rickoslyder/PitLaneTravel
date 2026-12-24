/**
 * The completed-state record for the 2026 Abu Dhabi Grand Prix.
 *
 * Every figure shown on the race page and in its standings lives here, so a
 * later points or result change is edited in one file. The drivers' row 4 and
 * constructors' rows 3–4 are exported so the P3 sentence cannot drift from the
 * tables that render them.
 */

export const ABU_DHABI_2026_RACE_SLUG = "abu-dhabi-grand-prix-2026-f1-2026"

export const RESULT_STATUS_LABEL = "Final result."

export type ChampionshipDriverRow = {
  position: number
  driver: string
  team: string
  points: number
}

export type ChampionshipTeamRow = {
  position: number
  team: string
  points: number
}

/** Sensitive row: drivers' championship row 4. */
export const ABU_DHABI_2026_DRIVERS_ROW_4: ChampionshipDriverRow = {
  position: 4,
  driver: "Lando Norris",
  team: "McLaren",
  points: 284
}

/** Sensitive row: constructors' championship row 3. */
export const ABU_DHABI_2026_CONSTRUCTORS_ROW_3: ChampionshipTeamRow = {
  position: 3,
  team: "Red Bull Racing",
  points: 485
}

/** Sensitive row: constructors' championship row 4. */
export const ABU_DHABI_2026_CONSTRUCTORS_ROW_4: ChampionshipTeamRow = {
  position: 4,
  team: "McLaren",
  points: 484
}

export const ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP: ChampionshipDriverRow[] = [
  { position: 1, driver: "Kimi Antonelli", team: "Mercedes", points: 442 },
  { position: 2, driver: "Max Verstappen", team: "Red Bull Racing", points: 341 },
  { position: 3, driver: "George Russell", team: "Mercedes", points: 294 },
  ABU_DHABI_2026_DRIVERS_ROW_4,
  { position: 5, driver: "Lewis Hamilton", team: "Ferrari", points: 283 },
  { position: 6, driver: "Charles Leclerc", team: "Ferrari", points: 262 },
  { position: 7, driver: "Oscar Piastri", team: "McLaren", points: 200 },
  { position: 8, driver: "Isack Hadjar", team: "Red Bull Racing", points: 130 },
  { position: 9, driver: "Liam Lawson", team: "Racing Bulls", points: 91 },
  { position: 10, driver: "Pierre Gasly", team: "Alpine", points: 54 }
]

export const ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP: ChampionshipTeamRow[] = [
  { position: 1, team: "Mercedes", points: 736 },
  { position: 2, team: "Ferrari", points: 545 },
  ABU_DHABI_2026_CONSTRUCTORS_ROW_3,
  ABU_DHABI_2026_CONSTRUCTORS_ROW_4,
  { position: 5, team: "Racing Bulls", points: 116 },
  { position: 6, team: "Alpine", points: 89 },
  { position: 7, team: "Haas F1 Team", points: 32 },
  { position: 8, team: "Audi", points: 29 },
  { position: 9, team: "Williams", points: 16 },
  { position: 10, team: "Aston Martin", points: 7 },
  { position: 11, team: "Cadillac", points: 0 }
]

/**
 * Constructors' P3 sentence, sourced from the rows above so a one-point swap
 * only has to be edited once.
 */
export const ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE =
  `Before the race, Red Bull Racing and McLaren were tied on 456 points for third place in the constructors' championship. ` +
  `${ABU_DHABI_2026_CONSTRUCTORS_ROW_3.team} finished third on ${ABU_DHABI_2026_CONSTRUCTORS_ROW_3.points} points, one point ahead of ${ABU_DHABI_2026_CONSTRUCTORS_ROW_4.team} on ${ABU_DHABI_2026_CONSTRUCTORS_ROW_4.points}. ${RESULT_STATUS_LABEL}`

export const ABU_DHABI_2026_STATUS_LINE =
  "Race finished · Sunday, December 6, 2026 · Round 23 of 23"

export const ABU_DHABI_2026_SUMMARY = [
  "The 2026 Abu Dhabi Grand Prix was the final round of the season, at Yas Marina Circuit on Yas Island, from December 4–6, 2026. The race started at 17:00 local time (13:00 UTC) on Sunday, December 6, in daylight, and finished under floodlights.",
  `Max Verstappen won for Red Bull Racing, 1.672 seconds ahead of Oscar Piastri, with Kimi Antonelli third, 2.315 seconds behind the winner. ${RESULT_STATUS_LABEL}`,
  "Both titles were already decided before the weekend. Kimi Antonelli (Mercedes) clinched the drivers' championship at the Mexico City Grand Prix, where he finished third. He is Formula 1's 36th World Champion and its youngest, at 20 years and 68 days. Mercedes clinched the constructors' championship at the São Paulo Grand Prix, its first since 2021 and its ninth in total. Max Verstappen was confirmed as runner-up in the drivers' championship after the Qatar Grand Prix."
] as const

export const ABU_DHABI_2026_RACE_RESULT = {
  winner: {
    driver: "Max Verstappen",
    team: "Red Bull Racing"
  },
  second: {
    driver: "Oscar Piastri",
    team: "McLaren",
    gap: "+1.672s"
  },
  third: {
    driver: "Kimi Antonelli",
    team: "Mercedes",
    gap: "+2.315s"
  },
  fourth: {
    driver: "George Russell",
    team: "Mercedes",
    gap: "+9.533s"
  },
  fifth: {
    driver: "Lando Norris",
    team: "McLaren",
    gap: "+13.790s",
    note: "after a five-second penalty"
  },
  pole: {
    driver: "Isack Hadjar",
    team: "Red Bull Racing",
    time: "1:23.956",
    note: "his first Formula 1 pole"
  },
  fastestLap: {
    driver: "Max Verstappen",
    team: "Red Bull Racing",
    time: "1:27.335",
    lap: 36
  },
  laps: "58 of 58 scheduled",
  raceTime: "1:27:36.635"
} as const

export const ABU_DHABI_2026_WHAT_HAPPENED =
  "Verstappen took the lead on the penultimate lap. There were two virtual safety-car periods: one early on, after Arvid Lindblad (Racing Bulls) retired following a collision with Pierre Gasly, and another when Gabriel Bortoleto (Audi) stopped. Valtteri Bottas (Cadillac) also retired, with a suspected hydraulics issue. There was no full safety car and no red flag. Liam Lawson was given a five-second time penalty for going off the track and dropped from 10th to 13th. Lando Norris was given a five-second time penalty for leaving the track at Turn 6 and gaining a lasting advantage, which dropped him from fourth to fifth. McLaren asked for a review of that penalty, and on December 12, 2026, the stewards rejected the request, so Norris stays fifth, George Russell stays fourth, and McLaren finishes fourth in the constructors' championship."

export const ABU_DHABI_2026_CHECKED_ON = "December 24, 2026"

export const ABU_DHABI_2026_OFFICIAL_RESULT_LINKS = [
  {
    label: "formula1.com, 2026 Abu Dhabi race result",
    href: "https://www.formula1.com/en/results/2026/races/1302/united-arab-emirates/race-result"
  },
  {
    label: "FIA, final race classification",
    href: "https://www.fia.com/system/files/decision-document/2026_abu_dhabi_grand_prix_-_final_race_classification.pdf"
  },
  {
    label: "FIA, Norris penalty decision",
    href: "https://www.fia.com/system/files/decision-document/2026_abu_dhabi_grand_prix_-_infringement_-_car_1_-_leaving_the_track_and_gaining_an_advantage.pdf"
  },
  {
    label: "FIA, championship points",
    href: "https://www.fia.com/system/files/decision-document/2026_abu_dhabi_grand_prix_-_championship_points.pdf"
  },
  {
    label: "Formula 1 race report",
    href: "https://www.formula1.com/en/latest/article/verstappen-storms-to-sensational-victory-over-piastri-in-abu-dhabi-thriller.4tjWMYdxUNZVi4Rh1DttkW"
  },
  {
    label: "Formula 1, verdict in McLaren's Right of Review",
    href: "https://www.formula1.com/en/latest/article/verdict-delivered-in-mclarens-abu-dhabi-gp-right-of-review-appeal.6r0ThGGpqTxJRqON9i8biD"
  }
] as const

export const ABU_DHABI_2026_CHAMPIONSHIP_SOURCES = [
  {
    label: "formula1.com, 2026 drivers' standings",
    href: "https://www.formula1.com/en/results/2026/drivers"
  },
  {
    label: "formula1.com, 2026 team standings",
    href: "https://www.formula1.com/en/results/2026/team"
  },
  {
    label: "FIA, championship points",
    href: "https://www.fia.com/system/files/decision-document/2026_abu_dhabi_grand_prix_-_championship_points.pdf"
  }
] as const

export const ABU_DHABI_2026_KEY_FACTS = [
  { label: "Circuit", value: "Yas Marina Circuit, Yas Island, Abu Dhabi" },
  { label: "Lap", value: "about 3.3 miles (5.281 km)" },
  { label: "Race distance", value: "58 laps, 190 miles (306.188 km)" },
  { label: "First Grand Prix", value: "2009" },
  {
    label: "Fastest lap time published on the official race page",
    value: "1:25.637, Kevin Magnussen (2024). Checked November 29, 2026."
  },
  { label: "Local time", value: "UTC+4" }
] as const

export const ABU_DHABI_2026_KEY_FACTS_SOURCE = {
  label: "formula1.com, Abu Dhabi Grand Prix 2026",
  href: "https://www.formula1.com/en/racing/2026/united-arab-emirates"
} as const

export const ABU_DHABI_2026_NEXT_RACE = {
  heading: "Next race here: Abu Dhabi Grand Prix 2027",
  paragraphs: [
    "The 2027 Abu Dhabi Grand Prix is on December 10–12, 2027, as Round 24 of the season. It will be Abu Dhabi's first Sprint weekend: Practice 1 and Sprint Qualifying on Friday, December 10, the Sprint and Qualifying on Saturday, December 11, and the race on Sunday, December 12. Session times haven't been announced yet.",
    "The promoter's ticket week starts on Thursday, December 9, as a ticket-holder day. The Formula 1 race weekend is Friday to Sunday, December 10–12."
  ],
  tickets:
    "general admission tickets aren't on general sale yet. You can join the waitlist on the official F1 ticket store. The promoter, Abu Dhabi GP, has a 2027 presale registration, which it says is valid for three-day and four-day ticket holders.",
  chip: "2027 · Waitlist open",
  primary: {
    label: "Join the waitlist on the official F1 ticket store",
    href: "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
  },
  secondary: {
    label: "Abu Dhabi GP, the official promoter",
    href: "https://www.abudhabigp.com/en"
  },
  sources: [
    {
      label: "formula1.com, 2027 calendar",
      href: "https://www.formula1.com/en/racing/2027"
    },
    {
      label: "formula1.com, Abu Dhabi Grand Prix 2027",
      href: "https://www.formula1.com/en/racing/2027/united-arab-emirates"
    },
    {
      label: "F1 ticket store, Abu Dhabi",
      href: "https://ticketing.formula1.com/abu-dhabi/"
    }
  ]
} as const

export const ABU_DHABI_2026_GETTING_THERE = {
  text: "The circuit guide's travel facts stay as they are. Yas Marina Circuit's own FAQ says Yas Island is about 10 minutes by taxi from Zayed International Airport (AUH).",
  source: {
    label: "Yas Marina Circuit FAQ",
    href: "https://www.yasmarinacircuit.com/en/faq"
  }
} as const

export const ABU_DHABI_2026_PLAN_YOUR_TRIP = [
  {
    label: "Abu Dhabi Grand Prix travel guide",
    href: "/guides/abu-dhabi-grand-prix-travel-guide"
  },
  {
    label: "First time at the Abu Dhabi Grand Prix",
    href: "/guides/abu-dhabi-grand-prix-travel-guide/first-timers"
  },
  {
    label: "Abu Dhabi Grand Prix with kids",
    href: "/guides/abu-dhabi-grand-prix-travel-guide/with-kids"
  },
  {
    label: "What to bring to the Abu Dhabi Grand Prix",
    href: "/guides/abu-dhabi-grand-prix-travel-guide/what-to-bring"
  }
] as const
