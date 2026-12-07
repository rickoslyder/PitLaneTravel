import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { FinishedRaceNotice } from "@/components/races/finished-race-notice"
import { raceDescriptionForDisplay } from "@/lib/race-description"
import {
  finishedRaceSentence,
  replacedRoundDescription
} from "@/lib/replaced-rounds"

vi.mock("server-only", () => ({}))

const ROUNDS = [
  "qatar-1812km-2026-wec-2026",
  "bapco-energies-8-hours-of-bahrain-2026-wec-2026"
]
const STORED = "Note: PROVISIONAL - relocation reported, not yet official"

describe("the 2026 WEC rounds that were moved", () => {
  it.each(ROUNDS)("says what happened to %s", slug => {
    const description = raceDescriptionForDisplay(slug, STORED)

    expect(description).not.toMatch(/provisional|not yet official/i)
    expect(description).toContain("6 Hours of Barcelona")
    expect(description).toContain("6 Hours of Monza")
    expect(description).toContain("https://www.fiawec.com/en/news/")

    const notice = renderToStaticMarkup(
      createElement(FinishedRaceNotice, { series: null, raceSlug: slug })
    )
    expect(notice).toContain("This race did not take place.")
    expect(notice).not.toContain("has finished")
  })

  it("leaves other races, and rewritten descriptions, alone", () => {
    const other = "6-hours-of-imola-2026-wec-2026"
    expect(replacedRoundDescription(other, STORED)).toBe(STORED)
    expect(replacedRoundDescription(ROUNDS[0], "New copy")).toBe("New copy")
    expect(finishedRaceSentence(other)).toBe("This race has finished.")
  })

  it("stores no provisional relocation note in the seed", () => {
    const seed = readFileSync(
      path.join(process.cwd(), "data/seeds/multi-series-2026-calendars.json"),
      "utf8"
    )
    expect(seed).not.toContain("PROVISIONAL - relocation")
  })
})
