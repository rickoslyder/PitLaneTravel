import { describe, expect, it } from "vitest"
import {
  canonicalGuideId,
  guideNavItems,
  RACE_GUIDE_SECTION_IDS,
  resolveGuideTarget
} from "./race-guide-sections"

const ALL = [...RACE_GUIDE_SECTION_IDS]

describe("race guide links", () => {
  it("keeps the chips in page order for the sections that render", () => {
    expect(guideNavItems(ALL).map(item => item.label)).toEqual([
      "At a glance",
      "What it's like",
      "Tickets",
      "Seats",
      "Weekend",
      "Travel",
      "Essentials",
      "Tips"
    ])
    // A lean race has no seats and no tips.
    expect(
      guideNavItems(["glance", "experience", "tickets", "weekend", "travel"])
    ).toHaveLength(5)
    expect(guideNavItems(["travel", "glance"]).map(item => item.id)).toEqual([
      "glance",
      "travel"
    ])
  })

  it("maps the old ?tab= values to their new homes", () => {
    const target = (tab: string) => resolveGuideTarget({ tab, available: ALL })
    expect(target("tickets")).toBe("tickets")
    expect(target("travel")).toBe("travel")
    expect(target("info")).toBe("glance")
    expect(target("schedule")).toBe("weekend")
    expect(target("reviews")).toBe("tips")
    expect(target("itinerary")).toBe("travel")
    expect(target("nonsense")).toBeNull()
  })

  it("maps old anchors to the merged sections", () => {
    const hash = (value: string) =>
      resolveGuideTarget({ hash: value, available: ALL })
    expect(hash("#getting-there")).toBe("travel")
    expect(hash("#stay")).toBe("travel")
    expect(hash("#circuit")).toBe("seats")
    expect(hash("#faq")).toBe("tips")
    expect(hash("#tickets")).toBe("tickets")
    expect(canonicalGuideId("where-to-sit")).toBe("seats")
    expect(hash("#essentials")).toBe("essentials")
    expect(hash("#pack")).toBe("essentials")
    expect(hash("#packing-list")).toBe("essentials")
  })

  it("lets a hash win over ?tab=", () => {
    expect(
      resolveGuideTarget({ tab: "tickets", hash: "#travel", available: ALL })
    ).toBe("travel")
  })

  it("falls back to the nearest section that renders", () => {
    const lean = ["glance", "experience", "tickets", "weekend", "travel"]
    expect(resolveGuideTarget({ hash: "#circuit", available: lean })).toBe(
      "tickets"
    )
    expect(resolveGuideTarget({ hash: "#faq", available: lean })).toBe("travel")
    // A race with no essentials sends a #pack link to the travel section.
    expect(resolveGuideTarget({ hash: "#pack", available: lean })).toBe(
      "travel"
    )
    expect(resolveGuideTarget({ tab: "tickets", available: [] })).toBeNull()
  })
})
