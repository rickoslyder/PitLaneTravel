import { readFileSync } from "node:fs"
import path from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  DEFAULT_RACE_TAB,
  GENERIC_ITINERARY_NAMES,
  firstVisibleRaceTab,
  isRaceTabVisible,
  isRealItineraryItem,
  itineraryTabHasData,
  replaceRaceTabQuery,
  resolveRaceTab,
  reviewsTabHasData,
  scheduleTabHasData,
  sessionHasRealTime
} from "./race-tab-visibility"

describe("schedule tab data", () => {
  it("requires at least one session with a real clock time", () => {
    expect(scheduleTabHasData(undefined)).toBe(false)
    expect(scheduleTabHasData([])).toBe(false)
    expect(
      scheduleTabHasData([
        { startTime: null },
        { start_time: "-" },
        { time: "Session times not yet published by the organiser" }
      ])
    ).toBe(false)
    expect(
      sessionHasRealTime({
        // Day labels without a start time are not official times.
        startTime: undefined
      })
    ).toBe(false)

    expect(
      scheduleTabHasData([{ startTime: new Date("2027-07-02T13:30:00.000Z") }])
    ).toBe(true)
    expect(
      scheduleTabHasData([{ start_time: "2027-07-02T13:30:00.000Z" }])
    ).toBe(true)
    expect(scheduleTabHasData([{ time: "13:30" }])).toBe(true)
    expect(sessionHasRealTime({ time: "1:30 PM" })).toBe(true)
  })
})

describe("itinerary tab data", () => {
  it("requires a real activity and ignores the shared placeholder names", () => {
    expect(itineraryTabHasData(undefined)).toBe(false)
    expect(itineraryTabHasData([])).toBe(false)
    expect(
      itineraryTabHasData(
        [...GENERIC_ITINERARY_NAMES].map(name => ({
          name: name.replace(/\b\w/g, letter => letter.toUpperCase())
        }))
      )
    ).toBe(false)
    expect(isRealItineraryItem({ name: "Karting Experience" })).toBe(false)
    expect(isRealItineraryItem({ name: "  " })).toBe(false)
    expect(isRealItineraryItem({ name: "Ferrari World" })).toBe(true)
    expect(
      itineraryTabHasData([
        { name: "City Walking Tour" },
        { name: "Yas Beach" }
      ])
    ).toBe(true)
  })
})

describe("reviews tab data", () => {
  it("requires a review count greater than zero", () => {
    expect(reviewsTabHasData(undefined)).toBe(false)
    expect(reviewsTabHasData(null)).toBe(false)
    expect(reviewsTabHasData(0)).toBe(false)
    expect(reviewsTabHasData(-1)).toBe(false)
    expect(reviewsTabHasData(1)).toBe(true)
    expect(reviewsTabHasData(12)).toBe(true)
  })
})

describe("resolveRaceTab", () => {
  const full = {
    scheduleSessions: [{ startTime: "2027-07-04T14:00:00.000Z" }],
    itineraryItems: [{ name: "Ferrari World" }],
    reviewCount: 3
  }

  it("keeps a requested tab that has real data and falls back to overview", () => {
    expect(resolveRaceTab("schedule", full)).toBe("schedule")
    expect(resolveRaceTab("itinerary", full)).toBe("itinerary")
    expect(resolveRaceTab("reviews", full)).toBe("reviews")
    expect(resolveRaceTab("tickets", {})).toBe("tickets")
    expect(resolveRaceTab("schedule", {})).toBe(DEFAULT_RACE_TAB)
    expect(resolveRaceTab("reviews", { reviewCount: 0 })).toBe(DEFAULT_RACE_TAB)
    expect(resolveRaceTab("itinerary", { itineraryItems: [] })).toBe(
      DEFAULT_RACE_TAB
    )
    expect(resolveRaceTab("unknown", full)).toBe(DEFAULT_RACE_TAB)
    expect(resolveRaceTab(undefined, full)).toBe(DEFAULT_RACE_TAB)
  })

  it("keeps the Schedule tab visible when there is a session-times notice", () => {
    expect(isRaceTabVisible("schedule", { hasScheduleNotice: true })).toBe(true)
    expect(resolveRaceTab("schedule", { hasScheduleNotice: true })).toBe(
      "schedule"
    )
    expect(isRaceTabVisible("schedule", {})).toBe(false)
  })

  it("hides an empty Information tab and falls back to Tickets, then Travel", () => {
    const emptyInfo = { infoHasData: false }
    expect(isRaceTabVisible("info", emptyInfo)).toBe(false)
    expect(isRaceTabVisible("tickets", emptyInfo)).toBe(true)
    expect(isRaceTabVisible("travel", emptyInfo)).toBe(true)
    expect(firstVisibleRaceTab(emptyInfo)).toBe("tickets")
    expect(resolveRaceTab("info", emptyInfo)).toBe("tickets")
    expect(resolveRaceTab("schedule", emptyInfo)).toBe("tickets")
    expect(resolveRaceTab(undefined, emptyInfo)).toBe("tickets")
    expect(resolveRaceTab("tickets", emptyInfo)).toBe("tickets")
    expect(
      firstVisibleRaceTab({
        infoHasData: false,
        itineraryItems: [{ name: "Ferrari World" }]
      })
    ).toBe("tickets")
    expect(isRaceTabVisible("info", { infoHasData: true })).toBe(true)
    expect(isRaceTabVisible("info", {})).toBe(true)
    expect(resolveRaceTab("info", { infoHasData: true })).toBe("info")
  })
})

describe("replaceRaceTabQuery", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("updates the tab query with replaceState and does not use a router", () => {
    const replaceState = vi.fn()
    vi.stubGlobal("window", {
      location: {
        search: "?tab=schedule&utm=1",
        pathname: "/races/example-grand-prix"
      },
      history: { state: { idx: 3 }, replaceState }
    })

    replaceRaceTabQuery("info")

    expect(replaceState).toHaveBeenCalledTimes(1)
    expect(replaceState).toHaveBeenCalledWith(
      { idx: 3 },
      "",
      "/races/example-grand-prix?tab=info&utm=1"
    )
  })
})

describe("race page section wiring", () => {
  const root = process.cwd()
  const read = (file: string) => readFileSync(path.join(root, file), "utf8")

  it("renders one scrolling page with a jump nav, syncs the hash without the Next router and leaves JSON-LD on the server page", () => {
    const details = read("components/races/RaceDetailsPage.tsx")
    const nav = read("components/races/guide/race-section-nav.tsx")
    const page = read("app/races/[id]/page.tsx")

    for (const source of [details, nav]) {
      expect(source).not.toMatch(/useRouter/)
      expect(source).not.toMatch(/router\.replace/)
    }
    expect(details).not.toMatch(/<Tabs\b|TabsContent|TabsTrigger/)
    expect(details).toMatch(/<RaceSectionNav/)
    for (const id of ["glance", "tickets", "weekend", "travel"]) {
      expect(details).toMatch(new RegExp(`<RaceGuideSection[^>]*id="${id}"`))
    }
    // history.replaceState and pushState only: a Next soft navigation can
    // insert a second canonical link when generateMetadata runs again.
    expect(nav).toMatch(/history\.replaceState/)
    expect(nav).toMatch(/history\.pushState/)
    expect(page).toMatch(/buildSportsEventJsonLd/)
    expect(page).toMatch(/serializeJsonLd/)
    expect(page).toMatch(/reviewCount=\{/)
    expect(page).not.toMatch(/router\.replace/)
  })
})
