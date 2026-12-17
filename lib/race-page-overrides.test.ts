import { describe, expect, it } from "vitest"
import { withoutDeadLinks } from "./race-page-overrides"

const DEAD =
  "https://www.grandprix.com.au/fan-zone/news/facts-about-albert-park-f1-circuit-changes"

describe("withoutDeadLinks", () => {
  it("keeps the words of a markdown link to a removed page and drops the link", () => {
    expect(
      withoutDeadLinks(
        `See [Recent track modifications in 2021](${DEAD}) here.`
      )
    ).toBe("See Recent track modifications in 2021 here.")
  })

  it("does the same for an HTML link", () => {
    expect(
      withoutDeadLinks(`See <a href="${DEAD}">the changes</a> here.`)
    ).toBe("See the changes here.")
  })

  it("leaves other links and empty text alone", () => {
    const text = "See [the circuit](https://www.grandprix.com.au/) here."
    expect(withoutDeadLinks(text)).toBe(text)
    expect(withoutDeadLinks(null)).toBeNull()
    expect(withoutDeadLinks("")).toBe("")
  })
})
