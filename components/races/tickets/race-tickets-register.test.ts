import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { buildRaceTickets } from "@/lib/race-tickets-view-model"
import { HowToGetTickets } from "./race-tickets-panels"

describe("a race that is not on sale yet", () => {
  it("leads with an ink register-interest button and no red", () => {
    const tickets = buildRaceTickets({
      race: {
        slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
        name: "Zandvoort E-Prix Race 1",
        date: "2027-06-19T13:00:00.000Z"
      },
      checked: {
        status: "register_interest",
        checkedOn: "2026-12-17",
        sellerUrl: "https://www.fiaformulae.com/en/tickets",
        sellerName: "Official Formula E ticket page"
      }
    })
    const html = renderToStaticMarkup(
      createElement(HowToGetTickets, { tickets, raceName: "Zandvoort E-Prix" })
    )
    expect(html).toMatch(/rg-btn-ink[^>]*>Register interest with /)
    expect(html).not.toContain("rg-btn-cta")
    expect(html).toContain('href="https://www.fiaformulae.com/en/tickets"')
  })

  it("keeps the official waitlist link on a waitlist", () => {
    const tickets = buildRaceTickets({
      race: {
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        name: "Abu Dhabi Grand Prix",
        date: "2027-12-05T13:00:00.000Z"
      },
      checked: {
        status: "waitlist",
        checkedOn: "2026-12-15",
        sellerUrl: "https://ticketing.formula1.com/abu-dhabi/",
        sellerName: "Official F1 ticket store"
      }
    })
    const html = renderToStaticMarkup(
      createElement(HowToGetTickets, { tickets, raceName: "Abu Dhabi" })
    )
    expect(html).toContain("Join official waitlist")
    expect(html).toContain('href="https://ticketing.formula1.com/abu-dhabi/"')
  })
})
