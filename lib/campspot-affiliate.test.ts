import { describe, expect, it } from "vitest"
import {
  buildCampspotAffiliateUrl,
  CAMSPOT_AFFILIATE_REL,
  CAMSPOT_AWIN_DEFAULT_URL,
  CAMSPOT_PARTNER_NAME
} from "@/lib/campspot-affiliate"

describe("Campspot affiliate link", () => {
  it("returns the default tracking link", () => {
    expect(CAMSPOT_AWIN_DEFAULT_URL).toBe(
      "https://www.awin1.com/cread.php?awinmid=22326&awinaffid=1809002"
    )
    expect(buildCampspotAffiliateUrl()).toBe(CAMSPOT_AWIN_DEFAULT_URL)
    expect(buildCampspotAffiliateUrl("   ")).toBe(CAMSPOT_AWIN_DEFAULT_URL)
  })

  it("deep-links a campspot.com destination with url encoding", () => {
    const destination =
      "https://www.campspot.com/search?location=Daytona Beach, FL"
    const url = buildCampspotAffiliateUrl(destination)
    expect(url).toBe(
      `${CAMSPOT_AWIN_DEFAULT_URL}&ued=${encodeURIComponent(destination)}`
    )
    expect(url).toContain("Daytona%20Beach%2C%20FL")
    expect(buildCampspotAffiliateUrl("https://campspot.com/parks")).toBe(
      `${CAMSPOT_AWIN_DEFAULT_URL}&ued=${encodeURIComponent("https://campspot.com/parks")}`
    )
  })

  it("rejects destinations outside campspot.com", () => {
    for (const destination of [
      "https://evilcampspot.com/search",
      "https://campspot.com.evil.example/search",
      "https://example.com/campspot.com",
      "javascript:alert(1)",
      "not a url"
    ]) {
      const url = buildCampspotAffiliateUrl(destination)
      expect(url, destination).toBe(CAMSPOT_AWIN_DEFAULT_URL)
      expect(url, destination).not.toContain("ued=")
    }
  })

  it("exposes the partner name and affiliate rel convention", () => {
    expect(CAMSPOT_PARTNER_NAME).toBe("Campspot")
    expect(CAMSPOT_AFFILIATE_REL).toBe("sponsored nofollow noopener noreferrer")
  })
})
