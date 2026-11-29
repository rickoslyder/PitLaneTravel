import { describe, expect, it } from "vitest"
import {
  OFFICIAL_PACKAGE_RACES,
  type OfficialPackageOffer
} from "./official-packages"

function allLinks(): string[] {
  return OFFICIAL_PACKAGE_RACES.flatMap(race => [
    ...(race.f1Experiences.url ? [race.f1Experiences.url] : []),
    ...race.f1Experiences.offers.map(offer => offer.url),
    ...race.circuitOffers.map(offer => offer.url),
    ...(race.f1Hospitality ? [race.f1Hospitality.url] : [])
  ])
}

function allOffers(): OfficialPackageOffer[] {
  return OFFICIAL_PACKAGE_RACES.flatMap(race => [
    ...race.f1Experiences.offers,
    ...race.circuitOffers,
    ...(race.f1Hospitality?.status === "on-sale" ? [race.f1Hospitality] : [])
  ])
}

describe("official packages", () => {
  it("covers all 24 rounds of 2027 once each", () => {
    expect(OFFICIAL_PACKAGE_RACES.map(race => race.round)).toEqual(
      Array.from({ length: 24 }, (_, index) => index + 1)
    )
  })

  it("links only to plain https seller pages, with no tracking", () => {
    for (const link of allLinks()) {
      const url = new URL(link)
      expect(url.protocol, link).toBe("https:")
      expect(url.hash, link).toBe("")
      for (const key of url.searchParams.keys()) {
        expect(key, link).not.toMatch(
          /^(utm_|ref$|aff|gclid|fbclid|irclickid|clickid|partner)/i
        )
      }
    }
  })

  it("gives every priced entry a seller, a name and what is included", () => {
    for (const offer of allOffers()) {
      expect(offer.seller, offer.url).toBeTruthy()
      expect(offer.name, offer.url).toBeTruthy()
      expect(offer.priceFrom, offer.url).toMatch(/\d/)
      expect(offer.includes.length, offer.url).toBeGreaterThan(0)
    }
  })

  it("marks races with no F1 Experiences price as deposit or waitlist only", () => {
    for (const race of OFFICIAL_PACKAGE_RACES) {
      if (race.f1Experiences.offers.length === 0) {
        expect(race.access, race.name).not.toBe("on-sale")
        expect(race.f1Experiences.url, race.name).toMatch(/^https:\/\//)
      } else {
        expect(race.access, race.name).toBe("on-sale")
      }
    }
    const flagged = OFFICIAL_PACKAGE_RACES.filter(
      race => race.access !== "on-sale"
    ).map(race => `${race.name}: ${race.access}`)
    expect(flagged).toEqual([
      "Singapore Grand Prix: waitlist-only",
      "Las Vegas Grand Prix: deposit-only",
      "Qatar Grand Prix: deposit-only",
      "Abu Dhabi Grand Prix: deposit-only"
    ])
  })
})
