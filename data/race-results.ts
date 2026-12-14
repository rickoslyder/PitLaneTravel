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
  cancelled?: false
  podium: readonly RacePodiumEntry[]
  /** Two to four sentences. */
  recap: string
  /** The series' official results page. */
  sourceUrl: string
  /** True while the result can still change. */
  provisional: boolean
}

export type CancelledRaceResultRecord = {
  slug: string
  cancelled: true
  /** Plain explanation of why the race did not take place. */
  note: string
  /** The series' official announcement or results page. */
  sourceUrl: string
  /** Optional official Sprint classification link when the Sprint ran. */
  sprintSourceUrl?: string
}

export type RaceResultEntry = RaceResultRecord | CancelledRaceResultRecord

export const PROVISIONAL_RESULT_NOTE = "Provisional result, subject to appeal."

const ABU_DHABI_2026 = ABU_DHABI_2026_RACE_RESULT

export const RACE_RESULTS: readonly RaceResultEntry[] = [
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
  },
  {
    slug: "grand-prix-of-thailand-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "39:36.270"
      },
      {
        position: 2,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+5.543s"
      },
      {
        position: 3,
        name: "Raul Fernandez",
        team: "Trackhouse MotoGP Team",
        timeOrGap: "+9.259s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 26 laps in 39:36.270. Pedro Acosta (Red Bull KTM Factory Racing) finished second, 5.543 seconds behind, and Raul Fernandez (Trackhouse MotoGP Team) took third, 9.259 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/tha/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-brazil-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "30:19.760"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+3.231s"
      },
      {
        position: 3,
        name: "Fabio Di Giannantonio",
        team: "Pertamina Enduro VR46 Racing Team",
        timeOrGap: "+3.780s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 23 laps in 30:19.760. Jorge Martin (Aprilia Racing) finished second, 3.231 seconds behind, and Fabio Di Giannantonio (Pertamina Enduro VR46 Racing Team) took third, 3.780 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/bra/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-the-united-states-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "40:50.653"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+2.036s"
      },
      {
        position: 3,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+4.497s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 20 laps in 40:50.653. Jorge Martin (Aprilia Racing) finished second, 2.036 seconds behind, and Pedro Acosta (Red Bull KTM Factory Racing) took third, 4.497 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/usa/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-spain-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Alex Marquez",
        team: "BK8 Gresini Racing MotoGP",
        timeOrGap: "40:48.861"
      },
      {
        position: 2,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "+1.903s"
      },
      {
        position: 3,
        name: "Fabio Di Giannantonio",
        team: "Pertamina Enduro VR46 Racing Team",
        timeOrGap: "+5.796s"
      }
    ],
    recap:
      "Alex Marquez won for BK8 Gresini Racing MotoGP, completing the 25 laps in 40:48.861. Marco Bezzecchi (Aprilia Racing) finished second, 1.903 seconds behind, and Fabio Di Giannantonio (Pertamina Enduro VR46 Racing Team) took third, 5.796 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/spa/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-france-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "41:18.001"
      },
      {
        position: 2,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "+0.477s"
      },
      {
        position: 3,
        name: "Ai Ogura",
        team: "Trackhouse MotoGP Team",
        timeOrGap: "+0.874s"
      }
    ],
    recap:
      "Jorge Martin won for Aprilia Racing, completing the 27 laps in 41:18.001. Marco Bezzecchi (Aprilia Racing) finished second, 0.477 seconds behind, and Ai Ogura (Trackhouse MotoGP Team) took third, 0.874 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/fra/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-catalunya-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Fabio Di Giannantonio",
        team: "Pertamina Enduro VR46 Racing Team",
        timeOrGap: "20:06.243"
      },
      {
        position: 2,
        name: "Fermin Aldeguer",
        team: "BK8 Gresini Racing MotoGP",
        timeOrGap: "+1.466s"
      },
      {
        position: 3,
        name: "Francesco Bagnaia",
        team: "Ducati Lenovo Team",
        timeOrGap: "+4.320s"
      }
    ],
    recap:
      "Fabio Di Giannantonio won for Pertamina Enduro VR46 Racing Team in the restarted 12-lap Grand Prix, finishing in 20:06.243. Fermin Aldeguer (BK8 Gresini Racing MotoGP) finished second, 1.466 seconds behind, and Francesco Bagnaia (Ducati Lenovo Team) took third, 4.320 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/cat/motogp/rac2/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-italy-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "40:57.347"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+3.559s"
      },
      {
        position: 3,
        name: "Francesco Bagnaia",
        team: "Ducati Lenovo Team",
        timeOrGap: "+5.098s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 23 laps in 40:57.347. Jorge Martin (Aprilia Racing) finished second, 3.559 seconds behind, and Francesco Bagnaia (Ducati Lenovo Team) took third, 5.098 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/ita/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-hungary-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "42:55.325"
      },
      {
        position: 2,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+1.343s"
      },
      {
        position: 3,
        name: "Francesco Bagnaia",
        team: "Ducati Lenovo Team",
        timeOrGap: "+11.632s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 26 laps in 42:55.325. Pedro Acosta (Red Bull KTM Factory Racing) finished second, 1.343 seconds behind, and Francesco Bagnaia (Ducati Lenovo Team) took third, 11.632 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/hun/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-czechia-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "39:51.297"
      },
      {
        position: 2,
        name: "Ai Ogura",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+0.421s"
      },
      {
        position: 3,
        name: "Francesco Bagnaia",
        team: "Ducati Lenovo Team",
        timeOrGap: "+2.255s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 21 laps in 39:51.297. Ai Ogura (SuperFile Trackhouse MotoGP Team) finished second, 0.421 seconds behind, and Francesco Bagnaia (Ducati Lenovo Team) took third, 2.255 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/cze/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-the-netherlands-2026-dutch-tt-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Ai Ogura",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "40:21.905"
      },
      {
        position: 2,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+2.004s"
      },
      {
        position: 3,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+3.512s"
      }
    ],
    recap:
      "Ai Ogura won for SuperFile Trackhouse MotoGP Team, completing the 26 laps in 40:21.905. Raul Fernandez (SuperFile Trackhouse MotoGP Team) finished second, 2.004 seconds behind, and Jorge Martin (Aprilia Racing) took third, 3.512 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/ned/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-germany-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "40:53.148"
      },
      {
        position: 2,
        name: "Ai Ogura",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+1.996s"
      },
      {
        position: 3,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+5.104s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 30 laps in 40:53.148. Ai Ogura (SuperFile Trackhouse MotoGP Team) finished second, 1.996 seconds behind, and Raul Fernandez (SuperFile Trackhouse MotoGP Team) took third, 5.104 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/ger/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-great-britain-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "39:45.930"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+2.538s"
      },
      {
        position: 3,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "+3.393s"
      }
    ],
    recap:
      "Raul Fernandez won for SuperFile Trackhouse MotoGP Team, completing the 20 laps in 39:45.930. Jorge Martin (Aprilia Racing) finished second, 2.538 seconds behind, and Marco Bezzecchi (Aprilia Racing) took third, 3.393 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/gbr/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-aragon-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "41:10.969"
      },
      {
        position: 2,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+1.754s"
      },
      {
        position: 3,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "+3.629s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 23 laps in 41:10.969. Pedro Acosta (Red Bull KTM Factory Racing) finished second, 1.754 seconds behind, and Marco Bezzecchi (Aprilia Racing) took third, 3.629 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/ara/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-san-marino-and-the-rimini-riviera-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "41:13.013"
      },
      {
        position: 2,
        name: "Alex Marquez",
        team: "BK8 Gresini Racing MotoGP",
        timeOrGap: "+0.657s"
      },
      {
        position: 3,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+2.326s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 27 laps in 41:13.013. Alex Marquez (BK8 Gresini Racing MotoGP) finished second, 0.657 seconds behind, and Pedro Acosta (Red Bull KTM Factory Racing) took third, 2.326 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/rsm/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-austria-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "42:16.996"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+1.017s"
      },
      {
        position: 3,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "+1.209s"
      }
    ],
    recap:
      "Pedro Acosta won for Red Bull KTM Factory Racing, completing the 28 laps in 42:16.996. Jorge Martin (Aprilia Racing) finished second, 1.017 seconds behind, and Marco Bezzecchi (Aprilia Racing) took third, 1.209 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/aut/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-japan-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "41:31.467"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+1.363s"
      },
      {
        position: 3,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "+2.252s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 24 laps in 41:31.467. Jorge Martin (Aprilia Racing) finished second, 1.363 seconds behind, and Marco Bezzecchi (Aprilia Racing) took third, 2.252 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/jpn/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-indonesia-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "40:46.582"
      },
      {
        position: 2,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+4.260s"
      },
      {
        position: 3,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+6.890s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 27 laps in 40:46.582. Raul Fernandez (SuperFile Trackhouse MotoGP Team) finished second, 4.260 seconds behind, and Jorge Martin (Aprilia Racing) took third, 6.890 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/ina/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-malaysia-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "40:14.236"
      },
      {
        position: 2,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+4.172s"
      },
      {
        position: 3,
        name: "Alex Marquez",
        team: "BK8 Gresini Racing MotoGP",
        timeOrGap: "+5.955s"
      }
    ],
    recap:
      "Marc Marquez won for Ducati Lenovo Team, completing the 20 laps in 40:14.236. Pedro Acosta (Red Bull KTM Factory Racing) finished second, 4.172 seconds behind, and Alex Marquez (BK8 Gresini Racing MotoGP) took third, 5.955 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/mal/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-qatar-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "41:29.173"
      },
      {
        position: 2,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "+3.083s"
      },
      {
        position: 3,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+3.614s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 22 laps in 41:29.173. Marc Marquez (Ducati Lenovo Team) finished second, 3.083 seconds behind, and Raul Fernandez (SuperFile Trackhouse MotoGP Team) took third, 3.614 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/qat/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-portugal-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Marco Bezzecchi",
        team: "Aprilia Racing",
        timeOrGap: "41:30.802"
      },
      {
        position: 2,
        name: "Jorge Martin",
        team: "Aprilia Racing",
        timeOrGap: "+3.845s"
      },
      {
        position: 3,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "+5.711s"
      }
    ],
    recap:
      "Marco Bezzecchi won for Aprilia Racing, completing the 25 laps in 41:30.802. Jorge Martin (Aprilia Racing) finished second, 3.845 seconds behind, and Raul Fernandez (SuperFile Trackhouse MotoGP Team) took third, 5.711 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/por/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "grand-prix-of-valencia-2026-motogp-2026",
    podium: [
      {
        position: 1,
        name: "Raul Fernandez",
        team: "SuperFile Trackhouse MotoGP Team",
        timeOrGap: "40:46.900"
      },
      {
        position: 2,
        name: "Marc Marquez",
        team: "Ducati Lenovo Team",
        timeOrGap: "+2.200s"
      },
      {
        position: 3,
        name: "Pedro Acosta",
        team: "Red Bull KTM Factory Racing",
        timeOrGap: "+2.418s"
      }
    ],
    recap:
      "Raul Fernandez won for SuperFile Trackhouse MotoGP Team, completing the 27 laps in 40:46.900. Marc Marquez (Ducati Lenovo Team) finished second, 2.200 seconds behind, and Pedro Acosta (Red Bull KTM Factory Racing) took third, 2.418 seconds off the winner.",
    sourceUrl:
      "https://www.motogp.com/en/gp-results/2026/val/motogp/rac/classification",
    provisional: false
  },
  {
    slug: "sao-paulo-e-prix-2025-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Jake Dennis",
        team: "Andretti Formula E",
        timeOrGap: "59:23.013"
      },
      {
        position: 2,
        name: "Oliver Rowland",
        team: "Nissan Formula E Team",
        timeOrGap: "+1.349s"
      },
      {
        position: 3,
        name: "Nick Cassidy",
        team: "Citroën Racing",
        timeOrGap: "+1.876s"
      }
    ],
    recap:
      "Jake Dennis won for Andretti Formula E in 59:23.013. Oliver Rowland (Nissan Formula E Team) finished second, 1.349 seconds behind, and Nick Cassidy (Citroën Racing) took third, 1.876 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=1-sao-paulo&session=race",
    provisional: false
  },
  {
    slug: "mexico-city-e-prix-2026-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Nick Cassidy",
        team: "Citroën Racing",
        timeOrGap: "49:25.393"
      },
      {
        position: 2,
        name: "Edoardo Mortara",
        team: "Mahindra Racing",
        timeOrGap: "+0.651s"
      },
      {
        position: 3,
        name: "Oliver Rowland",
        team: "Nissan Formula E Team",
        timeOrGap: "+0.945s"
      }
    ],
    recap:
      "Nick Cassidy won for Citroën Racing in 49:25.393. Edoardo Mortara (Mahindra Racing) finished second, 0.651 seconds behind, and Oliver Rowland (Nissan Formula E Team) took third, 0.945 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=2-ciudad-de-mexico&session=race",
    provisional: false
  },
  {
    slug: "miami-e-prix-2026-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Mitch Evans",
        team: "Jaguar TCS Racing",
        timeOrGap: "48:43.266"
      },
      {
        position: 2,
        name: "Nico Müller",
        team: "Porsche Formula E Team",
        timeOrGap: "+3.151s"
      },
      {
        position: 3,
        name: "Pascal Wehrlein",
        team: "Porsche Formula E Team",
        timeOrGap: "+8.827s"
      }
    ],
    recap:
      "Mitch Evans won for Jaguar TCS Racing in 48:43.266. Nico Müller (Porsche Formula E Team) finished second, 3.151 seconds behind, and Pascal Wehrlein (Porsche Formula E Team) took third, 8.827 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=3-miami&session=race",
    provisional: false
  },
  {
    slug: "jeddah-e-prix-2026-race-1-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Pascal Wehrlein",
        team: "Porsche Formula E Team",
        timeOrGap: "47:18.506"
      },
      {
        position: 2,
        name: "Edoardo Mortara",
        team: "Mahindra Racing",
        timeOrGap: "+2.677s"
      },
      {
        position: 3,
        name: "Mitch Evans",
        team: "Jaguar TCS Racing",
        timeOrGap: "+7.097s"
      }
    ],
    recap:
      "Pascal Wehrlein won for Porsche Formula E Team in 47:18.506. Edoardo Mortara (Mahindra Racing) finished second, 2.677 seconds behind, and Mitch Evans (Jaguar TCS Racing) took third, 7.097 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=4-jeddah&session=race",
    provisional: false
  },
  {
    slug: "jeddah-e-prix-2026-race-2-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "António Félix Da Costa",
        team: "Jaguar TCS Racing",
        timeOrGap: "41:21.590"
      },
      {
        position: 2,
        name: "Sébastien Buemi",
        team: "Envision Racing",
        timeOrGap: "+2.574s"
      },
      {
        position: 3,
        name: "Oliver Rowland",
        team: "Nissan Formula E Team",
        timeOrGap: "+3.508s"
      }
    ],
    recap:
      "António Félix Da Costa won for Jaguar TCS Racing in 41:21.590. Sébastien Buemi (Envision Racing) finished second, 2.574 seconds behind, and Oliver Rowland (Nissan Formula E Team) took third, 3.508 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=5-jeddah&session=race",
    provisional: false
  },
  {
    slug: "madrid-e-prix-2026-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "António Félix Da Costa",
        team: "Jaguar TCS Racing",
        timeOrGap: "38:26.706"
      },
      {
        position: 2,
        name: "Mitch Evans",
        team: "Jaguar TCS Racing",
        timeOrGap: "+0.386s"
      },
      {
        position: 3,
        name: "Pascal Wehrlein",
        team: "Porsche Formula E Team",
        timeOrGap: "+0.799s"
      }
    ],
    recap:
      "António Félix Da Costa won for Jaguar TCS Racing in 38:26.706. Mitch Evans (Jaguar TCS Racing) finished second, 0.386 seconds behind, and Pascal Wehrlein (Porsche Formula E Team) took third, 0.799 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=6-madrid&session=race",
    provisional: false
  },
  {
    slug: "berlin-e-prix-2026-race-1-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Nico Müller",
        team: "Porsche Formula E Team",
        timeOrGap: "41:37.851"
      },
      {
        position: 2,
        name: "Nick Cassidy",
        team: "Citroën Racing",
        timeOrGap: "+4.798s"
      },
      {
        position: 3,
        name: "Oliver Rowland",
        team: "Nissan Formula E Team",
        timeOrGap: "+5.252s"
      }
    ],
    recap:
      "Nico Müller won for Porsche Formula E Team in 41:37.851. Nick Cassidy (Citroën Racing) finished second, 4.798 seconds behind, and Oliver Rowland (Nissan Formula E Team) took third, 5.252 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=7-berlin&session=race",
    provisional: false
  },
  {
    slug: "berlin-e-prix-2026-race-2-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Mitch Evans",
        team: "Jaguar TCS Racing",
        timeOrGap: "39:50.663"
      },
      {
        position: 2,
        name: "Oliver Rowland",
        team: "Nissan Formula E Team",
        timeOrGap: "+0.822s"
      },
      {
        position: 3,
        name: "Pascal Wehrlein",
        team: "Porsche Formula E Team",
        timeOrGap: "+1.111s"
      }
    ],
    recap:
      "Mitch Evans won for Jaguar TCS Racing in 39:50.663. Oliver Rowland (Nissan Formula E Team) finished second, 0.822 seconds behind, and Pascal Wehrlein (Porsche Formula E Team) took third, 1.111 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=8-berlin&session=race",
    provisional: false
  },
  {
    slug: "monaco-e-prix-2026-race-1-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Nyck De Vries",
        team: "Mahindra Racing",
        timeOrGap: "51:26.313"
      },
      {
        position: 2,
        name: "Mitch Evans",
        team: "Jaguar TCS Racing",
        timeOrGap: "+2.677s"
      },
      {
        position: 3,
        name: "Josep Maria Martí",
        team: "Cupra Kiro",
        timeOrGap: "+21.115s"
      }
    ],
    recap:
      "Nyck De Vries won for Mahindra Racing in 51:26.313. Mitch Evans (Jaguar TCS Racing) finished second, 2.677 seconds behind, and Josep Maria Martí (Cupra Kiro) took third, 21.115 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=9-monaco&session=race",
    provisional: false
  },
  {
    slug: "monaco-e-prix-2026-race-2-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Oliver Rowland",
        team: "Nissan Formula E Team",
        timeOrGap: "45:43.102"
      },
      {
        position: 2,
        name: "Felipe Drugovich",
        team: "Andretti Formula E",
        timeOrGap: "+1.165s"
      },
      {
        position: 3,
        name: "António Félix Da Costa",
        team: "Jaguar TCS Racing",
        timeOrGap: "+3.448s"
      }
    ],
    recap:
      "Oliver Rowland won for Nissan Formula E Team in 45:43.102. Felipe Drugovich (Andretti Formula E) finished second, 1.165 seconds behind, and António Félix Da Costa (Jaguar TCS Racing) took third, 3.448 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=10-monaco&session=race",
    provisional: false
  },
  {
    slug: "sanya-e-prix-2026-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Jake Dennis",
        team: "Andretti Formula E",
        timeOrGap: "1:09:08.646"
      },
      {
        position: 2,
        name: "Josep Maria Martí",
        team: "Cupra Kiro",
        timeOrGap: "+2.104s"
      },
      {
        position: 3,
        name: "Nyck De Vries",
        team: "Mahindra Racing",
        timeOrGap: "+2.855s"
      }
    ],
    recap:
      "Jake Dennis won for Andretti Formula E in 1:09:08.646. Josep Maria Martí (Cupra Kiro) finished second, 2.104 seconds behind, and Nyck De Vries (Mahindra Racing) took third, 2.855 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=11-sanya-fenghuang-international-apt&session=race",
    provisional: false
  },
  {
    slug: "shanghai-e-prix-2026-race-1-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Pascal Wehrlein",
        team: "Porsche Formula E Team",
        timeOrGap: "40:30.411"
      },
      {
        position: 2,
        name: "António Félix Da Costa",
        team: "Jaguar TCS Racing",
        timeOrGap: "+1.633s"
      },
      {
        position: 3,
        name: "Jake Dennis",
        team: "Andretti Formula E",
        timeOrGap: "+4.709s"
      }
    ],
    recap:
      "Pascal Wehrlein won for Porsche Formula E Team in 40:30.411. António Félix Da Costa (Jaguar TCS Racing) finished second, 1.633 seconds behind, and Jake Dennis (Andretti Formula E) took third, 4.709 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=12-shanghai&session=race",
    provisional: false
  },
  {
    slug: "shanghai-e-prix-2026-race-2-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Lucas Di Grassi",
        team: "Lola Yamaha ABT Formula E Team",
        timeOrGap: "40:43.390"
      },
      {
        position: 2,
        name: "Jean-Éric Vergne",
        team: "Citroën Racing",
        timeOrGap: "+0.565s"
      },
      {
        position: 3,
        name: "Joel Eriksson",
        team: "Envision Racing",
        timeOrGap: "+2.903s"
      }
    ],
    recap:
      "Lucas Di Grassi won for Lola Yamaha ABT Formula E Team in 40:43.390. Jean-Éric Vergne (Citroën Racing) finished second, 0.565 seconds behind, and Joel Eriksson (Envision Racing) took third, 2.903 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=13-shanghai&session=race",
    provisional: false
  },
  {
    slug: "tokyo-e-prix-2026-race-1-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Dan Ticktum",
        team: "Cupra Kiro",
        timeOrGap: "47:41.746"
      },
      {
        position: 2,
        name: "Jake Dennis",
        team: "Andretti Formula E",
        timeOrGap: "+0.380s"
      },
      {
        position: 3,
        name: "Nick Cassidy",
        team: "Citroën Racing",
        timeOrGap: "+0.617s"
      }
    ],
    recap:
      "Dan Ticktum won for Cupra Kiro in 47:41.746. Jake Dennis (Andretti Formula E) finished second, 0.380 seconds behind, and Nick Cassidy (Citroën Racing) took third, 0.617 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=14-tokyo&session=race",
    provisional: false
  },
  {
    slug: "tokyo-e-prix-2026-race-2-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Nyck De Vries",
        team: "Mahindra Racing",
        timeOrGap: "1:01:13.217"
      },
      {
        position: 2,
        name: "Nick Cassidy",
        team: "Citroën Racing",
        timeOrGap: "+0.683s"
      },
      {
        position: 3,
        name: "Jake Dennis",
        team: "Andretti Formula E",
        timeOrGap: "+0.958s"
      }
    ],
    recap:
      "Nyck De Vries won for Mahindra Racing in 1:01:13.217. Nick Cassidy (Citroën Racing) finished second, 0.683 seconds behind, and Jake Dennis (Andretti Formula E) took third, 0.958 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=15-tokyo&session=race",
    provisional: false
  },
  {
    slug: "london-e-prix-2026-race-1-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Pascal Wehrlein",
        team: "Porsche Formula E Team",
        timeOrGap: "49:48.354"
      },
      {
        position: 2,
        name: "Jake Dennis",
        team: "Andretti Formula E",
        timeOrGap: "+5.777s"
      },
      {
        position: 3,
        name: "António Félix Da Costa",
        team: "Jaguar TCS Racing",
        timeOrGap: "+22.308s"
      }
    ],
    recap:
      "Pascal Wehrlein won for Porsche Formula E Team in 49:48.354. Jake Dennis (Andretti Formula E) finished second, 5.777 seconds behind, and António Félix Da Costa (Jaguar TCS Racing) took third, 22.308 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=16-london&session=race",
    provisional: false
  },
  {
    slug: "london-e-prix-2026-race-2-formula-e-2026",
    podium: [
      {
        position: 1,
        name: "Taylor Barnard",
        team: "DS Penske",
        timeOrGap: "42:19.363"
      },
      {
        position: 2,
        name: "Nyck De Vries",
        team: "Mahindra Racing",
        timeOrGap: "+0.614s"
      },
      {
        position: 3,
        name: "Edoardo Mortara",
        team: "Mahindra Racing",
        timeOrGap: "+6.087s"
      }
    ],
    recap:
      "Taylor Barnard won for DS Penske in 42:19.363. Nyck De Vries (Mahindra Racing) finished second, 0.614 seconds behind, and Edoardo Mortara (Mahindra Racing) took third, 6.087 seconds off the winner.",
    sourceUrl:
      "https://www.fiaformulae.com/en/results-and-standings?season=12&round=17-london&session=race",
    provisional: false
  },
  {
    slug: "6-hours-of-imola-2026-wec-2026",
    podium: [
      {
        position: 1,
        name: "Brendon Hartley, Ryō Hirakawa, Sébastien Buemi",
        team: "#8 Toyota Racing",
        timeOrGap: "6:00:10.939"
      },
      {
        position: 2,
        name: "Alessandro Pier Guidi, James Calado, Antonio Giovinazzi",
        team: "#51 Ferrari AF Corse",
        timeOrGap: "+13.352s"
      },
      {
        position: 3,
        name: "Mike Conway, Kamui Kobayashi, Nyck de Vries",
        team: "#7 Toyota Racing",
        timeOrGap: "+41.187s"
      }
    ],
    recap:
      "Brendon Hartley, Ryō Hirakawa, Sébastien Buemi won for #8 Toyota Racing, completing 213 laps in 6:00:10.939. Alessandro Pier Guidi, James Calado, Antonio Giovinazzi (#51 Ferrari AF Corse) finished second, 13.352 seconds behind, and Mike Conway, Kamui Kobayashi, Nyck de Vries (#7 Toyota Racing) took third, 41.187 seconds off the winner.",
    sourceUrl:
      "https://www.fiawec.com/en/page/resultats-1?raceId=4948&sessionId=7804",
    provisional: false
  },
  {
    slug: "totalenergies-6-hours-of-spa-francorchamps-2026-wec-2026",
    podium: [
      {
        position: 1,
        name: "Robin Frijns, René Rast, Sheldon van der Linde",
        team: "#20 BMW M Team WRT",
        timeOrGap: "6:01:17.036"
      },
      {
        position: 2,
        name: "Kevin Magnussen, Raffaele Marciello, Dries Vanthoor",
        team: "#15 BMW M Team WRT",
        timeOrGap: "+1.969s"
      },
      {
        position: 3,
        name: "Antonio Fuoco, Miguel Molina, Nicklas Nielsen",
        team: "#50 Ferrari AF Corse",
        timeOrGap: "+2.622s"
      }
    ],
    recap:
      "Robin Frijns, René Rast, Sheldon van der Linde won for #20 BMW M Team WRT, completing 151 laps in 6:01:17.036. Kevin Magnussen, Raffaele Marciello, Dries Vanthoor (#15 BMW M Team WRT) finished second, 1.969 seconds behind, and Antonio Fuoco, Miguel Molina, Nicklas Nielsen (#50 Ferrari AF Corse) took third, 2.622 seconds off the winner.",
    sourceUrl:
      "https://www.fiawec.com/en/page/resultats-1?raceId=4949&sessionId=7812",
    provisional: false
  },
  {
    slug: "24-hours-of-le-mans-2026-wec-2026",
    podium: [
      {
        position: 1,
        name: "Mike Conway, Kamui Kobayashi, Nyck de Vries",
        team: "#7 Toyota Racing",
        timeOrGap: "24:03:01.030",
        classLabel: "Hypercar"
      },
      {
        position: 2,
        name: "Robin Frijns, René Rast, Sheldon van der Linde",
        team: "#20 BMW M Team WRT",
        timeOrGap: "+10.913s",
        classLabel: "Hypercar"
      },
      {
        position: 3,
        name: "Brendon Hartley, Ryō Hirakawa, Sébastien Buemi",
        team: "#8 Toyota Racing",
        timeOrGap: "+20.417s",
        classLabel: "Hypercar"
      },
      {
        position: 1,
        name: "Ben Keating, Jonny Edgar, Nicky Catsburg",
        team: "#33 TF Sport",
        classLabel: "LMGT3"
      }
    ],
    recap:
      "Mike Conway, Kamui Kobayashi, Nyck de Vries won for #7 Toyota Racing, completing 381 laps in 24:03:01.030. Robin Frijns, René Rast, Sheldon van der Linde (#20 BMW M Team WRT) finished second, 10.913 seconds behind, and Brendon Hartley, Ryō Hirakawa, Sébastien Buemi (#8 Toyota Racing) took third, 20.417 seconds off the winner. In LMGT3, Ben Keating, Jonny Edgar, and Nicky Catsburg won for #33 TF Sport.",
    sourceUrl:
      "https://www.fiawec.com/en/page/resultats-1?raceId=4951&sessionId=7709",
    provisional: false
  },
  {
    slug: "rolex-6-hours-of-sao-paulo-2026-wec-2026",
    podium: [
      {
        position: 1,
        name: "Kevin Magnussen, Raffaele Marciello, Dries Vanthoor",
        team: "#15 BMW M Team WRT",
        timeOrGap: "6:00:26.462"
      },
      {
        position: 2,
        name: "Alessandro Pier Guidi, James Calado, Antonio Giovinazzi",
        team: "#51 Ferrari AF Corse",
        timeOrGap: "+2.254s"
      },
      {
        position: 3,
        name: "Will Stevens, Norman Nato",
        team: "#12 Cadillac Hertz Team Jota",
        timeOrGap: "+6.687s"
      }
    ],
    recap:
      "Kevin Magnussen, Raffaele Marciello, Dries Vanthoor won for #15 BMW M Team WRT, completing 242 laps in 6:00:26.462. Alessandro Pier Guidi, James Calado, Antonio Giovinazzi (#51 Ferrari AF Corse) finished second, 2.254 seconds behind, and Will Stevens, Norman Nato (#12 Cadillac Hertz Team Jota) took third, 6.687 seconds off the winner.",
    sourceUrl:
      "https://www.fiawec.com/en/page/resultats-1?raceId=4952&sessionId=7851",
    provisional: false
  },
  {
    slug: "lone-star-le-mans-2026-wec-2026",
    podium: [
      {
        position: 1,
        name: "Antonio Fuoco, Miguel Molina, Nicklas Nielsen",
        team: "#50 Ferrari AF Corse",
        timeOrGap: "6:00:07.219"
      },
      {
        position: 2,
        name: "Earl Bamber, Sébastien Bourdais, Jack Aitken",
        team: "#38 Cadillac Hertz Team Jota",
        timeOrGap: "+4.471s"
      },
      {
        position: 3,
        name: "António Félix da Costa, Charles Milesi, Ferdinand Habsburg",
        team: "#35 Alpine Endurance Team",
        timeOrGap: "+6.116s"
      }
    ],
    recap:
      "Antonio Fuoco, Miguel Molina, Nicklas Nielsen won for #50 Ferrari AF Corse, completing 167 laps in 6:00:07.219. Earl Bamber, Sébastien Bourdais, Jack Aitken (#38 Cadillac Hertz Team Jota) finished second, 4.471 seconds behind, and António Félix da Costa, Charles Milesi, Ferdinand Habsburg (#35 Alpine Endurance Team) took third, 6.116 seconds off the winner.",
    sourceUrl:
      "https://www.fiawec.com/en/page/resultats-1?raceId=4953&sessionId=7822",
    provisional: false
  },
  {
    slug: "6-hours-of-fuji-2026-wec-2026",
    podium: [
      {
        position: 1,
        name: "Brendon Hartley, Ryō Hirakawa, Sébastien Buemi",
        team: "#8 Toyota Racing",
        timeOrGap: "6:01:01.299"
      },
      {
        position: 2,
        name: "Jules Gounon, Victor Martins",
        team: "#36 Alpine Endurance Team",
        timeOrGap: "+0.591s"
      },
      {
        position: 3,
        name: "Kevin Magnussen, Raffaele Marciello, Dries Vanthoor",
        team: "#15 BMW M Team WRT",
        timeOrGap: "+6.415s"
      }
    ],
    recap:
      "Brendon Hartley, Ryō Hirakawa, Sébastien Buemi won for #8 Toyota Racing, completing 203 laps in 6:01:01.299. Jules Gounon, Victor Martins (#36 Alpine Endurance Team) finished second, 0.591 seconds behind, and Kevin Magnussen, Raffaele Marciello, Dries Vanthoor (#15 BMW M Team WRT) took third, 6.415 seconds off the winner.",
    sourceUrl:
      "https://www.fiawec.com/en/page/resultats-1?raceId=4954&sessionId=7830",
    provisional: false
  },
  {
    slug: "firestone-grand-prix-of-st-petersburg-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "01:52:21.6997"
      },
      {
        position: 2,
        name: "Scott McLaughlin",
        team: "Team Penske",
        timeOrGap: "+12.4948s"
      },
      {
        position: 3,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "+12.9154s"
      }
    ],
    recap:
      "Alex Palou won for Chip Ganassi Racing, completing the 100 laps in 01:52:21.6997. Scott McLaughlin (Team Penske) finished second, 12.4948 seconds behind, and Christian Lundgaard (Arrow McLaren) took third, 12.9154 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/firestone-grand-prix-of-st-petersburg/race",
    provisional: false
  },
  {
    slug: "good-ranchers-250-2026-indycar-at-phoenix-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Josef Newgarden",
        team: "Team Penske",
        timeOrGap: "01:51:14.4657"
      },
      {
        position: 2,
        name: "Kyle Kirkwood",
        team: "Andretti Global w/ Curb-Agajanian",
        timeOrGap: "+1.7937s"
      },
      {
        position: 3,
        name: "David Malukas",
        team: "Team Penske",
        timeOrGap: "+2.8412s"
      }
    ],
    recap:
      "Josef Newgarden won for Team Penske, completing the 250 laps in 01:51:14.4657. Kyle Kirkwood (Andretti Global w/ Curb-Agajanian) finished second, 1.7937 seconds behind, and David Malukas (Team Penske) took third, 2.8412 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/good-ranchers-250/race",
    provisional: false
  },
  {
    slug: "java-house-grand-prix-of-arlington-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Kyle Kirkwood",
        team: "Andretti Global w/ Curb-Agajanian",
        timeOrGap: "01:55:43.0642"
      },
      {
        position: 2,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "+0.3140s"
      },
      {
        position: 3,
        name: "Will Power",
        team: "Andretti Global",
        timeOrGap: "+3.5855s"
      }
    ],
    recap:
      "Kyle Kirkwood won for Andretti Global w/ Curb-Agajanian, completing the 70 laps in 01:55:43.0642. Alex Palou (Chip Ganassi Racing) finished second, 0.3140 seconds behind, and Will Power (Andretti Global) took third, 3.5855 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/java-house-grand-prix-of-arlington/race",
    provisional: false
  },
  {
    slug: "children-s-of-alabama-indy-grand-prix-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "01:45:57.8223"
      },
      {
        position: 2,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "+13.2775s"
      },
      {
        position: 3,
        name: "Graham Rahal",
        team: "Rahal Letterman Lanigan Racing",
        timeOrGap: "+14.2877s"
      }
    ],
    recap:
      "Alex Palou won for Chip Ganassi Racing, completing the 90 laps in 01:45:57.8223. Christian Lundgaard (Arrow McLaren) finished second, 13.2775 seconds behind, and Graham Rahal (Rahal Letterman Lanigan Racing) took third, 14.2877 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/children-s-of-alabama-indy-grand-prix/race",
    provisional: false
  },
  {
    slug: "acura-grand-prix-of-long-beach-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "01:49:09.5058"
      },
      {
        position: 2,
        name: "Felix Rosenqvist",
        team: "Meyer Shank w/ Curb-Agajanian",
        timeOrGap: "+3.9663s"
      },
      {
        position: 3,
        name: "Scott Dixon",
        team: "Chip Ganassi Racing",
        timeOrGap: "+5.4463s"
      }
    ],
    recap:
      "Alex Palou won for Chip Ganassi Racing, completing the 90 laps in 01:49:09.5058. Felix Rosenqvist (Meyer Shank w/ Curb-Agajanian) finished second, 3.9663 seconds behind, and Scott Dixon (Chip Ganassi Racing) took third, 5.4463 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/acura-grand-prix-of-long-beach/race",
    provisional: false
  },
  {
    slug: "sonsio-grand-prix-2026-grand-prix-of-indianapolis-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "01:55:40.2894"
      },
      {
        position: 2,
        name: "David Malukas",
        team: "Team Penske",
        timeOrGap: "+4.6713s"
      },
      {
        position: 3,
        name: "Graham Rahal",
        team: "Rahal Letterman Lanigan Racing",
        timeOrGap: "+7.9142s"
      }
    ],
    recap:
      "Christian Lundgaard won for Arrow McLaren, completing the 85 laps in 01:55:40.2894. David Malukas (Team Penske) finished second, 4.6713 seconds behind, and Graham Rahal (Rahal Letterman Lanigan Racing) took third, 7.9142 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/sonsio-grand-prix/race",
    provisional: false
  },
  {
    slug: "110th-running-of-the-indianapolis-500-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Felix Rosenqvist",
        team: "Meyer Shank w/ Curb-Agajanian",
        timeOrGap: "03:05:09.6471"
      },
      {
        position: 2,
        name: "David Malukas",
        team: "Team Penske",
        timeOrGap: "+0.0233s"
      },
      {
        position: 3,
        name: "Scott McLaughlin",
        team: "Team Penske",
        timeOrGap: "+0.4205s"
      }
    ],
    recap:
      "Felix Rosenqvist won for Meyer Shank w/ Curb-Agajanian, completing the 200 laps in 03:05:09.6471. David Malukas (Team Penske) finished second, 0.0233 seconds behind, and Scott McLaughlin (Team Penske) took third, 0.4205 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/110th-running-of-the-indianapolis-500/race",
    provisional: false
  },
  {
    slug: "chevrolet-detroit-grand-prix-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "01:59:08.5542"
      },
      {
        position: 2,
        name: "Kyle Kirkwood",
        team: "Andretti Global w/ Curb-Agajanian",
        timeOrGap: "+3.0584s"
      },
      {
        position: 3,
        name: "Graham Rahal",
        team: "Rahal Letterman Lanigan Racing",
        timeOrGap: "+5.1803s"
      }
    ],
    recap:
      "Alex Palou won for Chip Ganassi Racing, completing the 100 laps in 01:59:08.5542. Kyle Kirkwood (Andretti Global w/ Curb-Agajanian) finished second, 3.0584 seconds behind, and Graham Rahal (Rahal Letterman Lanigan Racing) took third, 5.1803 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/chevrolet-detroit-grand-prix/race",
    provisional: false
  },
  {
    slug: "bommarito-automotive-group-500-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Josef Newgarden",
        team: "Team Penske",
        timeOrGap: "02:25:26.7673"
      },
      {
        position: 2,
        name: "Marcus Ericsson",
        team: "Andretti Global",
        timeOrGap: "+0.6613s"
      },
      {
        position: 3,
        name: "Christian Rasmussen",
        team: "ECR",
        timeOrGap: "+1.8523s"
      }
    ],
    recap:
      "Josef Newgarden won for Team Penske, completing the 260 laps in 02:25:26.7673. Marcus Ericsson (Andretti Global) finished second, 0.6613 seconds behind, and Christian Rasmussen (ECR) took third, 1.8523 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/bommarito-automotive-group-500/race",
    provisional: false
  },
  {
    slug: "xpel-grand-prix-at-road-america-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "01:51:06.4432"
      },
      {
        position: 2,
        name: "David Malukas",
        team: "Team Penske",
        timeOrGap: "+0.6241s"
      },
      {
        position: 3,
        name: "Will Power",
        team: "Andretti Global",
        timeOrGap: "+1.5568s"
      }
    ],
    recap:
      "Christian Lundgaard won for Arrow McLaren, completing the 55 laps in 01:51:06.4432. David Malukas (Team Penske) finished second, 0.6241 seconds behind, and Will Power (Andretti Global) took third, 1.5568 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/xpel-grand-prix-at-road-america/race",
    provisional: false
  },
  {
    slug: "honda-indy-200-at-mid-ohio-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Pato O'Ward",
        team: "Arrow McLaren",
        timeOrGap: "01:43:23.5043"
      },
      {
        position: 2,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "+0.9877s"
      },
      {
        position: 3,
        name: "Kyle Kirkwood",
        team: "Andretti Global w/ Curb-Agajanian",
        timeOrGap: "+2.2463s"
      }
    ],
    recap:
      "Pato O'Ward won for Arrow McLaren, completing the 90 laps in 01:43:23.5043. Christian Lundgaard (Arrow McLaren) finished second, 0.9877 seconds behind, and Kyle Kirkwood (Andretti Global w/ Curb-Agajanian) took third, 2.2463 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/honda-indy-200-at-mid-ohio/race",
    provisional: false
  },
  {
    slug: "borchetta-bourbon-music-city-grand-prix-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "01:51:38.7603"
      },
      {
        position: 2,
        name: "Josef Newgarden",
        team: "Team Penske",
        timeOrGap: "+0.8731s"
      },
      {
        position: 3,
        name: "David Malukas",
        team: "Team Penske",
        timeOrGap: "+1.2198s"
      }
    ],
    recap:
      "Alex Palou won for Chip Ganassi Racing, completing the 225 laps in 01:51:38.7603. Josef Newgarden (Team Penske) finished second, 0.8731 seconds behind, and David Malukas (Team Penske) took third, 1.2198 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/borchetta-bourbon-music-city-grand-prix/race",
    provisional: false
  },
  {
    slug: "onlybulls-grand-prix-of-portland-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Alex Palou",
        team: "Chip Ganassi Racing",
        timeOrGap: "01:55:03.4235"
      },
      {
        position: 2,
        name: "Felix Rosenqvist",
        team: "Meyer Shank w/ Curb-Agajanian",
        timeOrGap: "+4.1167s"
      },
      {
        position: 3,
        name: "Will Power",
        team: "Andretti Global",
        timeOrGap: "+8.0625s"
      }
    ],
    recap:
      "Alex Palou won for Chip Ganassi Racing, completing the 110 laps in 01:55:03.4235. Felix Rosenqvist (Meyer Shank w/ Curb-Agajanian) finished second, 4.1167 seconds behind, and Will Power (Andretti Global) took third, 8.0625 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/onlybulls-grand-prix-of-portland/race",
    provisional: false
  },
  {
    slug: "ontario-honda-dealers-indy-at-markham-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Marcus Ericsson",
        team: "Andretti Global",
        timeOrGap: "02:16:22.2341"
      },
      {
        position: 2,
        name: "Romain Grosjean",
        team: "Dale Coyne Racing",
        timeOrGap: "+7.5305s"
      },
      {
        position: 3,
        name: "Will Power",
        team: "Andretti Global",
        timeOrGap: "+10.5582s"
      }
    ],
    recap:
      "Marcus Ericsson won for Andretti Global, completing the 90 laps in 02:16:22.2341. Romain Grosjean (Dale Coyne Racing) finished second, 7.5305 seconds behind, and Will Power (Andretti Global) took third, 10.5582 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/ontario-honda-dealers-indy-at-markham/race",
    provisional: false
  },
  {
    slug: "freedom-250-grand-prix-of-washington-d-c-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Kyle Kirkwood",
        team: "Andretti Global w/ Curb-Agajanian",
        timeOrGap: "02:40:42.9548"
      },
      {
        position: 2,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "+3.0906s"
      },
      {
        position: 3,
        name: "Will Power",
        team: "Andretti Global",
        timeOrGap: "+4.1842s"
      }
    ],
    recap:
      "Kyle Kirkwood won for Andretti Global w/ Curb-Agajanian, completing the 147 laps in 02:40:42.9548. Christian Lundgaard (Arrow McLaren) finished second, 3.0906 seconds behind, and Will Power (Andretti Global) took third, 4.1842 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/freedom-250-grand-prix-of-washington-dc/race",
    provisional: false
  },
  {
    slug: "snap-on-milwaukee-mile-250-2026-milwaukee-race-2-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Pato O'Ward",
        team: "Arrow McLaren",
        timeOrGap: "01:57:50.2411"
      },
      {
        position: 2,
        name: "Scott McLaughlin",
        team: "Team Penske",
        timeOrGap: "+0.7916s"
      },
      {
        position: 3,
        name: "Christian Lundgaard",
        team: "Arrow McLaren",
        timeOrGap: "+2.7457s"
      }
    ],
    recap:
      "Pato O'Ward won for Arrow McLaren, completing the 250 laps in 01:57:50.2411. Scott McLaughlin (Team Penske) finished second, 0.7916 seconds behind, and Christian Lundgaard (Arrow McLaren) took third, 2.7457 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/snap-on-milwaukee-mile-250/race",
    provisional: false
  },
  {
    slug: "snap-on-makers-and-fixers-250-2026-milwaukee-race-1-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Pato O'Ward",
        team: "Arrow McLaren",
        timeOrGap: "02:11:42.1669"
      },
      {
        position: 2,
        name: "David Malukas",
        team: "Team Penske",
        timeOrGap: "+1.7535s"
      },
      {
        position: 3,
        name: "Rinus VeeKay",
        team: "Juncos Hollinger Racing",
        timeOrGap: "+2.8641s"
      }
    ],
    recap:
      "Pato O'Ward won for Arrow McLaren, completing the 250 laps in 02:11:42.1669. David Malukas (Team Penske) finished second, 1.7535 seconds behind, and Rinus VeeKay (Juncos Hollinger Racing) took third, 2.8641 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/snap-on-makers-and-fixers-250/race",
    provisional: false
  },
  {
    slug: "indycar-grand-prix-of-monterey-2026-indycar-2026",
    podium: [
      {
        position: 1,
        name: "Scott McLaughlin",
        team: "Team Penske",
        timeOrGap: "01:59:29.6163"
      },
      {
        position: 2,
        name: "Kyle Kirkwood",
        team: "Andretti Global w/ Curb-Agajanian",
        timeOrGap: "+1.3739s"
      },
      {
        position: 3,
        name: "Alexander Rossi",
        team: "ECR",
        timeOrGap: "+2.8108s"
      }
    ],
    recap:
      "Scott McLaughlin won for Team Penske, completing the 95 laps in 01:59:29.6163. Kyle Kirkwood (Andretti Global w/ Curb-Agajanian) finished second, 1.3739 seconds behind, and Alexander Rossi (ECR) took third, 2.8108 seconds off the winner.",
    sourceUrl:
      "https://www.indycar.com/results/ntt-indycar-series/2026/mission-foods-grand-prix-of-monterey/race",
    provisional: false
  },
  {
    slug: "grand-prix-of-australia-2026-motogp-2026",
    cancelled: true,
    note: "This race did not take place. The Sunday MotoGP Grand Prix at Phillip Island on October 25, 2026 was cancelled because limited visibility affected the medical helicopter. The Saturday Sprint ran on October 24, 2026 and was won by Marc Marquez in 19:09.411 over 13 laps.",
    sourceUrl:
      "https://www.motogp.com/en/news/2026/10/25/motogp-grand-prix-race-at-phillip-island-cancelled/1180939",
    sprintSourceUrl:
      "https://resources.motogp.com/files/results/2026/AUS/MotoGP/SPR/Classification.pdf"
  },
  {
    slug: "qatar-1812km-2026-wec-2026",
    cancelled: true,
    note: "This race did not take place. On July 28, 2026, FIA WEC cancelled its planned 2026 Qatar round and moved the race to the 6 Hours of Barcelona (October 16–18, 2026).",
    sourceUrl:
      "https://www.fiawec.com/en/news/fia-wec-and-fia-confirm-venues-for-final-two-rounds-of-2026/13698"
  },
  {
    slug: "bapco-energies-8-hours-of-bahrain-2026-wec-2026",
    cancelled: true,
    note: "This race did not take place. On July 28, 2026, FIA WEC cancelled its planned 2026 Bahrain round and moved the season finale to the 6 Hours of Monza (November 6–8, 2026).",
    sourceUrl:
      "https://www.fiawec.com/en/news/fia-wec-and-fia-confirm-venues-for-final-two-rounds-of-2026/13698"
  }
]

const BY_SLUG: ReadonlyMap<string, RaceResultEntry> = new Map(
  RACE_RESULTS.map(result => [result.slug, result])
)

/** The stored result for a race, or null when none is listed yet. */
export function raceResultFor(
  slug: string | null | undefined
): RaceResultEntry | null {
  return slug ? (BY_SLUG.get(slug) ?? null) : null
}
