import { describe, expect, it } from "vitest"
import {
  ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP,
  ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE,
  ABU_DHABI_2026_CONSTRUCTORS_ROW_3,
  ABU_DHABI_2026_CONSTRUCTORS_ROW_4,
  ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP,
  ABU_DHABI_2026_DRIVERS_ROW_4,
  ABU_DHABI_2026_KEY_FACTS,
  ABU_DHABI_2026_OFFICIAL_RESULT_LINKS,
  ABU_DHABI_2026_RACE_SLUG,
  ABU_DHABI_2026_SUMMARY,
  ABU_DHABI_2026_WHAT_HAPPENED,
  PROVISIONAL_RESULT_LABEL
} from "./abu-dhabi-grand-prix-2026-result"

describe("2026 Abu Dhabi result module", () => {
  it("keeps the sensitive drivers' row 4 and Hamilton one row below", () => {
    expect(ABU_DHABI_2026_DRIVERS_ROW_4).toEqual({
      position: 4,
      driver: "Lando Norris",
      team: "McLaren",
      points: 286
    })
    expect(ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP).toHaveLength(10)
    const hamilton = ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP.find(
      row => row.driver === "Lewis Hamilton"
    )
    expect(hamilton).toMatchObject({
      position: 5,
      team: "Ferrari",
      points: 283
    })
    expect(ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP[3]).toBe(
      ABU_DHABI_2026_DRIVERS_ROW_4
    )
  })

  it("defines constructors rows 3–4 once and uses them in the P3 sentence", () => {
    expect(ABU_DHABI_2026_CONSTRUCTORS_ROW_3).toEqual({
      position: 3,
      team: "McLaren",
      points: 486
    })
    expect(ABU_DHABI_2026_CONSTRUCTORS_ROW_4).toEqual({
      position: 4,
      team: "Red Bull Racing",
      points: 485
    })
    expect(ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP).toHaveLength(11)
    expect(ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP[2]).toBe(
      ABU_DHABI_2026_CONSTRUCTORS_ROW_3
    )
    expect(ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP[3]).toBe(
      ABU_DHABI_2026_CONSTRUCTORS_ROW_4
    )
    expect(ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE).toBe(
      "Before the race, Red Bull Racing and McLaren were tied on 456 points for third place in the constructors' championship. McLaren finished third on 486 points, one point ahead of Red Bull Racing on 485."
    )
    expect(ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE).toContain(
      `${ABU_DHABI_2026_CONSTRUCTORS_ROW_3.points} points`
    )
    expect(ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE).toContain(
      `${ABU_DHABI_2026_CONSTRUCTORS_ROW_4.team} on ${ABU_DHABI_2026_CONSTRUCTORS_ROW_4.points}`
    )
  })

  it("uses the provisional label once as a shared string", () => {
    expect(PROVISIONAL_RESULT_LABEL).toBe(
      "Provisional result, pending the official FIA classification."
    )
    expect(ABU_DHABI_2026_SUMMARY[1]).toContain(PROVISIONAL_RESULT_LABEL)
    expect(ABU_DHABI_2026_RACE_SLUG).toBe(
      "abu-dhabi-grand-prix-2026-f1-2026"
    )
  })

  it("keeps the key facts in km and miles", () => {
    const values = ABU_DHABI_2026_KEY_FACTS.map(fact => fact.value).join(" ")
    expect(values).toContain("5.281 km (about 3.3 miles)")
    expect(values).toContain("58 laps, 306.188 km (190 miles)")
    expect(values).not.toMatch(/\bmi\b/)
    expect(values).not.toContain("feet")
  })

  it("carries the what-happened paragraph and the three official result links", () => {
    expect(ABU_DHABI_2026_WHAT_HAPPENED).toMatch(
      /^Verstappen took the lead on the penultimate lap\./
    )
    expect(ABU_DHABI_2026_OFFICIAL_RESULT_LINKS).toHaveLength(3)
    expect(ABU_DHABI_2026_OFFICIAL_RESULT_LINKS.map(link => link.href)).toEqual(
      [
        "https://www.formula1.com/en/results/2026/races/1302/united-arab-emirates/race-result",
        "https://www.formula1.com/en/latest/article/verstappen-storms-to-sensational-victory-over-piastri-in-abu-dhabi-thriller.4tjWMYdxUNZVi4Rh1DttkW",
        "https://www.fia.com/system/files/decision-document/2026_abu_dhabi_grand_prix_-_provisional_race_classification.pdf"
      ]
    )
  })
})
