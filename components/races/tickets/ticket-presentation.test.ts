import { describe, expect, it } from "vitest"
import {
  PLAN_YOUR_TRIP_LABEL,
  RACE_TICKETS_CTA,
  TICKET_BUY_LABEL,
  TICKETS_NOT_LISTED_NOTE,
  findTicketsAccessibleName,
  planYourTripAccessibleName,
  raceDateIsBeforeToday,
  notOnSaleOfficialLinkLabel,
  resellerHost,
  ticketAvailabilityLabel,
  ticketCardChipLabel,
  ticketSectionIntro,
  ticketCheckedListingApplies,
  ticketLinkCaption,
  ticketSellerLinkCopy,
  ticketShowsBuyButton,
  ticketShowsOfficialSellerLink,
  ticketShowsWaitlist
} from "./ticket-presentation"

describe("ticket availability states", () => {
  it("labels sold_out as Sold out and hides buy and waitlist", () => {
    expect(ticketAvailabilityLabel("sold_out")).toBe("Sold out")
    expect(ticketShowsBuyButton("sold_out")).toBe(false)
    expect(ticketShowsWaitlist("sold_out")).toBe(false)
  })

  it("keeps a buy link for available and limited stock", () => {
    expect(ticketShowsBuyButton("available")).toBe(true)
    expect(ticketShowsBuyButton("limited")).toBe(true)
    expect(ticketShowsWaitlist("available")).toBe(false)
    expect(ticketShowsWaitlist("limited")).toBe(false)
    expect(TICKET_BUY_LABEL).toBe("Buy from official seller")
    expect(RACE_TICKETS_CTA).toBe("Find tickets")
    expect(RACE_TICKETS_CTA).not.toMatch(/book|purchase/i)
    expect(PLAN_YOUR_TRIP_LABEL).toBe("Plan your trip")
    expect(TICKETS_NOT_LISTED_NOTE).toBe(
      "Tickets aren't listed yet. Check back closer to race weekend."
    )
    expect(findTicketsAccessibleName("Mexico City E-Prix 2027")).toBe(
      "Find tickets for Mexico City E-Prix 2027"
    )
    expect(planYourTripAccessibleName("Abu Dhabi Grand Prix 2026")).toBe(
      "Plan your trip to Abu Dhabi Grand Prix 2026"
    )
    for (const label of [
      RACE_TICKETS_CTA,
      PLAN_YOUR_TRIP_LABEL,
      TICKETS_NOT_LISTED_NOTE
    ]) {
      expect(label).not.toMatch(
        /Book now|Book Now|Buy tickets|Get ticket alerts/
      )
    }
  })

  it("still offers a waitlist for other non-sale states", () => {
    expect(ticketShowsWaitlist("pending")).toBe(true)
    expect(ticketAvailabilityLabel("low_stock")).toBe("Low Stock")
  })
})

describe("ticket tab when nothing is listed", () => {
  it("reserves Not on sale yet for the explicit availability value", () => {
    expect(ticketAvailabilityLabel("not_on_sale")).toBe("Not on sale yet")
    expect(ticketShowsBuyButton("not_on_sale")).toBe(false)
    expect(ticketShowsWaitlist("not_on_sale")).toBe(false)
  })
})

describe("not_on_sale official seller link", () => {
  const now = new Date("2026-10-31T18:00:00.000Z")
  const future = "2026-12-06T13:00:00.000Z"
  const ticketPage = "https://tickets.formula1.com/en/f1-3325-brazil"
  const waitlist = "https://tickets.example.com/abu-dhabi/waitlist"

  it("offers the stored seller page without the site waitlist or a buy button", () => {
    expect(ticketShowsBuyButton("not_on_sale", future, now)).toBe(false)
    expect(ticketShowsWaitlist("not_on_sale", future, now)).toBe(false)
    expect(
      ticketShowsOfficialSellerLink("not_on_sale", ticketPage, future, now)
    ).toBe(true)
    expect(notOnSaleOfficialLinkLabel(ticketPage)).toBe("Official ticket page")
    expect(
      ticketShowsOfficialSellerLink("not_on_sale", waitlist, future, now)
    ).toBe(true)
    expect(notOnSaleOfficialLinkLabel(waitlist)).toBe("Join official waitlist")
    expect(
      notOnSaleOfficialLinkLabel("https://wait-list.example.com/race")
    ).toBe("Join official waitlist")
  })

  it("hides the link when the stored URL is empty or not a seller http(s) URL", () => {
    for (const resellerUrl of [
      "",
      "   ",
      null,
      undefined,
      "javascript:alert(1)",
      "/go/1"
    ]) {
      expect(
        ticketShowsOfficialSellerLink("not_on_sale", resellerUrl, future, now)
      ).toBe(false)
    }
    expect(
      ticketShowsOfficialSellerLink("available", ticketPage, future, now)
    ).toBe(false)
    expect(
      ticketShowsOfficialSellerLink("sold_out", ticketPage, future, now)
    ).toBe(false)
  })

  it("hides the official link after the race date has passed", () => {
    expect(
      ticketShowsOfficialSellerLink(
        "not_on_sale",
        ticketPage,
        "2025-03-16T00:00:00.000Z",
        now
      )
    ).toBe(false)
    expect(
      ticketShowsWaitlist("not_on_sale", "2025-03-16T00:00:00.000Z", now)
    ).toBe(false)
  })
})

describe("past race dates", () => {
  const now = new Date("2026-10-31T18:00:00.000Z")

  it("hides buy and waitlist when the race date is before today", () => {
    expect(raceDateIsBeforeToday("2025-03-16T00:00:00.000Z", now)).toBe(true)
    expect(
      ticketShowsBuyButton("available", "2025-03-16T00:00:00.000Z", now)
    ).toBe(false)
    expect(
      ticketShowsWaitlist("pending", "2025-03-16T00:00:00.000Z", now)
    ).toBe(false)
  })

  it("keeps a buy link for a race later today or in the future", () => {
    expect(
      ticketShowsBuyButton("available", "2026-11-22T04:00:00.000Z", now)
    ).toBe(true)
    expect(
      ticketShowsBuyButton("available", "2026-10-31T04:00:00.000Z", now)
    ).toBe(true)
  })
})

describe("official seller copy", () => {
  it("does not claim we sell tickets or that every link covers the weekend", () => {
    const intro = ticketSectionIntro("São Paulo Grand Prix 2026")
    expect(intro).toMatch(/Official tickets/)
    expect(intro).toMatch(/does not sell tickets/)
    expect(intro).not.toMatch(/entire race weekend/i)
    expect(intro).not.toMatch(/our selection/i)
  })

  it("names the seller host for the external link", () => {
    expect(
      resellerHost("https://www.tickets.formula1.com/en/f1-3325-brazil")
    ).toBe("tickets.formula1.com")
    expect(resellerHost("not a url")).toBeNull()
  })

  it("does not claim every link is a direct organizer purchase when a seller is listed", () => {
    const intro = ticketSectionIntro("24 Hours of Le Mans 2026", true)
    expect(intro).toMatch(/ticket seller/)
    expect(intro).toMatch(/does not sell tickets/)
    expect(intro).not.toMatch(/buy directly from the series/i)
  })

  it("names the Partnerize destination instead of the tracking host", () => {
    expect(
      resellerHost(
        "https://p1travel.prf.hn/click/camref:abc/destination:https%3A%2F%2Fwww.p1travel.com%2Ff1"
      )
    ).toBe("p1travel.com")
    expect(resellerHost("https://p1travel.prf.hn/click/camref:abc")).toBe(
      "p1travel.com"
    )
  })

  it("derives link copy from the destination host", () => {
    const f1 = ticketSellerLinkCopy({
      href: "https://ticketing.formula1.com/monaco/"
    })
    expect(f1.label).toBe("Buy from the official F1® Ticket Store")
    expect(f1.note).toContain("Official series ticket store")
    expect(f1.note).toContain("Not an affiliate link")

    const organiser = ticketSellerLinkCopy({
      href: "https://www.grandprix.com.au/en/tickets",
      sellerName: "Official Australian Grand Prix ticket page"
    })
    expect(organiser.label).toBe(
      "Buy from the official Australian Grand Prix ticket page"
    )
    expect(organiser.label).not.toContain("F1")
    expect(organiser.note).toContain("Not an affiliate link")

    const affiliate = ticketSellerLinkCopy({
      href: "https://p1travel.prf.hn/click/camref:abc/destination:https%3A%2F%2Fwww.p1travel.com%2Ff1"
    })
    expect(affiliate.label).toBe("Buy from P1 Travel")
    expect(affiliate.note).not.toContain("Not an affiliate link")
  })

  it("matches its caption disclosure to the link's affiliate status", () => {
    expect(
      ticketLinkCaption("https://tickets.formula1.com/en/f1-3325-brazil")
    ).toBe("Opens tickets.formula1.com. Not an affiliate link.")
    const affiliateCaption = ticketLinkCaption(
      "https://p1travel.prf.hn/click/camref:abc/destination:https%3A%2F%2Fwww.p1travel.com%2Ff1"
    )
    expect(affiliateCaption).toContain("Opens p1travel.com")
    expect(affiliateCaption).toContain("Affiliate link")
    expect(affiliateCaption).not.toContain("Not an affiliate link")
  })

  it("applies a checked listing when the stored seller differs", () => {
    const now = new Date("2026-10-31T18:00:00.000Z")
    const future = "2027-03-14T00:00:00.000Z"
    expect(
      ticketCheckedListingApplies({
        availability: "available",
        resellerUrl: "https://ticketing.formula1.com/australia/",
        checkedSellerUrl: "https://www.grandprix.com.au/en/tickets",
        raceDate: future,
        now
      })
    ).toBe(true)
    expect(
      ticketCheckedListingApplies({
        availability: "available",
        resellerUrl: "https://ticketing.formula1.com/monaco/",
        checkedSellerUrl: "https://ticketing.formula1.com/monaco/",
        raceDate: future,
        now
      })
    ).toBe(false)
    expect(
      ticketCheckedListingApplies({
        availability: "not_on_sale",
        resellerUrl: "https://ticketing.formula1.com/australia/",
        checkedSellerUrl: "https://www.grandprix.com.au/en/tickets",
        raceDate: future,
        now
      })
    ).toBe(false)
    expect(
      ticketCheckedListingApplies({
        availability: "not_on_sale",
        resellerUrl: "https://ticketing.formula1.com/australia/",
        checkedSellerUrl: "https://www.grandprix.com.au/en/tickets",
        replacesStoredListing: true,
        raceDate: future,
        now
      })
    ).toBe(true)
  })

  it("keeps a stored not_on_sale waitlist link even for a flagged checked seller", () => {
    const now = new Date("2026-10-31T18:00:00.000Z")
    const future = "2027-03-14T00:00:00.000Z"
    expect(
      ticketCheckedListingApplies({
        availability: "not_on_sale",
        resellerUrl:
          "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist",
        checkedSellerUrl: "https://www.grandprix.com.au/en/tickets",
        checkedStatus: "on_sale",
        replacesStoredListing: true,
        raceDate: future,
        now
      })
    ).toBe(false)
    expect(
      ticketCheckedListingApplies({
        availability: "available",
        resellerUrl: "https://tickets.motogp.com/en/",
        checkedSellerUrl: "https://www.motogpczechia.com/en/ticket-prices",
        checkedStatus: "waitlist",
        replacesStoredListing: true,
        raceDate: future,
        now
      })
    ).toBe(false)
  })
})

describe("ticket card chip wording", () => {
  it("shows the status word for a long checked sentence", () => {
    expect(ticketCardChipLabel({ status: "on_sale" })).toBe("On sale")
    expect(ticketCardChipLabel({ status: "sold_out" })).toBe("Sold out")
    expect(ticketCardChipLabel({})).toBe("On sale")
  })

  it("prefers the catalogue's short chip wording", () => {
    expect(
      ticketCardChipLabel({
        status: "on_sale",
        chipLabel: "Grandstands sold out"
      })
    ).toBe("Grandstands sold out")
  })

  it("ignores blank chip wording", () => {
    expect(ticketCardChipLabel({ status: "on_sale", chipLabel: "   " })).toBe(
      "On sale"
    )
  })
})
