import { describe, expect, it } from "vitest"
import { ATTRACTION_DETAIL_FILES } from "@/content/attraction-details"
import {
  attractionDetailsFor,
  formatTransit,
  normalizeAttractionDetail,
  withAttractionDetails
} from "./attraction-details"

const SHANGHAI = "Shanghai International Circuit"

describe("formatTransit", () => {
  it("joins the station and its lines", () => {
    expect(
      formatTransit({
        station: "East Nanjing Road Station",
        lines: ["2", "10"]
      })
    ).toBe("East Nanjing Road Station (Lines 2 and 10)")
    expect(
      formatTransit({ station: "Disney Resort Station", lines: ["11"] })
    ).toBe("Disney Resort Station (Line 11)")
    expect(
      formatTransit({
        station: "People's Square Station",
        lines: ["1", "2", "8"]
      })
    ).toBe("People's Square Station (Lines 1, 2 and 8)")
  })

  it("lists several stations with their own lines", () => {
    expect(
      formatTransit([
        { station: "East Nanjing Road Station", lines: ["2", "10"] },
        { station: "People's Square Station", lines: ["1", "2", "8"] }
      ])
    ).toBe(
      "East Nanjing Road Station (Lines 2 and 10) or People's Square Station (Lines 1, 2 and 8)"
    )
    expect(
      formatTransit([{ station: "Disney Resort Station", lines: ["11"] }])
    ).toBe("Disney Resort Station (Line 11)")
  })

  it("does not invent a station when none is published", () => {
    expect(formatTransit({ station: null, lines: ["9"] })).toBe("Metro Line 9")
    expect(formatTransit({ station: null, lines: [] })).toBeUndefined()
    expect(formatTransit(null)).toBeUndefined()
  })
})

describe("normalizeAttractionDetail", () => {
  it("returns null when there is nothing to show", () => {
    expect(normalizeAttractionDetail(null)).toBeNull()
    expect(
      normalizeAttractionDetail({ address: "  ", hours_and_tickets: "" })
    ).toBeNull()
  })

  it("keeps only the fields that exist", () => {
    expect(normalizeAttractionDetail({ address: "No. 1 Test Road" })).toEqual({
      address: "No. 1 Test Road"
    })
  })

  it("drops sources that are not absolute https links", () => {
    expect(
      normalizeAttractionDetail({
        address: "A",
        sources: [{ label: "Insecure", url: "http://example.com/page" }]
      })
    ).toEqual({ address: "A" })
    expect(
      normalizeAttractionDetail({
        address: "A",
        sources: [{ label: "Relative", url: "/page" }]
      })
    ).toEqual({ address: "A" })
  })

  it("keeps every https source and what it covers", () => {
    expect(
      normalizeAttractionDetail({
        address: "A",
        sources: [
          { label: "One", url: "https://example.gov/one", covers: "address" },
          { label: "Two", url: "https://example.gov/two" },
          { label: "Bad", url: "http://example.gov/three" }
        ]
      })
    ).toEqual({
      address: "A",
      sources: [
        { label: "One", url: "https://example.gov/one", covers: "address" },
        { label: "Two", url: "https://example.gov/two" }
      ]
    })
  })
})

describe("withAttractionDetails", () => {
  it("adds details only to rows that have an entry", () => {
    const rows = [
      { id: "febde1b7-d681-4f85-a5e6-7469256a71bb", name: "The Bund" },
      { id: "not-curated", name: "Somewhere else" }
    ]
    const out = withAttractionDetails(SHANGHAI, rows)
    expect(out[0].details?.address).toBe(
      "East Zhongshan No. 1 Road, Huangpu District"
    )
    expect(out[1]).toEqual(rows[1])
    expect("details" in out[1]).toBe(false)
  })

  it("leaves every row alone for another circuit or a missing circuit", () => {
    const rows = [{ id: "febde1b7-d681-4f85-a5e6-7469256a71bb" }]
    expect(withAttractionDetails("Silverstone Circuit", rows)).toEqual(rows)
    expect(withAttractionDetails(null, rows)).toEqual(rows)
    expect(withAttractionDetails(SHANGHAI, null)).toEqual([])
  })
})

describe("Shanghai details file", () => {
  const file = ATTRACTION_DETAIL_FILES["shanghai-international-circuit"]
  const entries = Object.entries(file.attractions)

  it("covers the nine curated attractions", () => {
    expect(file.circuit_slug).toBe("shanghai-international-circuit")
    expect(entries).toHaveLength(9)
  })

  it("has an address, a metro line and https sources for each one", () => {
    for (const [id, entry] of entries) {
      const details = attractionDetailsFor(SHANGHAI, id)
      expect(details?.address, entry.name).toBeTruthy()
      expect(details?.transit, entry.name).toBeTruthy()
      expect(details?.sources?.length, entry.name).toBeGreaterThan(0)
      for (const source of details?.sources ?? []) {
        expect(source.url.startsWith("https://"), entry.name).toBe(true)
      }
    }
  })

  it("cites a page for the address and for the metro on every card", () => {
    for (const [id, entry] of entries) {
      const covers = (attractionDetailsFor(SHANGHAI, id)?.sources ?? [])
        .map(source => source.covers ?? "")
        .join(" | ")
      expect(covers, entry.name).toMatch(/address/i)
      expect(covers, entry.name).toMatch(/metro|station/i)
    }
  })

  it("names the Nanjing Road metro stop", () => {
    const id = Object.entries(file.attractions).find(
      ([, entry]) => entry.name === "Nanjing Road Pedestrian Street"
    )![0]
    expect(attractionDetailsFor(SHANGHAI, id)?.transit).toBe(
      "East Nanjing Road Station (Lines 2 and 10)"
    )
  })

  it("cites both Shanghai Museum pages and the 8 May 2026 ticket guide", () => {
    const id = Object.entries(file.attractions).find(([, entry]) =>
      entry.name?.startsWith("Shanghai Museum")
    )![0]
    const urls = (attractionDetailsFor(SHANGHAI, id)?.sources ?? []).map(
      source => source.url
    )
    expect(urls).toContain(
      "https://www.shanghaimuseum.net/mu/frontend/pg/en/service/visit-people"
    )
    expect(urls).toContain(
      "https://www.shanghaimuseum.net/mu/frontend/pg/article/id/I00005037"
    )
    expect(urls).toContain(
      "https://www.shanghaimuseum.net/mu/frontend/pg/en/service/visit-east"
    )
  })

  it("shows hours only where an official page states them", () => {
    const withHours = entries
      .filter(([id]) => attractionDetailsFor(SHANGHAI, id)?.hoursAndTickets)
      .map(([, entry]) => entry.name)
      .sort()
    expect(withHours).toEqual([
      "Nanjing Road Pedestrian Street",
      "Shanghai Disney Resort",
      "Shanghai Museum (People's Square)",
      "Tianzifang",
      "Yu Garden",
      "Zhujiajiao Ancient Town"
    ])
  })

  it("states no opening time or price for Disney, and none for the three with no official hours", () => {
    const byName = Object.fromEntries(
      entries.map(([id, entry]) => [
        entry.name,
        attractionDetailsFor(SHANGHAI, id)
      ])
    )
    const disney = byName["Shanghai Disney Resort"]?.hoursAndTickets ?? ""
    expect(disney).toContain("ticket prices vary by date")
    expect(byName["Yu Garden"]?.hoursAndTickets).toContain("上海豫园")
    expect(disney).toContain("December 23, 2024")
    expect(disney).toContain("ages 3\u201311 inclusive")
    expect(disney).not.toMatch(/\d{1,2}[:.]\d{2}|\byuan\b|\u00a5|RMB/i)
    for (const name of ["The Bund", "Oriental Pearl Tower", "Jing'an Temple"]) {
      expect(byName[name]?.hoursAndTickets, name).toBeUndefined()
    }
  })

  it("carries no derived distances, routes or internal wording", () => {
    const text = JSON.stringify(file)
    expect(text).not.toMatch(
      /straight_line|metro_route|derived|could-not-verify/i
    )
    expect(text).not.toMatch(
      /Scout|Grawk|Grok|Writer|Studio|\/workspace|\bAD\d+\b/
    )
    expect(text).not.toContain("Chinese Grand Prix weekend")
  })
})
