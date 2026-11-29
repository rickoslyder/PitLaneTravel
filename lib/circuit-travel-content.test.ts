import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { raceAnchor } from "@/components/packages/official-packages"
import { OFFICIAL_PACKAGE_RACES } from "@/data/official-packages"
import {
  applyStoredAirports,
  getCircuitTravelContent,
  getCircuitTravelSection,
  listCircuitTravelContentSlugs,
  parseCircuitTravelContent
} from "@/lib/circuit-travel-content"

const PACKAGE_ANCHORS = new Set(
  OFFICIAL_PACKAGE_RACES.map(race => raceAnchor(race))
)

describe("circuit travel content loader", () => {
  const slugs = listCircuitTravelContentSlugs()

  it("publishes all 45 circuit hubs as structured content, not notes files", () => {
    expect(slugs).toHaveLength(45)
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
      expect(content!.keyFacts.stayAreas.length, slug).toBeGreaterThan(0)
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

  it("keeps only the two approved packages anchors, and they exist on /packages", () => {
    const algarve = getCircuitTravelContent(
      "autodromo-internacional-do-algarve"
    )!
    const shanghai = getCircuitTravelContent("shanghai-international-circuit")!
    expect(algarve.packagesHref).toBe("/packages#portuguese-grand-prix")
    expect(shanghai.packagesHref).toBe("/packages#chinese-grand-prix")
    expect(PACKAGE_ANCHORS.has("portuguese-grand-prix")).toBe(true)
    expect(PACKAGE_ANCHORS.has("chinese-grand-prix")).toBe(true)
    for (const slug of slugs) {
      if (
        slug === "autodromo-internacional-do-algarve" ||
        slug === "shanghai-international-circuit"
      ) {
        continue
      }
      expect(getCircuitTravelContent(slug)!.packagesHref, slug).toBeUndefined()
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

  it("uses the draft Jerez distances and will not take stored figures alongside them", () => {
    const content = getCircuitTravelContent("circuito-de-jerez-angel-nieto")!
    const xry = content.keyFacts.nearestAirports.find(row => row.code === "XRY")
    const svq = content.keyFacts.nearestAirports.find(row => row.code === "SVQ")
    expect(xry?.distance).toBe(
      "about 9 km, around 23 minutes by road in clear traffic"
    )
    expect(xry?.overridesStoredDistance).toBe(true)
    expect(svq?.distance).toBe("about 100 km")
    expect(svq?.overridesStoredDistance).toBe(true)

    const merged = applyStoredAirports(content, [
      { name: "Jerez Airport", code: "XRY", distance: "18 km" },
      { name: "Seville Airport", code: "SVQ", distance: "95 km" }
    ])
    const mergedXry = merged.keyFacts.nearestAirports.find(
      row => row.code === "XRY"
    )
    const mergedSvq = merged.keyFacts.nearestAirports.find(
      row => row.code === "SVQ"
    )
    expect(mergedXry?.distance).toBe(
      "about 9 km, around 23 minutes by road in clear traffic"
    )
    expect(mergedSvq?.distance).toBe("about 100 km")
    const packed = JSON.stringify(merged.keyFacts.nearestAirports)
    expect(packed).not.toMatch(/\b18 km\b/)
    expect(packed).not.toMatch(/\b95 km\b/)
  })

  it("uses the draft Shanghai distances and never shows stored 19 km or 40 km beside them", () => {
    const content = getCircuitTravelContent("shanghai-international-circuit")!
    const sha = content.keyFacts.nearestAirports.find(row => row.code === "SHA")
    const pvg = content.keyFacts.nearestAirports.find(row => row.code === "PVG")
    expect(sha?.distance).toBe("about 20 km")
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
    expect(airports.SHA?.distance).toBe("about 20 km")
    expect(airports.PVG?.distance).toBe("about 70 km")
    expect(airports.WUX?.distance).toBe("77 km")
    expect(airports.NTG?.distance).toBe("85 km")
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

  it("does not keep dropped Le Mans, Detroit or Mugello copy in the content files", () => {
    const leMans = JSON.stringify(
      getCircuitTravelContent("circuit-de-la-sarthe")
    )
    expect(leMans).not.toMatch(/€5/)
    expect(leMans).not.toMatch(/all-night tram/i)
    expect(leMans).not.toMatch(/Tercé/)
    const detroit = JSON.stringify(
      getCircuitTravelContent("streets-of-detroit")
    )
    expect(detroit).not.toMatch(
      /\b\d{1,2}:\d{2}\b.*People Mover|People Mover.*\b\d{1,2}:\d{2}\b/
    )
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
  })

  it("includes Zwickau in the Sachsenring stay areas", () => {
    const sachsenring = getCircuitTravelContent("sachsenring")!
    expect(sachsenring.keyFacts.stayAreas.map(area => area.name)).toEqual([
      "Hohenstein-Ernstthal",
      "Chemnitz",
      "Zwickau"
    ])
    expect(sachsenring.keyFacts.stayAreas[2]?.summary).toMatch(/about 21 km/)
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
})
