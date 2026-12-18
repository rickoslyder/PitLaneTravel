import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { SERIES_TICKET_SALES } from "@/data/series-ticket-on-sale"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { ticketKeyFact } from "@/lib/race-key-facts"
import { raceTicketState, seriesTicketNotice } from "./race-ticket-sale"

const GUIDE = readFileSync(
  path.join(
    process.cwd(),
    "content/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e.mdx"
  ),
  "utf8"
)

describe("series ticket sale state", () => {
  it("reuses seller links from the 2027 on-sale guide", () => {
    for (const sale of Object.values(SERIES_TICKET_SALES)) {
      expect(GUIDE).toContain(sale.sellerUrl)
      expect(sale.sellerUrl).not.toContain("/go/")
      expect(sale.sellerUrl).not.toContain("/api/redirect")
    }
  })

  it("formats a known opening date in month-first form and links the seller", () => {
    const thailand = raceTicketState({
      hasListings: false,
      slug: "grand-prix-of-thailand-2027-motogp-2027",
      seriesSlug: "motogp"
    })
    expect(thailand).toMatchObject({
      kind: "on_sale",
      message: "On sale from November 9, 2026 at MotoGP ticket store",
      href: "https://tickets.motogp.com/en/22001-thailand/"
    })
    expect(formatIsoCalendarDay("2027-03-19")).toBe("March 19, 2027")

    const monaco = raceTicketState({
      hasListings: false,
      slug: "monaco-e-prix-2027-race-1-formula-e-2027",
      seriesSlug: "formula-e"
    })
    expect(monaco).toMatchObject({
      kind: "on_sale",
      message: "On sale from December 9, 2026 at Monaco E-Prix"
    })
  })

  it("says tickets are on sale at the seller when the guide has a link but no opening date", () => {
    const leMans = raceTicketState({
      hasListings: false,
      slug: "24-hours-of-le-mans-2027-wec-2027",
      seriesSlug: "wec"
    })
    expect(leMans).toMatchObject({
      kind: "on_sale",
      message: "On sale at 24h-lemans.com",
      href: "https://www.24h-lemans.com/en/tickets"
    })

    const mexico = raceTicketState({
      hasListings: false,
      slug: "mexico-city-e-prix-2027-formula-e-2027",
      seriesSlug: "formula-e"
    })
    expect(mexico).toMatchObject({
      kind: "on_sale",
      message: "On sale at Formula E",
      href: "https://www.fiaformulae.com/en/mexicocity"
    })
  })

  it("names MotorSport Vision for both London E-Prix 2027 races in key facts and the tickets tab", () => {
    const sellerUrl = "https://formulae.msv.com/2027/brands-hatch/may/tickets"
    for (const slug of [
      "london-e-prix-2027-race-1-formula-e-2027",
      "london-e-prix-2027-race-2-formula-e-2027"
    ]) {
      expect(ticketKeyFact(slug), slug).toMatchObject({
        sellerName: "MotorSport Vision",
        sellerUrl
      })
      expect(
        raceTicketState({
          hasListings: false,
          slug,
          seriesSlug: "formula-e"
        }),
        slug
      ).toMatchObject({
        kind: "on_sale",
        message: "On sale at MotorSport Vision",
        linkLabel: "MotorSport Vision",
        href: sellerUrl
      })
    }
  })

  it("says tickets are not on sale yet when no date or open sale is known", () => {
    const bahrain = raceTicketState({
      hasListings: false,
      slug: "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
      seriesSlug: "wec"
    })
    expect(bahrain).toMatchObject({
      kind: "not_on_sale",
      message: "Tickets not on sale yet",
      href: "https://www.fiawec.com/en/page/ticketing"
    })

    const indy = raceTicketState({
      hasListings: false,
      slug: "an-indycar-race-with-no-checked-status",
      seriesSlug: "indycar",
      season: 2027
    })
    expect(indy).toMatchObject({
      kind: "not_on_sale",
      message: "Tickets not on sale yet",
      href: null
    })
  })

  it("uses a checked official status before the series fallback", () => {
    expect(
      raceTicketState({
        hasListings: false,
        slug: "grand-prix-of-st-petersburg-2027-indycar-2027",
        seriesSlug: "indycar",
        season: 2027
      })
    ).toEqual({ kind: "catalogue" })
  })

  it("never gives a WEC round the not-listed note", () => {
    const wec = Object.keys(SERIES_TICKET_SALES).filter(slug =>
      slug.endsWith("-wec-2027")
    )
    expect(wec).toHaveLength(9)
    for (const slug of [...wec, "a-wec-round-outside-the-guide"]) {
      const notice = seriesTicketNotice({ slug, seriesSlug: "wec" })
      expect(notice?.message, slug).toMatch(
        /^(On sale (from .+ )?at .+|Tickets not on sale yet)$/
      )
    }
  })

  it("prefers ticket tiers when rows exist and leaves Formula 1 catalogue copy alone", () => {
    expect(
      raceTicketState({
        hasListings: true,
        slug: "24-hours-of-le-mans-2027-wec-2027",
        seriesSlug: "wec"
      })
    ).toEqual({ kind: "tiers" })
    expect(
      raceTicketState({
        hasListings: false,
        slug: "bahrain-grand-prix-2027-f1-2027",
        seriesSlug: "f1",
        season: 2027
      })
    ).toEqual({ kind: "catalogue" })
  })
})
