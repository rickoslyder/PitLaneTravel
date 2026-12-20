import { describe, expect, it } from "vitest"

import { metadata as about } from "@/app/(marketing)/about/layout"
import { metadata as cancellation } from "@/app/(marketing)/cancellation/layout"
import { metadata as contact } from "@/app/(marketing)/contact/layout"
import { metadata as help } from "@/app/(marketing)/help/layout"
import { metadata as imageCredits } from "@/app/(marketing)/image-credits/page"
import { metadata as privacy } from "@/app/(marketing)/privacy/layout"
import { metadata as terms } from "@/app/(marketing)/terms/layout"
import { metadata as racesMap } from "@/app/races/map/layout"
import { staticPageMetadata } from "@/lib/static-page-metadata"

const pages = {
  "/about": about,
  "/cancellation": cancellation,
  "/contact": contact,
  "/help": help,
  "/image-credits": imageCredits,
  "/privacy": privacy,
  "/terms": terms,
  "/races/map": racesMap
}

describe("static page metadata", () => {
  it("gives every page its own title and description", () => {
    const titles = Object.values(pages).map(m => String(m.title))
    const descriptions = Object.values(pages).map(m => String(m.description))
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)
    for (const title of titles) {
      expect(title).not.toBe("PitLane Travel")
      expect(title).toMatch(/ \| PitLane Travel$/)
    }
    for (const description of descriptions) {
      expect(description.length).toBeGreaterThanOrEqual(70)
      expect(description.length).toBeLessThanOrEqual(160)
    }
  })

  it("points the canonical at the page itself", () => {
    for (const [path, m] of Object.entries(pages)) {
      expect(m.alternates?.canonical).toBe(
        `https://www.pitlanetravel.com${path}`
      )
    }
  })

  it("builds matching social tags", () => {
    const m = staticPageMetadata({
      path: "/x",
      heading: "X",
      description: "d"
    })
    expect(m.openGraph?.title).toBe("X | PitLane Travel")
    expect(m.twitter?.description).toBe("d")
  })
})
