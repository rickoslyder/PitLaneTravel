import { describe, expect, it } from "vitest"
import { indycar2027TicketOnSaleFaq } from "@/data/guides/indycar-2027-ticket-on-sale-dates-faq"
import { splitAtHeadings, splitFaq } from "@/lib/indycar-guide-sections"
import { getGuide } from "./guides"

const SLUG = "indycar-2027-ticket-on-sale-dates"
const QUESTION = "Is there a single-day ticket for St. Petersburg?"

function section(title: string): string {
  const { sections } = splitAtHeadings(getGuide(SLUG)!.body, 2)
  return sections.find(candidate => candidate.title === title)!.body
}

describe("St. Petersburg single-day tickets on the 2027 IndyCar on-sale guide", () => {
  const race = splitAtHeadings(section("Race by race"), 3).sections.find(
    candidate => candidate.title === "1. St. Petersburg"
  )!.body
  const dates = section("Dates to watch")
  const visible = splitFaq(section("FAQ")).find(
    item => item.question === QUESTION
  )!.answer
  const jsonLd = indycar2027TicketOnSaleFaq.mainEntity.find(
    entity => entity.name === QUESTION
  )!.acceptedAnswer.text

  it("dates the presale and the public sale wherever the single-day sale appears", () => {
    for (const text of [race, dates, visible, jsonLd]) {
      expect(text).toContain("January 6, 2027")
      expect(text).toContain("January 7, 2027")
      expect(text.match(/10:00 AM Eastern Time/g)).toHaveLength(2)
    }
    for (const text of [visible, jsonLd]) {
      expect(text).toContain(
        "Single-day tickets go on sale Thursday, January 7, 2027 at 10:00 AM Eastern Time."
      )
      expect(text).toContain(
        "E-Club members get presale access on Wednesday, January 6, 2027 at 10:00 AM Eastern Time."
      )
    }
  })

  it("keeps the visible answer and the JSON-LD answer identical", () => {
    expect(jsonLd).toBe(visible)
  })

  it("no longer says the single-day date is unpublished", () => {
    expect(race).toContain("Only three-day tickets are on sale until then.")
    expect(race).not.toContain("new year")
    expect(
      getGuide(SLUG)!.body.match(/will go on sale in the new year/g)
    ).toHaveLength(1)
    expect(getGuide(SLUG)!.body).not.toContain("No dates yet")
    expect(section("Sources")).toContain(
      "St. Petersburg and Milwaukee were checked again on December 21, 2026."
    )
  })
})
