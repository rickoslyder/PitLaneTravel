import { describe, expect, it } from "vitest"
import { GUIDE_HUB } from "@/data/guide-hub"
import { groupGuidesBySeries, guideHubPhoto } from "@/lib/guide-hub"
import { listGuides } from "@/lib/guides"

describe("guide hub", () => {
  const guides = listGuides()

  it("only lists guides that exist", () => {
    const slugs = new Set(guides.map(guide => guide.slug))
    for (const slug of Object.keys(GUIDE_HUB)) {
      expect(slugs.has(slug), slug).toBe(true)
    }
  })

  it("groups every guide exactly once", () => {
    const grouped = groupGuidesBySeries(guides).flatMap(group => group.items)
    expect(grouped).toHaveLength(guides.length)
    expect(new Set(grouped.map(item => item.guide.slug)).size).toBe(
      guides.length
    )
  })

  it("gives a venue guide its own venue's credited photograph", () => {
    const withVenue = Object.entries(GUIDE_HUB).filter(
      ([, entry]) => entry.circuitSlug
    )
    expect(withVenue.length).toBeGreaterThanOrEqual(3)
    const venueBySrc = new Map<string, string>()
    for (const [slug, entry] of withVenue) {
      const photo = guideHubPhoto(slug)
      expect(photo, slug).not.toBeNull()
      expect(photo?.circuitSlug).toBe(entry.circuitSlug)
      expect(photo?.licence).toBeTruthy()
      const other = venueBySrc.get(photo!.src)
      expect(other === undefined || other === entry.circuitSlug).toBe(true)
      venueBySrc.set(photo!.src, entry.circuitSlug!)
    }
  })

  it("shows the Sachsenring venue, not a bike on track, on its guide", () => {
    const photo = guideHubPhoto("motogp-sachsenring-2027-tickets-travel-guide")
    expect(photo?.src).toContain("/images/circuits/sachsenring/")
    expect(photo?.src).not.toContain("race-cards")
  })

  it("gives a series-wide guide no photograph", () => {
    expect(guideHubPhoto("f1-race-trip-cost-2027")).toBeNull()
    expect(guideHubPhoto("not-a-guide")).toBeNull()
  })
})
