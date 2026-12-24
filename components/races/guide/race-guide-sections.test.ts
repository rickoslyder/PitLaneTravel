import { describe, expect, it } from "vitest"
import {
  canonicalGuideId,
  guideNavItems,
  MAX_GUIDE_NAV_CHIPS,
  RACE_GUIDE_SECTION_IDS,
  resolveGuideTarget
} from "./race-guide-sections"

const ALL = [...RACE_GUIDE_SECTION_IDS]

describe("race guide links", () => {
  it("keeps the chips in page order for the sections that render", () => {
    // Every section renders: Essentials is reached through the Travel chip,
    // so the row stays at the seven chips the page spec allows.
    expect(guideNavItems(ALL).map(item => item.label)).toEqual([
      "At a glance",
      "What it's like",
      "Tickets",
      "Seats",
      "Weekend",
      "Travel",
      "Tips"
    ])
    // Short of that, Essentials keeps its own chip.
    expect(
      guideNavItems(ALL.filter(id => id !== "seats")).map(item => item.label)
    ).toContain("Essentials")
    // A lean race has no seats and no tips.
    expect(
      guideNavItems(["glance", "experience", "tickets", "weekend", "travel"])
    ).toHaveLength(5)
    expect(guideNavItems(["travel", "glance"]).map(item => item.id)).toEqual([
      "glance",
      "travel"
    ])
  })

  it("never shows more than seven chips, whichever sections render", () => {
    expect(MAX_GUIDE_NAV_CHIPS).toBe(7)
    // Every combination of the sections a race page can render.
    for (let mask = 0; mask < 2 ** ALL.length; mask++) {
      const rendered = ALL.filter((_, index) => mask & (1 << index))
      const chips = guideNavItems(rendered)
      expect(chips.length, rendered.join(",")).toBeLessThanOrEqual(7)
      // Every rendered section is still reachable: it has a chip or is covered by one.
      const reachable = chips.flatMap(chip => [chip.id, ...(chip.also ?? [])])
      expect([...reachable].sort(), rendered.join(",")).toEqual(
        [...rendered].sort()
      )
    }
  })

  it("keeps #essentials, #pack and #packing-list working when the chip is folded into Travel", () => {
    const chips = guideNavItems(ALL)
    expect(chips.find(chip => chip.id === "travel")?.also).toEqual([
      "essentials"
    ])
    const available = chips.flatMap(chip => [chip.id, ...(chip.also ?? [])])
    for (const hash of ["#essentials", "#pack", "#packing-list"]) {
      expect(resolveGuideTarget({ hash, available })).toBe("essentials")
    }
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
