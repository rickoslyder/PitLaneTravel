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
    expect(qatar.checkedOn).toBe("2026-11-29")
    expect(qatar.sellerUrl).toBe("https://tickets.lcsc.qa")
    expect(qatar.sellerName).toBe("Lusail International Circuit ticket shop")
    expect(officialSellerHref(qatar)).toBe("https://tickets.lcsc.qa/")

    const indy = RACE_TICKET_STATUS[INDY_500]
    expect(indy.status).toBe("on_sale")
    expect(indy.checkedOn).toBe("2026-11-29")
    expect(indy.sellerUrl).toBe("https://www.indianapolismotorspeedway.com")
    expect(indy.sellerName).toBe("Indianapolis Motor Speedway")
    expect(officialSellerHref(indy)).toBe(
      "https://www.indianapolismotorspeedway.com/"
    )

    const abuDhabi2027 = RACE_TICKET_STATUS[ABU_DHABI_2027]
    expect(abuDhabi2027.status).toBe("waitlist")
    expect(abuDhabi2027.checkedOn).toBe("2026-11-29")
    expect(abuDhabi2027.sellerUrl).toBe(
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
    )
    expect(abuDhabi2027.sellerName).toBe("Official F1 ticket store")
    expect(officialSellerHref(abuDhabi2027)).toBe(
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
    )

    expect(RACE_TICKET_STATUS[ABU_DHABI_2026].status).toBe("on_sale")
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
