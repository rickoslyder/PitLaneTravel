import { describe, expect, it } from "vitest"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { raceKeyFacts } from "@/lib/race-key-facts"
import {
  officialSellerHref,
  officialTicketStatusEntry,
  publicTicketListingState,
  raceHasTicketSource,
  showTicketsNotListedNote
} from "@/lib/public-ticket-status"
import type { RaceWithDetails } from "@/types/race"

const NOW = new Date("2026-11-28T12:00:00.000Z")

const ON_SALE_FE = "mexico-city-e-prix-2027-formula-e-2027"
const REGISTER_FE = "sanya-e-prix-2027-formula-e-2027"
const ON_SALE_F1 = "bahrain-grand-prix-2027-f1-2027"
const UNKNOWN = "plt-e2e-synthetic-grand-prix"
const QATAR_MOTOGP = "grand-prix-of-qatar-2027-motogp-2027"
const INDY_500 = "111th-running-of-the-indianapolis-500-2027-indycar-2027"
const ABU_DHABI_2027 = "abu-dhabi-grand-prix-2027-f1-2027"
const ABU_DHABI_2026 = "abu-dhabi-grand-prix-2026-f1-2026"

function race(overrides: Partial<RaceWithDetails> = {}): RaceWithDetails {
  return {
    id: "race-1",
    circuit_id: "circuit-1",
    name: "Example Grand Prix",
    date: "2027-03-05T00:00:00.000Z",
    season: 2027,
    round: 1,
    country: "Exampleland",
    description: null,
    weekend_start: "2027-03-05T00:00:00.000Z",
    weekend_end: "2027-03-07T00:00:00.000Z",
    status: "upcoming",
    slug: ON_SALE_FE,
    is_sprint_weekend: false,
    supporting_series: [],
    openf1_meeting_key: null,
    openf1_session_key: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    circuit: {
      id: "circuit-1",
      name: "Example Circuit",
      location: "Example City",
      country: "Exampleland",
      latitude: 0,
      longitude: 0,
      image_url: null,
      track_map_url: null,
      openf1_key: null,
      openf1_short_name: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
      timezone_id: "UTC",
      timezone_name: "UTC",
      website_url: null
    },
    ...overrides
  }
}

describe("public ticket status helper", () => {
  it("treats an official seller link as a ticket source even without rows", () => {
    expect(raceHasTicketSource({ hasListings: false, slug: ON_SALE_FE })).toBe(
      true
    )
    expect(
      showTicketsNotListedNote({ hasListings: false, slug: ON_SALE_FE })
    ).toBe(false)
    expect(
      publicTicketListingState({ hasListings: false, slug: ON_SALE_FE })
    ).toBe("listed")
    expect(raceKeyFacts(race({ slug: ON_SALE_FE }), NOW).ticket?.label).toBe(
      "On sale"
    )
  })

  it("keeps register-interest races off the Find tickets CTA, without the empty note", () => {
    expect(raceHasTicketSource({ hasListings: false, slug: REGISTER_FE })).toBe(
      true
    )
    expect(
      showTicketsNotListedNote({ hasListings: false, slug: REGISTER_FE })
    ).toBe(false)
    expect(
      publicTicketListingState({ hasListings: false, slug: REGISTER_FE })
    ).toBe("empty")
    expect(raceKeyFacts(race({ slug: REGISTER_FE }), NOW).ticket?.label).toBe(
      "Register interest (not on general sale yet)"
    )
  })

  it("uses ticket rows as a source when the catalogue has no entry", () => {
    expect(raceHasTicketSource({ hasListings: true, slug: UNKNOWN })).toBe(true)
    expect(showTicketsNotListedNote({ hasListings: true, slug: UNKNOWN })).toBe(
      false
    )
    expect(publicTicketListingState({ hasListings: true, slug: UNKNOWN })).toBe(
      "listed"
    )
    expect(raceKeyFacts(race({ slug: UNKNOWN }), NOW).ticket).toBeNull()
  })

  it("shows the empty note only when there are no rows and no official link", () => {
    expect(raceHasTicketSource({ hasListings: false, slug: UNKNOWN })).toBe(
      false
    )
    expect(
      showTicketsNotListedNote({ hasListings: false, slug: UNKNOWN })
    ).toBe(true)
    expect(
      publicTicketListingState({ hasListings: false, slug: UNKNOWN })
    ).toBe("empty")
    expect(raceKeyFacts(race({ slug: UNKNOWN }), NOW).ticket).toBeNull()
  })

  it("hides the empty note on a finished race even if a catalogue entry exists", () => {
    expect(
      showTicketsNotListedNote({
        hasListings: false,
        slug: ON_SALE_F1,
        finished: true
      })
    ).toBe(false)
  })

  it("rejects unsafe catalogue URLs", () => {
    expect(
      officialSellerHref({
        status: "on_sale",
        checkedOn: "2026-11-28",
        sellerUrl: "/api/redirect/secret",
        sellerName: "Example"
      })
    ).toBeNull()
    expect(
      officialSellerHref({
        status: "on_sale",
        checkedOn: "2026-11-28",
        sellerUrl: "javascript:alert(1)",
        sellerName: "Example"
      })
    ).toBeNull()
    expect(officialSellerHref(officialTicketStatusEntry(ON_SALE_F1))).toMatch(
      /^https:\/\/ticketing\.formula1\.com\/bahrain\//
    )
  })

  it("points the Qatar MotoGP, Indianapolis 500 and Abu Dhabi rows at the current sellers", () => {
    const qatar = RACE_TICKET_STATUS[QATAR_MOTOGP]
    expect(qatar.status).toBe("on_sale")
    expect(qatar.checkedOn).toBe("2026-12-15")
    expect(qatar.sellerUrl).toBe("https://tickets.lcsc.qa")
    expect(qatar.sellerName).toBe("Lusail International Circuit ticket shop")
    expect(officialSellerHref(qatar)).toBe("https://tickets.lcsc.qa/")

    const indy = RACE_TICKET_STATUS[INDY_500]
    expect(indy.status).toBe("on_sale")
    expect(indy.checkedOn).toBe("2026-12-07")
    expect(indy.sellerUrl).toBe("https://www.indianapolismotorspeedway.com")
    expect(indy.sellerName).toBe("Indianapolis Motor Speedway")
    expect(officialSellerHref(indy)).toBe(
      "https://www.indianapolismotorspeedway.com/"
    )

    const abuDhabi2027 = RACE_TICKET_STATUS[ABU_DHABI_2027]
    expect(abuDhabi2027.status).toBe("waitlist")
    expect(abuDhabi2027.checkedOn).toBe("2026-12-15")
    expect(abuDhabi2027.sellerUrl).toBe(
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
    )
    expect(abuDhabi2027.sellerName).toBe("Official F1 ticket store")
    expect(officialSellerHref(abuDhabi2027)).toBe(
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
    )

    expect(RACE_TICKET_STATUS[ABU_DHABI_2026].status).toBe("on_sale")
  })

  it("reads the Portuguese Grand Prix as sold out, with the circuit's page as the seller", () => {
    const slug = "portuguese-grand-prix-2027-f1-2027"
    const entry = RACE_TICKET_STATUS[slug]
    expect(entry.status).toBe("sold_out")
    expect(entry.checkedOn).toBe("2026-12-16")
    expect(officialSellerHref(entry)).toBe(
      "https://portugalf1gp.com/en/events/formula1-portuguese-grand-prix-2027"
    )
    expect(publicTicketListingState({ hasListings: false, slug })).toBe("empty")
    const ticket = raceKeyFacts(race({ slug }), NOW).ticket
    expect(ticket?.label).toContain(
      "Sold out (phase 2: grandstands and general admission)"
    )
    expect(ticket?.label).toContain("Phase 3 goes on sale in February 2027")
    expect(ticket?.checkedOnLabel).toBe("checked December 16, 2026")
    expect(ticket?.sellerName).toBe("Autódromo Internacional do Algarve")
  })

  it("keeps Key facts and the hero note in agreement for every catalogue slug", () => {
    for (const slug of Object.keys(RACE_TICKET_STATUS)) {
      const facts = raceKeyFacts(race({ slug }), NOW)
      const showNote = showTicketsNotListedNote({ hasListings: false, slug })
      if (facts.ticket) {
        expect(showNote, slug).toBe(false)
        expect(officialSellerHref(officialTicketStatusEntry(slug))).toBe(
          facts.ticket.sellerUrl
        )
      }
      if (showNote) {
        expect(facts.ticket, slug).toBeNull()
      }
    }
  })
})

const INDY_2027_ON_SALE = [
  "grand-prix-of-long-beach-2027-indycar-2027",
  "indy-grand-prix-at-barber-2027-indycar-2027",
  "grand-prix-of-barcelona-2027-indycar-2027",
  "indy-at-mid-ohio-2027-indycar-2027",
  "indycar-at-kansas-speedway-2027-indycar-2027",
  "indycar-at-phoenix-2027-indycar-2027",
  "grand-prix-of-arlington-2027-indycar-2027",
  "grand-prix-at-road-america-2027-indycar-2027",
  "indy-at-world-wide-technology-raceway-2027-indycar-2027",
  "sonsio-grand-prix-2027-indycar-2027",
  "grand-prix-of-monterey-2027-indycar-2027"
]

const INDY_2027_REGISTER_INTEREST = ["detroit-grand-prix-2027-indycar-2027"]

const INDY_2027_COMING_SOON = [
  "indy-at-markham-2027-indycar-2027",
  "grand-prix-of-portland-2027-indycar-2027"
]

const INDY_2027_MILWAUKEE = [
  "milwaukee-mile-race-1-2027-indycar-2027",
  "milwaukee-mile-race-2-2027-indycar-2027"
]

describe("2027 IndyCar ticket rows", () => {
  it("lists every on-sale race with a usable seller link and today's check date", () => {
    for (const slug of INDY_2027_ON_SALE) {
      const entry = RACE_TICKET_STATUS[slug]
      expect(entry, slug).toBeDefined()
      expect(entry.status).toBe("on_sale")
      expect(entry.checkedOn).toBe("2026-12-07")
      expect(officialSellerHref(entry), slug).not.toBeNull()
      expect(publicTicketListingState({ hasListings: false, slug })).toBe(
        "listed"
      )
    }
  })

  it("keeps register-interest and coming-soon races off the Find tickets CTA without the empty note", () => {
    for (const slug of INDY_2027_REGISTER_INTEREST) {
      expect(RACE_TICKET_STATUS[slug].status).toBe("register_interest")
      expect(RACE_TICKET_STATUS[slug].checkedOn).toBe("2026-12-13")
      expect(publicTicketListingState({ hasListings: false, slug })).toBe(
        "empty"
      )
      expect(showTicketsNotListedNote({ hasListings: false, slug })).toBe(false)
    }
    for (const slug of [...INDY_2027_COMING_SOON, ...INDY_2027_MILWAUKEE]) {
      expect(RACE_TICKET_STATUS[slug].status).toBe("coming_soon")
      expect(publicTicketListingState({ hasListings: false, slug })).toBe(
        "empty"
      )
      expect(showTicketsNotListedNote({ hasListings: false, slug })).toBe(false)
    }
    for (const slug of INDY_2027_COMING_SOON) {
      expect(RACE_TICKET_STATUS[slug].checkedOn).toBe("2026-12-15")
    }
  })

  it("reads the correct Key facts labels for the new statuses", () => {
    expect(
      raceKeyFacts(race({ slug: "detroit-grand-prix-2027-indycar-2027" }), NOW)
        .ticket?.label
    ).toBe("Apply now (renewals closed, public sale mid-January 2027)")
    expect(
      raceKeyFacts(race({ slug: "indy-at-markham-2027-indycar-2027" }), NOW)
        .ticket?.label
    ).toBe("Not on sale yet")
  })

  it("records the St. Petersburg single-day on-sale date apart from the general sale", () => {
    const entry =
      RACE_TICKET_STATUS["grand-prix-of-st-petersburg-2027-indycar-2027"]
    expect(entry.status).toBe("on_sale")
    expect(entry.checkedOn).toBe("2026-12-15")
    expect(entry.onSaleDate).toBeUndefined()
    expect(entry.singleDayOnSaleDate).toBe("2027-01-07")
    expect(entry.singleDayOnSaleSourceUrl).toBe(
      "https://www.gpstpete.com/buy-tickets/ticket-options"
    )
  })

  it("dates the two Milwaukee rows with the organiser's renewals page and links it", () => {
    for (const slug of INDY_2027_MILWAUKEE) {
      const entry = RACE_TICKET_STATUS[slug]
      expect(entry.checkedOn, slug).toBe("2026-12-21")
      expect(entry.sellerUrl, slug).toBe(
        "https://wistatefair.com/wsfp/indycar-weekend-ticket-schedule/"
      )
      expect(raceKeyFacts(race({ slug }), NOW).ticket?.label, slug).toBe(
        "Not on sale yet (public sale opens February 19, 2027)"
      )
    }
  })

  it("dates the Indianapolis 500 row with the venue guide's check", () => {
    const indy = RACE_TICKET_STATUS[INDY_500]
    expect(indy.checkedOn).toBe("2026-12-07")
    expect(indy.sellerUrl).toBe("https://www.indianapolismotorspeedway.com")
  })
})
