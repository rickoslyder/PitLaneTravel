import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { raceAnchor } from "@/components/packages/official-packages"
import { OFFICIAL_PACKAGE_RACES } from "@/data/official-packages"
import {
  applyStoredAirports,
  capitalizePhrase,
  sortAirportsByDistance,
  getCircuitTravelContent,
  getCircuitTravelSection,
  listCircuitTravelContentSlugs,
  parseCircuitTravelContent
} from "@/lib/circuit-travel-content"

const PACKAGE_ANCHORS = new Set(
  OFFICIAL_PACKAGE_RACES.map(race => raceAnchor(race))
)

const HUBS_WITH_FILLED_AIRPORT_DISTANCES = [
  "madring",
  "adelaide-street-circuit",
  "autodromo-internacional-ayrton-senna",
  "autodromo-oscar-y-juan-galvez",
  "automotodrom-brno",
  "brands-hatch",
  "bugatti-circuit",
  "chang-international-circuit",
  "circuit-de-la-sarthe",
  "circuito-del-jarama",
  "excel-london-circuit",
  "fuji-speedway",
  "kansas-speedway",
  "misano-world-circuit-marco-simoncelli",
  "mobility-resort-motegi",
  "motorland-aragon",
  "nashville-superspeedway",
  "pertamina-mandalika-international-circuit",
  "phillip-island-grand-prix-circuit",
  "sao-paulo-street-circuit",
  "sanya-street-circuit-haitang-bay-circuit",
  "streets-of-arlington",
  "streets-of-detroit",
  "streets-of-washington-temporary-circuit-around-the-national-mall",
  "tempelhof-airport-street-circuit",
  "tokyo-street-circuit",
  "tt-circuit-assen"
]

describe("circuit travel content loader", () => {
  const slugs = listCircuitTravelContentSlugs()

  it("publishes all 72 circuit hubs as structured content, not notes files", () => {
    expect(slugs).toHaveLength(72)
    expect(slugs).toContain("tempelhof-airport-street-circuit")
    expect(slugs).toContain("shanghai-international-circuit")
    expect(slugs).toContain("autodromo-internacional-do-algarve")
    expect(slugs).toContain("kansas-speedway")
  })

  it("returns key facts, the three sections, image slots and https sources for every slug", () => {
    for (const slug of slugs) {
      const content = getCircuitTravelContent(slug)
      expect(content, slug).not.toBeNull()
      expect(content!.sections.map(section => section.id)).toEqual([
        "getting-there",
        "getting-around-on-race-weekend",
        "where-to-stay"
      ])
      const staySection = getCircuitTravelSection(slug, "where-to-stay")
      expect(
        content!.keyFacts.stayAreas.length > 0 ||
          Boolean(staySection?.intro) ||
          (staySection?.cards.length ?? 0) > 0,
        slug
      ).toBe(true)
      expect(content!.keyFacts.nearestAirports.length, slug).toBeGreaterThan(0)
      expect(content!.imageSlots.length, slug).toBeGreaterThan(0)
      expect(content!.sources.every(href => href.startsWith("https://"))).toBe(
        true
      )
      expect(getCircuitTravelSection(slug, "getting-there")?.label).toBe(
        "Getting there"
      )
      expect(
        getCircuitTravelSection(slug, "getting-around-on-race-weekend")?.label
      ).toBe("Getting around on race weekend")
      expect(getCircuitTravelSection(slug, "where-to-stay")?.label).toBe(
        "Where to stay"
      )
    }
  })

  it("returns null for an unknown circuit", () => {
    expect(getCircuitTravelContent("not-a-circuit")).toBeNull()
  })

  it("spells out miles rather than the mi abbreviation in public copy", () => {
    for (const slug of slugs) {
      const content = getCircuitTravelContent(slug)!
      expect(JSON.stringify(content), slug).not.toMatch(/\d\s?mi\b/)
    }
  })

  it("spells out mi in airport notes and section text when the file uses it", () => {
    const sample = readFileSync(
      path.join(
        process.cwd(),
        "content/circuit-hubs/weathertech-raceway-laguna-seca.json"
      ),
      "utf8"
    )
    const withAbbreviation = sample
      .replace(/(\d) miles\b/g, "$1 mi")
      .replace(/(\d) mile\b/g, "$1 mi")
    expect(withAbbreviation).toMatch(/\d mi\b/)
    const content = parseCircuitTravelContent(
      withAbbreviation,
      "weathertech-raceway-laguna-seca.json"
    )
    const text = JSON.stringify(content)
    expect(text).not.toMatch(/\d\s?mi\b/)
    expect(text).toContain("7 miles (11 km)")
    expect(text).toContain("75 miles (121 km)")
    expect(text).toContain("106 miles (171 km)")
    expect(text).toContain("107 miles (172 km)")
    expect(content.slug).toBe("weathertech-raceway-laguna-seca")
  })

  it("only links packages anchors that exist on /packages", () => {
    const hrefs = slugs
      .map(slug => getCircuitTravelContent(slug)!.packagesHref)
      .filter((href): href is string => Boolean(href))
    expect(hrefs.length).toBeGreaterThan(2)
    expect(hrefs).toContain("/packages#portuguese-grand-prix")
    expect(hrefs).toContain("/packages#chinese-grand-prix")
    for (const href of hrefs) {
      const anchor = href.replace("/packages#", "")
      expect(PACKAGE_ANCHORS.has(anchor), href).toBe(true)
    }
  })

  it("keeps Tempelhof bike rules labelled as the previous edition", () => {
    const section = getCircuitTravelSection(
      "tempelhof-airport-street-circuit",
      "getting-around-on-race-weekend"
    )
    const bike = section?.cards.find(card => card.id === "by-bike")
    expect(bike?.intro).toMatch(/previous edition/)
    expect(bike?.intro).toMatch(/2024–25/)
    expect(bike?.body).toMatch(/Check the 2027 rules before you ride/)
  })

  it("uses the official Jerez distances and will not show about 9 km or 100 km beside them", () => {
    const content = getCircuitTravelContent("circuito-de-jerez-angel-nieto")!
    const xry = content.keyFacts.nearestAirports.find(row => row.code === "XRY")
    const svq = content.keyFacts.nearestAirports.find(row => row.code === "SVQ")
    expect(xry?.distance).toBe("18 km")
    expect(xry?.overridesStoredDistance).toBe(true)
    expect(svq?.distance).toBe("95 km")
    expect(svq?.overridesStoredDistance).toBe(true)
    expect(content.sources).toContain(
      "https://secure.worldsbk.com/en/event/JER/2026"
    )

    const merged = applyStoredAirports(content, [
      { name: "Jerez Airport", code: "XRY", distance: "9 km" },
      { name: "Seville Airport", code: "SVQ", distance: "100 km" }
    ])
    const packed = JSON.stringify(merged.keyFacts.nearestAirports)
    expect(packed).toMatch(/\b18 km\b/)
    expect(packed).toMatch(/\b95 km\b/)
    expect(packed).not.toMatch(/about 9 km/)
    expect(packed).not.toMatch(/\b100 km\b/)
  })

  it("uses the official Shanghai Hongqiao distance and never shows stored 19 km or 40 km beside them", () => {
    const content = getCircuitTravelContent("shanghai-international-circuit")!
    const sha = content.keyFacts.nearestAirports.find(row => row.code === "SHA")
    const pvg = content.keyFacts.nearestAirports.find(row => row.code === "PVG")
    expect(sha?.distance).toBe("20 km")
    expect(sha?.overridesStoredDistance).toBe(true)
    expect(pvg?.distance).toBe("about 70 km")
    expect(pvg?.overridesStoredDistance).toBe(true)

    const merged = applyStoredAirports(content, [
      {
        name: "Shanghai Hongqiao International Airport (SHA)",
        code: "SHA",
        distance: "19 km"
      },
      {
        name: "Shanghai Pudong International Airport (PVG)",
        code: "PVG",
        distance: "40 km"
      },
      {
        name: "Sunan Shuofang International Airport (WUX)",
        code: "WUX",
        distance: "77 km"
      },
      {
        name: "Nantong Xingdong Airport (NTG)",
        code: "NTG",
        distance: "85 km"
      }
    ])
    const airports = Object.fromEntries(
      merged.keyFacts.nearestAirports.map(row => [row.code, row])
    )
    expect(airports.SHA?.distance).toBe("12 miles (20 km)")
    expect(airports.PVG?.distance).toBe("about 43 miles (70 km)")
    expect(airports.WUX?.distance).toBe("48 miles (77 km)")
    expect(airports.NTG?.distance).toBe("53 miles (85 km)")
    const packed = JSON.stringify(merged.keyFacts.nearestAirports)
    expect(packed).not.toMatch(/\b19 km\b/)
    expect(packed).not.toMatch(/\b40 km\b/)
  })

  it("keeps a live Reus row for MotorLand Aragón when the draft omitted it", () => {
    const content = getCircuitTravelContent("motorland-aragon")!
    expect(
      content.keyFacts.nearestAirports.some(row => row.code === "REU")
    ).toBe(false)
    const merged = applyStoredAirports(content, [
      { name: "Zaragoza Airport", code: "ZAZ", distance: null },
      { name: "Reus Airport", code: "REU", distance: null }
    ])
    const reus = merged.keyFacts.nearestAirports.find(row => row.code === "REU")
    expect(reus?.name).toMatch(/Reus/)
    expect(reus?.distanceSource).toBe("stored")
  })

  it("does not keep dropped Le Mans or Mugello copy, and dates the Detroit People Mover hours", () => {
    const leMans = JSON.stringify(
      getCircuitTravelContent("circuit-de-la-sarthe")
    )
    expect(leMans).not.toMatch(/€5/)
    expect(leMans).not.toMatch(/all-night tram/i)
    expect(leMans).not.toMatch(/Tercé/)
    // The People Mover's race-weekend hours may be published only as a dated
    // fact from the 2026 race, never as an undated timetable.
    const detroitAround = getCircuitTravelSection(
      "streets-of-detroit",
      "getting-around-on-race-weekend"
    )
    const peopleMover = detroitAround?.cards.find(
      card => card.id === "detroit-people-mover-free"
    )
    expect(peopleMover?.intro).toMatch(
      /^The People Mover is free and accessible\. .*For the 2026 race, on May 29–31, 2026, it ran from 5:00 AM .*The 2027 race-weekend hours haven't been published yet\. Checked December 15, 2026\.$/
    )
    expect(JSON.stringify(detroitAround)).not.toMatch(/\b(?:is|are) pending\b/)
    const mugello = JSON.stringify(
      getCircuitTravelContent("autodromo-internazionale-del-mugello")
    )
    expect(mugello).not.toMatch(/shuttle/i)
  })

  it("lists Kansas Speedway without a packages link, round number or companion series", () => {
    const kansas = getCircuitTravelContent("kansas-speedway")!
    expect(kansas.packagesHref).toBeUndefined()
    const text = JSON.stringify(kansas)
    expect(text).not.toMatch(/\/packages/)
    expect(text).not.toMatch(/\bRound \d/)
    expect(
      kansas.keyFacts.nearestAirports.some(airport => airport.code === "MCI")
    ).toBe(true)
    expect(kansas.keyFacts.stayAreas.map(area => area.name)).toEqual([
      "Village West and Legends (Kansas City, KS)",
      "Downtown Kansas City, Kansas",
      "Downtown Kansas City, Missouri (Power & Light)"
    ])
    const mci = kansas.keyFacts.nearestAirports.find(row => row.code === "MCI")
    expect(mci?.distance).toBe("about 37.4 km")
    expect(mci?.distanceSource).toBe("editorial")
    expect(mci?.overridesStoredDistance).toBe(true)
    const merged = applyStoredAirports(kansas, [
      { name: "Kansas City International", code: "MCI", distance: "99 km" }
    ])
    const mergedMci = merged.keyFacts.nearestAirports.find(
      row => row.code === "MCI"
    )
    expect(mergedMci?.distance).toBe("about 23 miles (37.4 km)")
    expect(JSON.stringify(merged.keyFacts.nearestAirports)).not.toMatch(
      /\b99 km\b/
    )
  })

  it("gives the hubs that had no airport distance a sourced nearest airport", () => {
    for (const slug of HUBS_WITH_FILLED_AIRPORT_DISTANCES) {
      const airports = getCircuitTravelContent(slug)!.keyFacts.nearestAirports
      const nearest = airports[0]
      expect(nearest?.distance, slug).toMatch(/\d\s?km/)
      expect(nearest?.distanceSource, slug).toMatch(/^(editorial|official)$/)
      expect(nearest?.overridesStoredDistance, slug).toBe(true)
      for (const airport of airports.slice(1)) {
        const noFigure =
          (slug === "pertamina-mandalika-international-circuit" &&
            airport.code === "DPS") ||
          ((slug === "bugatti-circuit" || slug === "circuit-de-la-sarthe") &&
            airport.code == null)
        if (noFigure) {
          expect(airport.distance, `${slug} ${airport.name}`).toBeNull()
          expect(airport.distanceSource).toBe("pending")
          continue
        }
        expect(airport.distance, `${slug} ${airport.code}`).toMatch(/\d\s?km/)
        expect(airport.distanceSource, `${slug} ${airport.code}`).toMatch(
          /^(editorial|official)$/
        )
      }
    }
    const mandalika = getCircuitTravelContent(
      "pertamina-mandalika-international-circuit"
    )!
    expect(mandalika.keyFacts.nearestAirports[0]).toMatchObject({
      code: "LOP",
      distance: "about 17–20 km, about 25–30 minutes",
      distanceSource: "official"
    })
    expect(mandalika.sources).toContain(
      "https://injourney.id/media-publication/article/bandara-lombok-lokasi-fasilitas-dan-akses-ke-mandalika"
    )
  })

  it("puts miles first, kilometres in brackets, in the Misano and ExCeL London hubs", () => {
    for (const slug of [
      "misano-world-circuit-marco-simoncelli",
      "excel-london-circuit"
    ]) {
      const rendered = applyStoredAirports(getCircuitTravelContent(slug)!, [])
      const copy = JSON.stringify({
        keyFacts: rendered.keyFacts,
        sections: rendered.sections
      })
      // Kilometres appear only in brackets after the miles.
      const withoutBracketed = copy.replace(
        /\((?:about\s+)?\d[\d.,]*(?:[\u2013-]\d[\d.,]*)?\s?km\)/gi,
        ""
      )
      expect(withoutBracketed, slug).not.toMatch(/\d\s?km\b/i)
    }
  })

  it("includes Zwickau in the Sachsenring stay areas", () => {
    const sachsenring = getCircuitTravelContent("sachsenring")!
    expect(sachsenring.keyFacts.stayAreas.map(area => area.name)).toEqual([
      "Hohenstein-Ernstthal",
      "Chemnitz",
      "Zwickau"
    ])
    expect(sachsenring.keyFacts.stayAreas[2]?.summary).toMatch(
      /south-west, with hotels on the accommodation list from Fahrsicherheitszentrum Sachsenring/
    )
    expect(sachsenring.keyFacts.stayAreas[2]?.summary).not.toMatch(/\d+\s*km/)
    expect(sachsenring.sources).toContain(
      "https://www.sachsenring.de/sachsenring-inside/der-sachsenring/pensionen-hotels/"
    )
  })
})

describe("parseCircuitTravelContent", () => {
  it("rejects a slug that does not match the filename", () => {
    const sample = readFileSync(
      path.join(process.cwd(), "content/circuit-hubs/sachsenring.json"),
      "utf8"
    )
    const tweaked = sample.replace('"slug": "sachsenring"', '"slug": "other"')
    expect(() =>
      parseCircuitTravelContent(tweaked, "sachsenring.json")
    ).toThrow(/slug does not match/)
  })

  it("sorts airports by kilometre distance and leaves unmeasured rows last", () => {
    const sorted = sortAirportsByDistance([
      { code: "SIN", distance: "about 21 km" },
      { code: "XSP", distance: "14 km" },
      { code: "ZZZ", distance: null },
      { code: "CBG", distance: "82 km" }
    ])
    expect(sorted.map(row => row.code)).toEqual(["XSP", "SIN", "CBG", "ZZZ"])
  })

  it("capitalises a lowercase airport note without changing the rest", () => {
    expect(capitalizePhrase("by hire car.")).toBe("By hire car.")
    expect(capitalizePhrase("Hire a car.")).toBe("Hire a car.")
  })
})

describe("Indianapolis circuit hub airport and stay cards", () => {
  for (const slug of [
    "indianapolis-motor-speedway-road-course",
    "indianapolis-motor-speedway"
  ]) {
    it(slug + " shows the speedway's airport distances in km and miles", () => {
      const content = applyStoredAirports(getCircuitTravelContent(slug)!, [])
      const airports = content.keyFacts.nearestAirports
      expect(airports.find(row => row.code === "IND")?.distance).toBe(
        "about 13 miles (21.6 km)"
      )
      expect(airports.find(row => row.code === "ORD")?.distance).toBe(
        "about 200 miles (322.6 km)"
      )
      const card = getCircuitTravelSection(slug, "getting-there")!.cards.find(
        entry => entry.kind === "airports"
      )!
      const text = JSON.stringify(card.items)
      expect(text).toContain("13 miles (21.6 km)")
      expect(text).toContain("200 miles (322.6 km)")
    })

    it(slug + " lists Near the airport with the other stay areas", () => {
      const content = getCircuitTravelContent(slug)!
      expect(content.keyFacts.stayAreas.map(area => area.name)).toContain(
        "Near the airport"
      )
      const stay = getCircuitTravelSection(slug, "where-to-stay")!
      expect(stay.cards.map(card => card.title)).toContain("Near the airport")
    })
  }
})
