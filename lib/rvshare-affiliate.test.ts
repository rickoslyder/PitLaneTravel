import { describe, expect, it } from "vitest"
import { nascarShowsCampspot } from "@/lib/campspot-affiliate"
import { nascarWeekends } from "@/lib/nascar/weekends"
import {
  buildRvshareAffiliateUrl,
  isRvshareDestination,
  RVSHARE_AFFILIATE_REL,
  RVSHARE_DESTINATIONS,
  rvshareUrlForVenue
} from "@/lib/rvshare-affiliate"

describe("RVshare affiliate link", () => {
  it("matches the CJ example exactly", () => {
    expect(
      buildRvshareAffiliateUrl("https://rvshare.com/rv-rental/daytona-beach/fl")
    ).toBe(
      "https://www.kqzyfj.com/click-101965125-15734916?url=https%3A%2F%2Frvshare.com%2Frv-rental%2Fdaytona-beach%2Ffl"
    )
  })

  it("builds the exact tracking URL for every mapped destination", () => {
    for (const [venue, destination] of Object.entries(RVSHARE_DESTINATIONS)) {
      expect(destination, venue).toMatch(
        /^https:\/\/rvshare\.com\/rv-rental\/[a-z-]+\/[a-z]{2}$/
      )
      expect(rvshareUrlForVenue(venue), venue).toBe(
        `https://www.kqzyfj.com/click-101965125-15734916?url=${encodeURIComponent(destination)}`
      )
    }
  })

  it("makes no link for any other destination", () => {
    for (const destination of [
      "https://rvshare.com/",
      "https://rvshare.com/rv-rental/",
      "https://rvshare.com/rv-rental/../account",
      "https://rvshare.com/events/motorsports",
      "http://rvshare.com/rv-rental/bristol/tn",
      "https://www.rvshare.com/rv-rental/bristol/tn",
      "https://rvshare.com.evil.example/rv-rental/bristol/tn",
      "https://evilrvshare.com/rv-rental/bristol/tn",
      "javascript:alert(1)",
      "not a url"
    ]) {
      expect(isRvshareDestination(destination), destination).toBe(false)
      expect(buildRvshareAffiliateUrl(destination), destination).toBeNull()
    }
    expect(rvshareUrlForVenue("unknown-venue")).toBeNull()
    expect(rvshareUrlForVenue("toString")).toBeNull()
  })

  it("maps all 37 camping weekends and not the street course", () => {
    const weekends = nascarWeekends()
    const camping = weekends.filter(nascarShowsCampspot)
    expect(camping).toHaveLength(37)
    for (const weekend of camping) {
      expect(
        rvshareUrlForVenue(weekend.venue.slug),
        weekend.slug
      ).not.toBeNull()
    }
    for (const weekend of weekends.filter(w => !nascarShowsCampspot(w))) {
      expect(rvshareUrlForVenue(weekend.venue.slug), weekend.slug).toBeNull()
    }
    const used = new Set(camping.map(weekend => weekend.venue.slug))
    expect(Object.keys(RVSHARE_DESTINATIONS).sort()).toEqual([...used].sort())
  })

  it("uses the affiliate rel convention", () => {
    expect(RVSHARE_AFFILIATE_REL).toBe("sponsored nofollow noopener noreferrer")
  })
})
