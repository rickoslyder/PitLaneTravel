import { describe, expect, it } from "vitest"
import {
  activeSectionId,
  chipRowFades,
  chipRowScrollTarget,
  isAtDocumentBottom,
  nextHeaderHidden,
  readingLine,
  readingRootMargin,
  stickyOffset
} from "./race-nav-math"

describe("reading line", () => {
  it("sits a quarter of the way down the space below the sticky bars", () => {
    // 1440x900 with the header and nav stacked: 116px offset.
    expect(readingLine(900, 116)).toBe(312)
    // 375x812 with the header hidden: the nav alone, 52px.
    expect(readingLine(812, 52)).toBe(242)
  })

  it("builds a one pixel band in pixels, never percentages", () => {
    const margin = readingRootMargin(900, 116)
    expect(margin).toBe("-312px 0px -587px 0px")
    expect(margin).not.toContain("%")
    // The band between the two margins is exactly one pixel tall.
    expect(900 - 312 - 587).toBe(1)
  })

  it("moves with the viewport so a resize is recomputed", () => {
    expect(readingRootMargin(600, 116)).not.toBe(readingRootMargin(900, 116))
  })
})

describe("active section", () => {
  const sections = [
    { id: "glance", top: 400 },
    { id: "tickets", top: 1200 },
    { id: "travel", top: 2400 }
  ]

  it("is the first section above the first one", () => {
    expect(activeSectionId({ sections, readY: 312 })).toBe("glance")
  })

  it("is the last section whose top passed the line", () => {
    expect(activeSectionId({ sections, readY: 1300 })).toBe("tickets")
    expect(activeSectionId({ sections, readY: 2400 })).toBe("travel")
  })

  it("is the last section at the bottom of the document", () => {
    expect(activeSectionId({ sections, readY: 312, atBottom: true })).toBe(
      "travel"
    )
    expect(
      isAtDocumentBottom({
        scrollY: 5000,
        innerHeight: 800,
        scrollHeight: 5800
      })
    ).toBe(true)
    expect(
      isAtDocumentBottom({
        scrollY: 4000,
        innerHeight: 800,
        scrollHeight: 5800
      })
    ).toBe(false)
    expect(activeSectionId({ sections: [], readY: 100 })).toBeNull()
  })
})

describe("chip row", () => {
  it("scrolls the row until the whole active chip clears the edge fades", () => {
    const row = { scrollLeft: 100, rowWidth: 343, isFirst: false }
    // Wholly readable: leave it alone.
    expect(
      chipRowScrollTarget({ ...row, chipLeft: 150, chipWidth: 80 })
    ).toBeNull()
    // Cut off, or under a fade, on either side.
    expect(chipRowScrollTarget({ ...row, chipLeft: 80, chipWidth: 80 })).toBe(
      40
    )
    expect(chipRowScrollTarget({ ...row, chipLeft: 380, chipWidth: 80 })).toBe(
      380 + 80 - 343 + 40
    )
    // Fully hidden.
    expect(chipRowScrollTarget({ ...row, chipLeft: 10, chipWidth: 60 })).toBe(0)
  })

  it("shows the last chip whole, as on a 390px phone", () => {
    // The Essentials chip starts inside the row and runs past its edge.
    expect(
      chipRowScrollTarget({
        scrollLeft: 0,
        rowWidth: 390,
        chipLeft: 359,
        chipWidth: 94,
        isFirst: false
      })
    ).toBe(359 + 94 - 390 + 40)
  })

  it("resets the row to 0 for the first chip, so the row never stays scrolled", () => {
    expect(
      chipRowScrollTarget({
        scrollLeft: 222,
        rowWidth: 343,
        chipLeft: 12,
        chipWidth: 90,
        isFirst: true
      })
    ).toBe(0)
    expect(
      chipRowScrollTarget({
        scrollLeft: 0,
        rowWidth: 343,
        chipLeft: 12,
        chipWidth: 90,
        isFirst: true
      })
    ).toBeNull()
  })

  it("fades only the edges that overflow", () => {
    expect(
      chipRowFades({ scrollLeft: 0, clientWidth: 343, scrollWidth: 620 })
    ).toEqual({ start: false, end: true })
    expect(
      chipRowFades({ scrollLeft: 277, clientWidth: 343, scrollWidth: 620 })
    ).toEqual({ start: true, end: false })
    expect(
      chipRowFades({ scrollLeft: 0, clientWidth: 900, scrollWidth: 620 })
    ).toEqual({ start: false, end: false })
  })
})

describe("sticky header", () => {
  it("gives the nav the whole offset when the phone header is hidden", () => {
    expect(
      stickyOffset({ navHeight: 52, headerHeight: 64, headerHidden: true })
    ).toBe(52)
    expect(
      stickyOffset({ navHeight: 52, headerHeight: 64, headerHidden: false })
    ).toBe(116)
  })

  it("hides on scroll down and returns on scroll up, on a phone only", () => {
    const base = { hidden: false, isPhone: true }
    expect(nextHeaderHidden({ ...base, previousY: 400, currentY: 460 })).toBe(
      true
    )
    expect(
      nextHeaderHidden({ ...base, hidden: true, previousY: 460, currentY: 420 })
    ).toBe(false)
    // A small wobble keeps the state.
    expect(
      nextHeaderHidden({ ...base, hidden: true, previousY: 460, currentY: 457 })
    ).toBe(true)
    // Near the top the header always shows.
    expect(
      nextHeaderHidden({ ...base, hidden: true, previousY: 100, currentY: 40 })
    ).toBe(false)
    // Never on a tablet or desktop.
    expect(
      nextHeaderHidden({
        hidden: false,
        isPhone: false,
        previousY: 400,
        currentY: 460
      })
    ).toBe(false)
  })
})
