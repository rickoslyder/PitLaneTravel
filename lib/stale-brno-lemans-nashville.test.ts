import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { ticketKeyFact } from "@/lib/race-key-facts"
import {
  CZECHIA_MOTOGP_2027_SLUG,
  FRANCE_MOTOGP_2027_SLUG,
  withCheckedDescription,
  withCheckedWeekend,
  withRacePageOverrides
} from "@/lib/race-page-overrides"
import type { RaceWithDetails } from "@/types/race"

function hub(slug: string) {
  return readFileSync(
    new URL(`../content/circuit-hubs/${slug}.json`, import.meta.url),
    "utf8"
  )
}

function stored(slug: string, date: string): RaceWithDetails {
  return {
    slug,
    date,
    description:
      "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. Session times have not been announced yet."
  } as unknown as RaceWithDetails
}

describe("Brno and Le Mans MotoGP 2027 checked dates", () => {
  it("replaces the provisional note with the confirmed weekend", () => {
    const brno = withRacePageOverrides(
      stored(CZECHIA_MOTOGP_2027_SLUG, "2027-07-18T12:00:00.000Z")
    )
    const lemans = withRacePageOverrides(
      stored(FRANCE_MOTOGP_2027_SLUG, "2027-05-16T12:00:00.000Z")
    )
    expect(brno.description).toContain("July 16–18, 2027")
    expect(lemans.description).toContain("May 14–16, 2027")
    expect(`${brno.description} ${lemans.description}`).not.toMatch(
      /provisional/i
    )
  })

  it("replaces the stored provisional description in the data the page sends", () => {
    for (const slug of [CZECHIA_MOTOGP_2027_SLUG, FRANCE_MOTOGP_2027_SLUG]) {
      const race = withCheckedDescription(
        stored(slug, "2027-05-16T00:00:00.000Z")
      )
      expect(race.description).not.toMatch(/provisional/i)
      expect(race.description).toContain("checked December 14, 2026")
    }
  })

  it("keeps a stored description when there is no checked one", () => {
    const race = stored("some-other-race-2027-motogp-2027", "2027-05-16")
    expect(withCheckedDescription(race)).toBe(race)
  })

  it("shows the weekend range from the first day", () => {
    const brno = withCheckedWeekend(
      stored(CZECHIA_MOTOGP_2027_SLUG, "2027-07-18T12:00:00.000Z") as never
    ) as { weekend_start: string }
    expect(brno.weekend_start.slice(0, 10)).toBe("2027-07-16")
  })

  it("lists the 2027 Brno prices at the organiser", () => {
    const fact = ticketKeyFact(CZECHIA_MOTOGP_2027_SLUG)
    expect(fact?.checkedOnLabel).toContain("December 14, 2026")
    expect(fact?.sellerUrl).toBe(
      "https://www.motogpczechia.com/en/ticket-prices"
    )
    expect(fact?.prices?.headline).toContain("CZK 2,340 (€98)")
    expect(fact?.prices?.lines.map(line => line.price)).toContain(
      "CZK 890 (€37)"
    )
  })

  it("shows Le Mans grandstand and VIP tickets as sold out with a date", () => {
    const entry = RACE_TICKET_STATUS[FRANCE_MOTOGP_2027_SLUG]
    expect(entry.checkedOn).toBe("2026-12-14")
    expect(entry.sellerUrl).toBe("https://www.gpfrancemoto.com/en/offers")
    expect(entry.label).toMatch(/grandstand and VIP tickets sold out/i)
    const sold = entry.prices?.lines.filter(line =>
      line.price.startsWith("Sold out as of December 14, 2026")
    )
    expect(sold).toHaveLength(2)
  })

  it("marks MotoGP France as not provisional in the two-races guide", () => {
    const guide = readFileSync(
      new URL("../content/guides/two-races-one-trip-2027.mdx", import.meta.url),
      "utf8"
    )
    expect(guide).toMatch(
      /\| MotoGP France, Le Mans \| May 14–16, 2027 \| No \|/
    )
  })

  it("no longer calls the Bugatti Circuit dates provisional", () => {
    const text = hub("bugatti-circuit")
    expect(text).not.toMatch(/provisional/i)
    expect(text).toContain("May 14–16, 2027")
    expect(text).toContain("sold out as of December 14, 2026")
    expect(text).toContain("https://www.gpfrancemoto.com/en/offers")
  })

  it("gives the Brno circuit page the 2027 prices, not the 2026 ones", () => {
    const text = hub("automotodrom-brno")
    expect(text).toContain("CZK 2,340 (€98)")
    expect(text).toContain("July 16–18, 2027")
    expect(text).not.toContain("still show the hours and prices")
  })

  it("puts the 2027 NASCAR weekend on the Nashville Superspeedway page", () => {
    const text = hub("nashville-superspeedway")
    expect(text).toContain("NASCAR weekend, June 4–6, 2027")
    expect(text).toContain("Cracker Barrel 400")
    expect(text).toContain("https://www.nashvillesuperspeedway.com/")
  })
})
