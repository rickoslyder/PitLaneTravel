import { describe, expect, it } from "vitest"
import { FAN_REPORT_NOTE } from "@/components/fan-reports/fan-report-block"
import {
  whatFansSayForRaceSlug,
  type WhatFansSayBlock
} from "@/content/what-fans-say"

const BAHRAIN = "bahrain-grand-prix-2027-f1-2027"
const SAUDI_ARABIA = "saudi-arabian-grand-prix-2027-f1-2027"
const AUSTRALIA = "australian-grand-prix-2027-f1-2027"
const JAPAN = "japanese-grand-prix-2027-f1-2027"

const EXPECTED: Record<
  string,
  { heading: string; items: number; footer: string | null }
> = {
  [BAHRAIN]: {
    heading: "What fans say: Bahrain Grand Prix",
    items: 6,
    footer:
      "Based on 9 fan posts on Reddit, 8 of them on r/GrandPrixTravel, April 2025 to October 2026, about the 2025 race. Last checked November 29, 2026."
  },
  [SAUDI_ARABIA]: {
    heading: "What fans say: getting to the circuit",
    items: 1,
    footer:
      "Based on 1 fan post on r/GrandPrixTravel, April 2025, about the 2025 race. Last checked November 29, 2026."
  },
  [AUSTRALIA]: {
    heading: "What fans say: Australian Grand Prix",
    items: 4,
    footer:
      "Based on 6 fan posts on r/GrandPrixTravel, March 2025 and March 2026, about the 2025 and 2026 races. Last checked November 29, 2026."
  },
  [JAPAN]: {
    heading: "What fans say: Japanese Grand Prix",
    items: 3,
    footer:
      "Based on 3 fan posts on r/GrandPrixTravel, April 2025 and March 2026, about the 2025 and 2026 races. Last checked November 29, 2026."
  }
}

function blockFor(slug: string): WhatFansSayBlock {
  const block = whatFansSayForRaceSlug(slug)
  expect(block, slug).not.toBeNull()
  return block as WhatFansSayBlock
}

describe("what fans say data", () => {
  it("keeps the standard line supplied by FanReportBlock", () => {
    expect(FAN_REPORT_NOTE).toBe(
      "What fans told other fans after past races. It isn't official guidance. For times, prices and rules, use the official information above."
    )
  })

  it("has the exact heading, item count and footer for each race", () => {
    for (const [slug, expected] of Object.entries(EXPECTED)) {
      const block = blockFor(slug)
      expect(block.heading).toBe(expected.heading)
      expect(block.items).toHaveLength(expected.items)
      expect(block.footer ?? null).toBe(expected.footer)
    }
  })

  it("returns nothing for a race without authored copy", () => {
    expect(
      whatFansSayForRaceSlug("abu-dhabi-grand-prix-2027-f1-2027")
    ).toBeNull()
    expect(whatFansSayForRaceSlug(null)).toBeNull()
    expect(whatFansSayForRaceSlug(undefined)).toBeNull()
  })

  it("gives every item text and a visible credit with at least one link", () => {
    for (const slug of Object.keys(EXPECTED)) {
      for (const item of blockFor(slug).items) {
        expect(item.text.trim().length).toBeGreaterThan(0)
        expect(item.credit.label).toMatch(/^Fan report · /)
        expect(item.credit.links.length).toBeGreaterThan(0)
        for (const link of item.credit.links) {
          expect(link.text.trim().length).toBeGreaterThan(0)
          expect(link.url).toMatch(/^https:\/\/www\.reddit\.com\//)
        }
      }
    }
  })

  it("keeps every requested permalink", () => {
    const urls = Object.keys(EXPECTED).flatMap(slug =>
      blockFor(slug).items.flatMap(item =>
        item.credit.links.map(link => link.url)
      )
    )
    for (const url of [
      "https://www.reddit.com/comments/1jydi1m/_/mmystq8/",
      "https://www.reddit.com/comments/1jydi1m/_/mmz3tuv/",
      "https://www.reddit.com/comments/1jydi1m/_/mmxq6uf/",
      "https://www.reddit.com/comments/1kag6tj/",
      "https://www.reddit.com/comments/1jwum9t/",
      "https://www.reddit.com/comments/1jwum9t/_/mn1qphx/",
      "https://www.reddit.com/comments/1jwum9t/_/mms0j0z/",
      "https://www.reddit.com/comments/1jydi1m/_/mn359ou/",
      "https://www.reddit.com/comments/1x49lf8/_/pfi2hqj/",
      "https://www.reddit.com/comments/1k4ktz8/_/mob2blc/",
      "https://www.reddit.com/comments/1rscsff/_/oa66sdz/",
      "https://www.reddit.com/comments/1rscsff/_/oacbdz9/",
      "https://www.reddit.com/comments/1jcn0zq/_/midphm3/",
      "https://www.reddit.com/comments/1rscsff/_/oa6mcgp/",
      "https://www.reddit.com/comments/1jcn0zq/_/mid7k8l/",
      "https://www.reddit.com/comments/1rscsff/_/oa71z4r/",
      "https://www.reddit.com/comments/1s6yf9w/_/od97vxk/",
      "https://www.reddit.com/comments/1s6yf9w/_/odaey74/",
      "https://www.reddit.com/comments/1jsolwz/_/mlp89ks/"
    ]) {
      expect(urls, url).toContain(url)
    }
  })
})
