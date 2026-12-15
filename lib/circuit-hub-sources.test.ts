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
  madring: 3,
  "misano-world-circuit-marco-simoncelli": 5,
  "excel-london-circuit": 5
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

const MISANO_SOURCES = [
  "https://www.misanocircuit.com/faq",
  "https://www.misanocircuit.com/where-are-we",
  "https://www.misanocircuit.com/events/grand-prix-of-san-marino-and-the-rimini-riviera-2027",
  "https://www.misanocircuit.com/hotels",
  "https://www.rfi.it/it/stazioni/misano-adriatico.html",
  "https://www.startromagna.it/servizi/metromare/",
  "https://riminiairport.com/en/getting-to-rimini-airport/",
  "https://www.bologna-airport.it/da-e-per-l-aeroporto/trasporti-da-e-per-l-aeroporto/treno-per-il-centro-citta/?idC=62594"
]

const EXCEL_SOURCES = [
  "https://www.excel.london/visitor/getting-here",
  "https://www.excel.london/visitor/getting-here/public-transport",
  "https://www.excel.london/visitor/getting-here/parking-and-taxis",
  "https://www.fiaformulae.com/en/great-britain",
  "https://tfl.gov.uk/help-with-travel/ways-to-travel/london-airports",
  "https://tfl.gov.uk/elizabeth-line/route/elizabeth/",
  "https://tfl.gov.uk/how-to-pay/pay-as-you-go/fare-capping"
]

/** Says a detail is unpublished without the old placeholder wording. */
const PLACEHOLDER_PHRASES =
  /\b(?:is|are) pending\b|\bTBC\b|\bto be confirmed\b|coming soon|\bTODO\b/i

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

/** Words of public copy in one travel section, ids left out. */
function sectionWords(content: CircuitTravelContent, id: string): number {
  const section = content.sections.find(entry => entry.id === id)
  if (!section) return 0
  const strings: string[] = []
  const walk = (value: unknown, key?: string) => {
    if (typeof value === "string") {
      if (key !== "id" && key !== "kind") strings.push(value)
    } else if (Array.isArray(value)) {
      value.forEach(item => walk(item))
    } else if (value && typeof value === "object") {
      for (const [name, entry] of Object.entries(value)) walk(entry, name)
    }
  }
  walk({ intro: section.intro, notice: section.notice, cards: section.cards })
  return strings
    .join(" ")
    .split(/\s+/)
    .filter(word => /[A-Za-z0-9]/.test(word)).length
}

describe("Misano World Circuit official sources and travel copy", () => {
  const slug = "misano-world-circuit-marco-simoncelli"
  const content = getCircuitTravelContent(slug)!

  it("cites the circuit, the station operator, the bus operator and both airports", () => {
    for (const href of MISANO_SOURCES) {
      expect(content.sources, href).toContain(href)
    }
  })

  it("has no public sentence saying a detail is pending or to be confirmed", () => {
    expect(publicText(content)).not.toMatch(PLACEHOLDER_PHRASES)
  })

  it("states the 2027 gate times with the race dates and a check date", () => {
    const card = getCircuitTravelSection(
      slug,
      "getting-around-on-race-weekend"
    )?.cards.find(entry => entry.id === "gates-and-opening-times")
    expect(card?.intro).toMatch(
      /^For the 2027 Grand Prix, on September 10–12, 2027, the circuit's conditions of entry open the gates at 7:00 AM on Friday and Saturday and at 6:30 AM on Sunday, and require everyone to leave by 7:30 PM each day\. /
    )
    const text = JSON.stringify(card?.items)
    for (const phrase of [
      "up to two times",
      "No camping or overnight stays",
      "no drones",
      "Brutapela",
      "Centrale",
      "Misanino",
      "Prato 1 and Prato 2",
      "gates B, D, G, H1, J1, L1, S1, V6, X3 and Y5"
    ]) {
      expect(text).toContain(phrase)
    }
  })

  it("carries the rail, bus and airport facts the operators publish", () => {
    const gettingThere = JSON.stringify(
      getCircuitTravelSection(slug, "getting-there")
    )
    for (const phrase of [
      "Cattolica",
      "every 7 to 15 minutes",
      "5:40 AM to 12:00 AM",
      "two tracks",
      "lines 55, 61 and 172",
      "about 23 minutes end to end",
      "€2.00",
      "€35 for 3 days or €70 for 7 days"
    ]) {
      expect(gettingThere).toContain(phrase)
    }
  })

  it("has at least 350 words in each of Getting there and Getting around", () => {
    expect(sectionWords(content, "getting-there")).toBeGreaterThanOrEqual(350)
    expect(
      sectionWords(content, "getting-around-on-race-weekend")
    ).toBeGreaterThanOrEqual(350)
  })

  it("lists the partner-hotel towns as stay areas", () => {
    expect(content.keyFacts.stayAreas.map(area => area.name)).toEqual([
      "Misano Adriatico",
      "Cattolica",
      "Riccione",
      "Rimini"
    ])
  })
})

describe("ExCeL London Circuit official sources and travel copy", () => {
  const slug = "excel-london-circuit"
  const content = getCircuitTravelContent(slug)!

  it("cites the venue, TfL and Formula E", () => {
    for (const href of EXCEL_SOURCES) {
      expect(content.sources, href).toContain(href)
    }
  })

  it("has no public sentence saying a detail is pending or to be confirmed", () => {
    expect(publicText(content)).not.toMatch(PLACEHOLDER_PHRASES)
  })

  it("keeps the Brands Hatch note as plain text with the hub link beside it", () => {
    const notice = getCircuitTravelSection(slug, "getting-there")?.notice
    expect(notice?.body).toBe(
      "the London E-Prix leaves ExCeL after the 2025–26 season. Formula E's 2027 calendar puts both London rounds at Brands Hatch on May 29–30, 2027."
    )
    expect(notice?.href).toBe("/circuits/brands-hatch")
    expect(notice?.hrefLabel).toBe("Brands Hatch")
    // The notice prints as plain text, so a markdown link would show as typed.
    expect(publicText(content)).not.toMatch(/\]\(\/circuits\//)
  })

  it("states the venue's car park rules and TfL's airport times and caps", () => {
    const gettingThere = JSON.stringify(
      getCircuitTravelSection(slug, "getting-there")
    )
    for (const phrase of [
      "only via the A13",
      "E16 1FR",
      "pre-book",
      "£50.00 a day",
      "2 metres",
      "every 10 minutes",
      "45 minutes",
      "three stops from Custom House",
      "Zone 1 only",
      "£8.90",
      "£10.50",
      "£5.55"
    ]) {
      expect(gettingThere).toContain(phrase)
    }
  })

  it("has at least 450 words in Getting there and 250 in Getting around", () => {
    expect(sectionWords(content, "getting-there")).toBeGreaterThanOrEqual(450)
    expect(
      sectionWords(content, "getting-around-on-race-weekend")
    ).toBeGreaterThanOrEqual(250)
  })

  it("keeps Canary Wharf one Elizabeth line stop from Custom House", () => {
    const wharf = content.keyFacts.stayAreas.find(
      area => area.name === "Canary Wharf"
    )
    expect(wharf?.summary).toMatch(/^One Elizabeth line stop from Custom House/)
    const card = getCircuitTravelSection(slug, "where-to-stay")?.cards.find(
      entry => entry.id === "canary-wharf"
    )
    expect(card?.body).toMatch(/^One Elizabeth line stop from Custom House/)
  })
})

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
