import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  getCircuitTravelContent,
  getCircuitTravelSection,
  type CircuitTravelContent
} from "@/lib/circuit-travel-content"

/*
 * Official sources on the circuit hubs that were thin, and the two Detroit
 * facts that used to say a detail was pending. The hubs must carry the
 * official pages behind their travel copy, and never a reseller or a
 * fan site in their place.
 */

const EXPECTED_MINIMUM_SOURCES: Record<string, number> = {
  "streets-of-detroit": 3,
  "istanbul-park": 3,
  "chang-international-circuit": 3,
  "sao-paulo-street-circuit": 3,
  "streets-of-long-beach": 3,
  "autodromo-internacional-ayrton-senna": 3,
  madring: 3
}

/** Ticket resellers and marketplaces. */
const RESELLER_HOSTS = [
  "stubhub.com",
  "viagogo.com",
  "seatgeek.com",
  "ticketmaster.com",
  "ticketmaster.co.uk",
  "livenation.com",
  "axs.com",
  "ticketsmarter.com",
  "ticketnetwork.com",
  "tixr.com",
  "showclix.com"
]

/**
 * Hosts that look official for these circuits, or turn up next to them in
 * search, but are not the circuit, organiser, series, airport, city or
 * transit authority.
 */
const NON_OFFICIAL_HOSTS = [
  "istanbulpark.com",
  "f1turkiye.com",
  "motogpthailand.com",
  "thaigp.com",
  "reddit.com",
  "wikipedia.org",
  "tripadvisor.com",
  "booking.com",
  "expedia.com",
  "hotels.com",
  "airbnb.com",
  "facebook.com",
  "instagram.com",
  "youtube.com",
  "medium.com",
  "blogspot.com",
  "motorsport.com",
  "autosport.com",
  "crash.net",
  "planetf1.com",
  "gpfans.com",
  "racingnews365.com",
  "speedcafe.com"
]

const DETROIT_SOURCES = [
  "https://www.detroitgp.com/event-info/traffic-updates",
  "https://www.thepeoplemover.com/schedule"
]

function hub(slug: string): CircuitTravelContent {
  return JSON.parse(
    readFileSync(
      path.join(process.cwd(), "content/circuit-hubs", `${slug}.json`),
      "utf8"
    )
  ) as CircuitTravelContent
}

/** Every word of public copy in a hub, sources and image paths left out. */
function publicText(content: CircuitTravelContent): string {
  const strings: string[] = []
  const walk = (value: unknown) => {
    if (typeof value === "string") strings.push(value)
    else if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === "object") {
      for (const [key, entry] of Object.entries(value)) {
        if (key === "sources" || key === "imageSlots" || key === "slug") {
          continue
        }
        walk(entry)
      }
    }
  }
  walk(content)
  return strings.join("\n")
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "")
  } catch {
    return null
  }
}

describe("circuit hub official sources", () => {
  it.each(Object.entries(EXPECTED_MINIMUM_SOURCES))(
    "%s lists at least %i distinct https sources",
    (slug, minimum) => {
      const sources = hub(slug).sources
      const distinct = new Set(sources)
      expect(distinct.size).toBe(sources.length)
      const https = sources.filter(href => /^https:\/\/[^/]+\//.test(href))
      expect(https, slug).toHaveLength(sources.length)
      expect(new Set(https).size, slug).toBeGreaterThanOrEqual(minimum)
    }
  )

  it("cites no reseller or non-official host", () => {
    const blocked = [...RESELLER_HOSTS, ...NON_OFFICIAL_HOSTS]
    for (const slug of Object.keys(EXPECTED_MINIMUM_SOURCES)) {
      for (const href of hub(slug).sources) {
        const host = hostOf(href)
        expect(host, href).not.toBeNull()
        expect(
          blocked.some(name => host === name || host?.endsWith(`.${name}`)),
          `${slug}: ${href}`
        ).toBe(false)
      }
    }
  })

  it("names a blocked host it is asked about, so the list cannot go stale silently", () => {
    for (const sample of [
      "https://www.stubhub.com/",
      "https://f1turkiye.com/",
      "https://istanbulpark.com/en/",
      "https://en.wikipedia.org/wiki/Istanbul_Park"
    ]) {
      const host = hostOf(sample)!
      expect(
        [...RESELLER_HOSTS, ...NON_OFFICIAL_HOSTS].some(
          name => host === name || host.endsWith(`.${name}`)
        ),
        sample
      ).toBe(true)
    }
  })
})

describe("Streets of Detroit race-weekend facts", () => {
  const content = getCircuitTravelContent("streets-of-detroit")!

  it("has no public sentence saying a fact is pending", () => {
    expect(publicText(content)).not.toMatch(/\b(?:is|are) pending\b/)
  })

  it("cites the organiser's traffic notice and the People Mover's schedule", () => {
    for (const href of DETROIT_SOURCES) {
      expect(content.sources).toContain(href)
    }
  })

  it("states the 2026 road closures with the race dates and a check date", () => {
    const card = getCircuitTravelSection(
      "streets-of-detroit",
      "getting-there"
    )?.cards.find(entry => entry.id === "road-closures")
    expect(card?.intro).toMatch(
      /^For the 2026 race, on May 29–31, 2026, .*May 26 .* June 2 and June 4, 2026\. .*2027 plan hasn't been published yet\. Checked December 15, 2026\.$/
    )
    const text = JSON.stringify(card?.items)
    for (const street of [
      "Woodward between Larned and State Street",
      "Cadillac Square",
      "Atwater",
      "Bates",
      "Beaubien",
      "Randolph",
      "St. Antoine",
      "Rivard",
      "Jefferson",
      "M-10",
      "Detroit Windsor Tunnel"
    ]) {
      expect(text).toContain(street)
    }
  })

  it("states the 2026 People Mover hours with the race dates and a check date", () => {
    const card = getCircuitTravelSection(
      "streets-of-detroit",
      "getting-around-on-race-weekend"
    )?.cards.find(entry => entry.id === "detroit-people-mover-free")
    expect(card?.intro).toMatch(
      /^The People Mover is free and accessible\. Get off at Financial District, Millender or Renaissance Center, all inside the venue\. For the 2026 race, on May 29–31, 2026, it ran from 5:00 AM to 12:00 AM on Friday and Saturday and from 5:00 AM to 11:00 PM on Sunday, .*2027 race-weekend hours haven't been published yet\. Checked December 15, 2026\.$/
    )
  })
})
