/**
 * Race results for completed races, keyed by race slug.
 *
 * One entry per race, rendered by the completed-race block on the race page.
 * Fill a series by appending entries to RACE_RESULTS:
 *   - slug: the race page slug, for example "24-hours-of-le-mans-2026-wec-2026".
 *   - podium: the finishing order from the series' official results page.
 *     Give the top three overall. For WEC, set classLabel ("Hypercar",
 *     "LMGT3") on an entry to list a class winner instead. team is the team,
 *     or the car for series that list one. timeOrGap is the winner's time or
 *     the gap to the winner, written as the series prints it.
 *   - recap: two to four sentences that say only what the results page
 *     supports.
 *   - sourceUrl: the official series results page for that race.
 *   - provisional: true while the result can still change (for example
 *     subject to appeal). The page then says so.
 * A race with no entry shows "Not listed yet". Never fill an entry from
 * memory or from a source other than the official series site.
 */

import {
  ABU_DHABI_2026_OFFICIAL_RESULT_LINKS,
  ABU_DHABI_2026_RACE_RESULT,
  ABU_DHABI_2026_RACE_SLUG,
  ABU_DHABI_2026_SUMMARY
} from "@/data/races/abu-dhabi-grand-prix-2026-result"

export type RacePodiumEntry = {
  position: number
  /** Driver, rider or crew name. */
  name: string
  /** Team, or the car where the series lists one. */
  team: string
  /** The winner's time, or the gap to the winner. */
  timeOrGap?: string
  /** WEC class, when the entry is a class winner. */
  classLabel?: string
}

export type RaceResultRecord = {
  slug: string
  podium: readonly RacePodiumEntry[]
  /** Two to four sentences. */
  recap: string
  /** The series' official results page. */
  sourceUrl: string
  /** True while the result can still change. */
  provisional: boolean
}

export const PROVISIONAL_RESULT_NOTE = "Provisional result, subject to appeal."

const ABU_DHABI_2026 = ABU_DHABI_2026_RACE_RESULT

export const RACE_RESULTS: readonly RaceResultRecord[] = [
  {
    slug: "australian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "1:23:06.801"
      },
      {
        position: 2,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+2.974s"
      },
      {
        position: 3,
        name: "Charles Leclerc",
        team: "Ferrari",
        timeOrGap: "+15.519s"
      }
    ],
    recap:
      "George Russell won for Mercedes, finishing the 58 laps in 1:23:06.801. Kimi Antonelli (Mercedes) was second, 2.974 seconds behind, and Charles Leclerc (Ferrari) took third, 15.519 seconds off the winner. It was Russell's first win of the 2026 season. Mercedes took first and second.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1279/australia/race-result",
    provisional: false
  },
  {
    slug: "chinese-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:33:15.607"
      },
      {
        position: 2,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "+5.515s"
      },
      {
        position: 3,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "+25.267s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 56 laps in 1:33:15.607. George Russell (Mercedes) was second, 5.515 seconds behind, and Lewis Hamilton (Ferrari) took third, 25.267 seconds off the winner. It was Antonelli's first win of the 2026 season. Mercedes took first and second.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1280/china/race-result",
    provisional: false
  },
  {
    slug: "japanese-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:28:03.403"
      },
      {
        position: 2,
        name: "Oscar Piastri",
        team: "McLaren",
        timeOrGap: "+13.722s"
      },
      {
        position: 3,
        name: "Charles Leclerc",
        team: "Ferrari",
        timeOrGap: "+15.270s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 53 laps in 1:28:03.403. Oscar Piastri (McLaren) was second, 13.722 seconds behind, and Charles Leclerc (Ferrari) took third, 15.270 seconds off the winner. It was Antonelli's second win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1281/japan/race-result",
    provisional: false
  },
  {
    slug: "miami-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:33:19.273"
      },
      {
        position: 2,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "+3.264s"
      },
      {
        position: 3,
        name: "Oscar Piastri",
        team: "McLaren",
        timeOrGap: "+27.092s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 57 laps in 1:33:19.273. Lando Norris (McLaren) was second, 3.264 seconds behind, and Oscar Piastri (McLaren) took third, 27.092 seconds off the winner. It was Antonelli's third win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1284/miami/race-result",
    provisional: false
  },
  {
    slug: "canadian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:28:15.758"
      },
      {
        position: 2,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "+10.768s"
      },
      {
        position: 3,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+11.276s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 68 laps in 1:28:15.758. Lewis Hamilton (Ferrari) was second, 10.768 seconds behind, and Max Verstappen (Red Bull Racing) took third, 11.276 seconds off the winner. It was Antonelli's fourth win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1285/canada/race-result",
    provisional: false
  },
  {
    slug: "monaco-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "2:23:31.243"
      },
      {
        position: 2,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "+6.271s"
      },
      {
        position: 3,
        name: "Isack Hadjar",
        team: "Red Bull Racing",
        timeOrGap: "+23.394s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 78 laps in 2:23:31.243. Lewis Hamilton (Ferrari) was second, 6.271 seconds behind, and Isack Hadjar (Red Bull Racing) took third, 23.394 seconds off the winner. It was Antonelli's fifth win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1286/monaco/race-result",
    provisional: false
  },
  {
    slug: "barcelona-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "1:32:28.105"
      },
      {
        position: 2,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "+19.561s"
      },
      {
        position: 3,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "+23.719s"
      }
    ],
    recap:
      "Lewis Hamilton won for Ferrari, finishing the 66 laps in 1:32:28.105. George Russell (Mercedes) was second, 19.561 seconds behind, and Lando Norris (McLaren) took third, 23.719 seconds off the winner. It was Hamilton's first win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1287/barcelona-catalunya/race-result",
    provisional: false
  },
  {
    slug: "austrian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "1:26:37.979"
      },
      {
        position: 2,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+1.611s"
      },
      {
        position: 3,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+1.986s"
      }
    ],
    recap:
      "George Russell won for Mercedes, finishing the 71 laps in 1:26:37.979. Max Verstappen (Red Bull Racing) was second, 1.611 seconds behind, and Kimi Antonelli (Mercedes) took third, 1.986 seconds off the winner. It was Russell's second win of the 2026 season. Mercedes had two cars on the podium.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1288/austria/race-result",
    provisional: false
  },
  {
    slug: "british-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Charles Leclerc",
        team: "Ferrari",
        timeOrGap: "1:27:11.335"
      },
      {
        position: 2,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "+0.427s"
      },
      {
        position: 3,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "+0.772s"
      }
    ],
    recap:
      "Charles Leclerc won for Ferrari, finishing the 52 laps in 1:27:11.335. George Russell (Mercedes) was second, 0.427 seconds behind, and Lewis Hamilton (Ferrari) took third, 0.772 seconds off the winner. It was Leclerc's first win of the 2026 season. Ferrari had two cars on the podium.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1289/great-britain/race-result",
    provisional: false
  },
  {
    slug: "belgian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:24:42.479"
      },
      {
        position: 2,
        name: "Charles Leclerc",
        team: "Ferrari",
        timeOrGap: "+1.952s"
      },
      {
        position: 3,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+11.586s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 44 laps in 1:24:42.479. Charles Leclerc (Ferrari) was second, 1.952 seconds behind, and Max Verstappen (Red Bull Racing) took third, 11.586 seconds off the winner. It was Antonelli's sixth win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1290/belgium/race-result",
    provisional: false
  },
  {
    slug: "hungarian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "1:39:56.180"
      },
      {
        position: 2,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+15.080s"
      },
      {
        position: 3,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+18.728s"
      }
    ],
    recap:
      "Lando Norris won for McLaren, finishing the 70 laps in 1:39:56.180. Max Verstappen (Red Bull Racing) was second, 15.080 seconds behind, and Kimi Antonelli (Mercedes) took third, 18.728 seconds off the winner. It was Norris's first win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1291/hungary/race-result",
    provisional: false
  },
  {
    slug: "dutch-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "2:04:44.859"
      },
      {
        position: 2,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+11.536s"
      },
      {
        position: 3,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "+15.906s"
      }
    ],
    recap:
      "Lando Norris won for McLaren, finishing the 72 laps in 2:04:44.859. Kimi Antonelli (Mercedes) was second, 11.536 seconds behind, and George Russell (Mercedes) took third, 15.906 seconds off the winner. It was Norris's second win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1292/netherlands/race-result",
    provisional: false
  },
  {
    slug: "italian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:51:15.281"
      },
      {
        position: 2,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "+3.857s"
      },
      {
        position: 3,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+14.718s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 53 laps in 1:51:15.281. George Russell (Mercedes) was second, 3.857 seconds behind, and Max Verstappen (Red Bull Racing) took third, 14.718 seconds off the winner. It was Antonelli's seventh win of the 2026 season. Mercedes took first and second.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1293/italy/race-result",
    provisional: false
  },
  {
    slug: "spanish-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:34:23.754"
      },
      {
        position: 2,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+4.351s"
      },
      {
        position: 3,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "+5.089s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 57 laps in 1:34:23.754. Max Verstappen (Red Bull Racing) was second, 4.351 seconds behind, and Lando Norris (McLaren) took third, 5.089 seconds off the winner. It was Antonelli's eighth win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1294/spain/race-result",
    provisional: false
  },
  {
    slug: "azerbaijan-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "1:38:02.143"
      },
      {
        position: 2,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+0.196s"
      },
      {
        position: 3,
        name: "Isack Hadjar",
        team: "Red Bull Racing",
        timeOrGap: "+10.704s"
      }
    ],
    recap:
      "George Russell won for Mercedes, finishing the 51 laps in 1:38:02.143. Max Verstappen (Red Bull Racing) was second, 0.196 seconds behind, and Isack Hadjar (Red Bull Racing) took third, 10.704 seconds off the winner. It was Russell's third win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1295/azerbaijan/race-result",
    provisional: false
  },
  {
    slug: "bahrain-grand-prix-in-malaysia-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "1:47:14.808"
      },
      {
        position: 2,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+2.307s"
      },
      {
        position: 3,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "+4.919s"
      }
    ],
    recap:
      "Max Verstappen won for Red Bull Racing, finishing the 55 laps in 1:47:14.808. Kimi Antonelli (Mercedes) was second, 2.307 seconds behind, and Lewis Hamilton (Ferrari) took third, 4.919 seconds off the winner. It was Verstappen's first win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1308/bahrain/race-result",
    provisional: false
  },
  {
    slug: "singapore-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "1:42:00.785"
      },
      {
        position: 2,
        name: "Charles Leclerc",
        team: "Ferrari",
        timeOrGap: "+7.335s"
      },
      {
        position: 3,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+24.573s"
      }
    ],
    recap:
      "Max Verstappen won for Red Bull Racing, finishing the 62 laps in 1:42:00.785. Charles Leclerc (Ferrari) was second, 7.335 seconds behind, and Kimi Antonelli (Mercedes) took third, 24.573 seconds off the winner. It was Verstappen's second win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1296/singapore/race-result",
    provisional: false
  },
  {
    slug: "united-states-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:35:16.650"
      },
      {
        position: 2,
        name: "Charles Leclerc",
        team: "Ferrari",
        timeOrGap: "+13.078s"
      },
      {
        position: 3,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+17.485s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 56 laps in 1:35:16.650. Charles Leclerc (Ferrari) was second, 13.078 seconds behind, and Max Verstappen (Red Bull Racing) took third, 17.485 seconds off the winner. It was Antonelli's ninth win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1297/united-states/race-result",
    provisional: false
  },
  {
    slug: "mexico-city-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "2:20:28.772"
      },
      {
        position: 2,
        name: "Lewis Hamilton",
        team: "Ferrari",
        timeOrGap: "+0.799s"
      },
      {
        position: 3,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "+4.006s"
      }
    ],
    recap:
      "Max Verstappen won for Red Bull Racing, finishing the 71 laps in 2:20:28.772. Lewis Hamilton (Ferrari) was second, 0.799 seconds behind, and Kimi Antonelli (Mercedes) took third, 4.006 seconds off the winner. It was Verstappen's third win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1298/mexico/race-result",
    provisional: false
  },
  {
    slug: "brazilian-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "1:35:23.504"
      },
      {
        position: 2,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "+14.602s"
      },
      {
        position: 3,
        name: "Isack Hadjar",
        team: "Red Bull Racing",
        timeOrGap: "+24.485s"
      }
    ],
    recap:
      "Lando Norris won for McLaren, finishing the 71 laps in 1:35:23.504. Max Verstappen (Red Bull Racing) was second, 14.602 seconds behind, and Isack Hadjar (Red Bull Racing) took third, 24.485 seconds off the winner. It was Norris's third win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1299/brazil/race-result",
    provisional: false
  },
  {
    slug: "las-vegas-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Max Verstappen",
        team: "Red Bull Racing",
        timeOrGap: "1:27:39.624"
      },
      {
        position: 2,
        name: "Lando Norris",
        team: "McLaren",
        timeOrGap: "+0.639s"
      },
      {
        position: 3,
        name: "Oscar Piastri",
        team: "McLaren",
        timeOrGap: "+1.529s"
      }
    ],
    recap:
      "Max Verstappen won for Red Bull Racing, finishing the 50 laps in 1:27:39.624. Lando Norris (McLaren) was second, 0.639 seconds behind, and Oscar Piastri (McLaren) took third, 1.529 seconds off the winner. It was Verstappen's fourth win of the 2026 season.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1300/las-vegas/race-result",
    provisional: false
  },
  {
    slug: "qatar-grand-prix-2026-f1-2026",
    podium: [
      {
        position: 1,
        name: "Kimi Antonelli",
        team: "Mercedes",
        timeOrGap: "1:23:58.209"
      },
      {
        position: 2,
        name: "George Russell",
        team: "Mercedes",
        timeOrGap: "+31.476s"
      },
      {
        position: 3,
        name: "Oscar Piastri",
        team: "McLaren",
        timeOrGap: "+33.017s"
      }
    ],
    recap:
      "Kimi Antonelli won for Mercedes, finishing the 57 laps in 1:23:58.209. George Russell (Mercedes) was second, 31.476 seconds behind, and Oscar Piastri (McLaren) took third, 33.017 seconds off the winner. It was Antonelli's tenth win of the 2026 season. Mercedes took first and second.",
    sourceUrl:
      "https://www.formula1.com/en/results/2026/races/1301/qatar/race-result",
    provisional: false
  },
  {
    slug: ABU_DHABI_2026_RACE_SLUG,
    podium: [
      {
        position: 1,
        name: ABU_DHABI_2026.winner.driver,
        team: ABU_DHABI_2026.winner.team,
        timeOrGap: ABU_DHABI_2026.raceTime
      },
      {
        position: 2,
        name: ABU_DHABI_2026.second.driver,
        team: ABU_DHABI_2026.second.team,
        timeOrGap: ABU_DHABI_2026.second.gap
      },
      {
        position: 3,
        name: ABU_DHABI_2026.third.driver,
        team: ABU_DHABI_2026.third.team,
        timeOrGap: ABU_DHABI_2026.third.gap
      }
    ],
    recap: ABU_DHABI_2026_SUMMARY[1],
    sourceUrl: ABU_DHABI_2026_OFFICIAL_RESULT_LINKS[0].href,
    provisional: true
  }
]

const BY_SLUG: ReadonlyMap<string, RaceResultRecord> = new Map(
  RACE_RESULTS.map(result => [result.slug, result])
)

/** The stored result for a race, or null when none is listed yet. */
export function raceResultFor(
  slug: string | null | undefined
): RaceResultRecord | null {
  return slug ? (BY_SLUG.get(slug) ?? null) : null
}
