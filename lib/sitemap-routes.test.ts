import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import type { SelectCircuitLocation } from "@/db/schema"
import {
  circuitHubRobots,
  groupCircuitTravel,
  isCircuitHubStub,
  listedHubCircuits
} from "@/lib/circuit-hub-visibility"
import {
  isCanonicalSitemapUrl,
  isSitemapIndexableRace,
  SITEMAP_STATIC_PATHS,
  SITE_ORIGIN,
  sitemapCircuitHubEntries,
  sitemapRaceDetailEntries,
  sitemapRaceHistoryEntries,
  staticSitemapUrl
} from "./sitemap-routes"

describe("sitemap static paths", () => {
  it("includes /cancellation and the curated /packages page", () => {
    expect(SITEMAP_STATIC_PATHS).toContain("/packages")
    expect(staticSitemapUrl("/packages")).toBe(
      "https://www.pitlanetravel.com/packages"
    )
    for (const path of ["/flights", "/hotels", "/transport"] as const) {
      expect(SITEMAP_STATIC_PATHS).toContain(path)
      expect(staticSitemapUrl(path)).toBe(
        `https://www.pitlanetravel.com${path}`
      )
    }
    expect(SITEMAP_STATIC_PATHS).toContain("/cancellation")
    expect(staticSitemapUrl("/cancellation")).toBe(
      "https://www.pitlanetravel.com/cancellation"
    )
    expect(staticSitemapUrl("/")).toBe("https://www.pitlanetravel.com")

    const source = readFileSync(
      path.join(process.cwd(), "lib/sitemap-routes.ts"),
      "utf8"
    )
    expect(source).toContain('"/packages"')
  })

  it("keeps the plain-text llms route out of the sitemap", () => {
    expect(SITEMAP_STATIC_PATHS).not.toContain("/llms.txt")
  })

  it("leaves out the empty compare tool, which is noindexed", () => {
    expect(SITEMAP_STATIC_PATHS).not.toContain("/races/compare")
    const page = readFileSync(
      path.join(process.cwd(), "app/races/compare/page.tsx"),
      "utf8"
    )
    expect(page).toContain("robots: { index: false, follow: true }")
  })
})

describe("isSitemapIndexableRace", () => {
  it("keeps upcoming races and races whose weekend has already ended", () => {
    expect(
      isSitemapIndexableRace({
        slug: "las-vegas-grand-prix-2026-f1-2026",
        status: "upcoming"
      })
    ).toBe(true)
    expect(
      isSitemapIndexableRace({
        slug: "mexico-city-e-prix-2027-formula-e-2027",
        status: "upcoming"
      })
    ).toBe(true)
    expect(
      isSitemapIndexableRace({
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        status: "upcoming"
      })
    ).toBe(true)
    expect(
      isSitemapIndexableRace({
        slug: "brazilian-grand-prix-2026-f1-2026",
        status: "completed"
      })
    ).toBe(true)
    expect(
      isSitemapIndexableRace({
        slug: "qatar-grand-prix-motogp-2026",
        status: "upcoming"
      })
    ).toBe(true)
  })

  it("keeps the cancelled races whose pages are still published", () => {
    expect(
      isSitemapIndexableRace({
        slug: "bahrain-grand-prix-2026-f1-2026",
        status: "cancelled"
      })
    ).toBe(true)
    expect(
      isSitemapIndexableRace({
        slug: "saudi-arabian-grand-prix-2026-f1-2026",
        status: "cancelled"
      })
    ).toBe(true)
  })

  it("drops races without a slug", () => {
    expect(
      isSitemapIndexableRace({
        slug: null,
        status: "upcoming"
      })
    ).toBe(false)
  })
})

describe("sitemap route", () => {
  it("reads the table on an hourly ISR window with no season, series, or row limit", () => {
    const source = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )

    expect(source).toContain("export const revalidate = 3600")
    expect(source).not.toContain('export const dynamic = "force-dynamic"')
    expect(source).toContain("sitemapRaceDetailEntries")
    expect(source).toContain("sitemapRaceHistoryEntries")
    expect(source).toContain("sitemapCircuitHubEntries")
    expect(source).toContain("listedHubCircuits")
    expect(source).toContain("getHubCircuitsAction")
    expect(source).not.toContain("raceHasFinished")
    expect(source).not.toContain("finishedSlugs")
    expect(source).not.toMatch(/racesTable\.season/)
    expect(source).not.toMatch(/eq\(\s*seriesTable\.slug/)
    expect(source).not.toMatch(/\.limit\(/)
    // Cancelled race pages are still published, so the query must not drop
    // them; only races without a slug stay out.
    expect(source).not.toContain('ne(racesTable.status, "cancelled")')
  })
})

const STAMP = new Date("2026-01-01T00:00:00.000Z")

function airport(circuitId: string): SelectCircuitLocation {
  return {
    id: `${circuitId}-airport`,
    circuitId,
    type: "airport",
    name: "Test Airport",
    description: null,
    address: null,
    placeId: null,
    latitude: "0",
    longitude: "0",
    distanceFromCircuit: "10.00",
    transferTime: "About 20 minutes",
    airportCode: "TST",
    timezone: null,
    createdAt: STAMP,
    updatedAt: STAMP
  }
}

describe("sitemap catalogue", () => {
  it("includes every indexable circuit slug with a race and every past race", () => {
    const filled = {
      id: "filled-id",
      name: "Example Circuit",
      updatedAt: new Date("2026-10-01T00:00:00.000Z"),
      series: [{ slug: "f1", name: "Formula 1", sortOrder: 0 }]
    }
    const holding = {
      id: "holding-id",
      name: "Holding Circuit",
      updatedAt: new Date("2026-10-02T00:00:00.000Z"),
      series: [{ slug: "indycar", name: "IndyCar", sortOrder: 3 }]
    }
    const curated = {
      id: "curated-id",
      name: "Brands Hatch",
      updatedAt: new Date("2026-10-03T00:00:00.000Z"),
      series: [{ slug: "f1", name: "Formula 1", sortOrder: 0 }]
    }
    const travel = groupCircuitTravel([airport(filled.id)], [])
    const listed = listedHubCircuits([filled, holding, curated], travel)
    const pastUpdated = new Date("2026-07-01T00:00:00.000Z")
    const historyUpdated = new Date("2026-09-01T00:00:00.000Z")
    const races = [
      {
        slug: "upcoming-grand-prix-2027",
        status: "upcoming",
        updatedAt: new Date("2026-11-01T00:00:00.000Z")
      },
      {
        slug: "past-grand-prix-2025",
        status: "completed",
        updatedAt: pastUpdated
      },
      {
        slug: "weekend-ended-2026",
        status: "in_progress",
        updatedAt: new Date("2026-11-29T12:00:00.000Z")
      },
      {
        slug: "cancelled-grand-prix-2026",
        status: "cancelled",
        updatedAt: new Date("2026-03-01T00:00:00.000Z")
      },
      {
        slug: null,
        status: "completed",
        updatedAt: new Date("2026-01-01T00:00:00.000Z")
      }
    ]
    const entries = [
      ...sitemapCircuitHubEntries(listed),
      ...sitemapRaceDetailEntries(races),
      ...sitemapRaceHistoryEntries([
        {
          slug: "past-grand-prix-2025",
          status: "completed",
          updatedAt: new Date("2026-08-01T00:00:00.000Z")
        },
        {
          slug: "past-grand-prix-2025",
          status: "completed",
          updatedAt: historyUpdated
        },
        {
          slug: "cancelled-grand-prix-2026",
          status: "cancelled",
          updatedAt: new Date("2026-03-02T00:00:00.000Z")
        }
      ])
    ]
    const urls = entries.map(entry => entry.url)

    expect(urls).toContain(`${SITE_ORIGIN}/circuits/example-circuit`)
    expect(urls).toContain(`${SITE_ORIGIN}/circuits/brands-hatch`)
    expect(urls).not.toContain(`${SITE_ORIGIN}/circuits/holding-circuit`)
    expect(urls).toContain(`${SITE_ORIGIN}/races/past-grand-prix-2025`)
    expect(urls).toContain(`${SITE_ORIGIN}/races/upcoming-grand-prix-2027`)
    expect(urls).toContain(`${SITE_ORIGIN}/races/weekend-ended-2026`)
    expect(urls).toContain(`${SITE_ORIGIN}/races/past-grand-prix-2025/history`)
    expect(urls).toContain(`${SITE_ORIGIN}/races/cancelled-grand-prix-2026`)
    expect(urls).toContain(
      `${SITE_ORIGIN}/races/cancelled-grand-prix-2026/history`
    )
    expect(urls).not.toContain(`${SITE_ORIGIN}/races/compare`)

    expect(
      entries.find(
        entry => entry.url === `${SITE_ORIGIN}/races/past-grand-prix-2025`
      )?.lastModified
    ).toEqual(pastUpdated)
    expect(
      entries.find(
        entry =>
          entry.url === `${SITE_ORIGIN}/races/past-grand-prix-2025/history`
      )?.lastModified
    ).toEqual(historyUpdated)
    expect(
      entries.find(
        entry => entry.url === `${SITE_ORIGIN}/circuits/example-circuit`
      )?.lastModified
    ).toEqual(filled.updatedAt)

    for (const url of urls) {
      expect(isCanonicalSitemapUrl(url)).toBe(true)
    }
    for (const path of SITEMAP_STATIC_PATHS) {
      expect(isCanonicalSitemapUrl(staticSitemapUrl(path))).toBe(true)
    }

    expect(
      isCircuitHubStub({
        circuit: { id: holding.id, name: holding.name },
        locations: [],
        transport: [],
        series: holding.series
      })
    ).toBe(true)
    expect(circuitHubRobots({ sections: [{ id: "races" }] })).toEqual({
      index: false,
      follow: true
    })
    expect(
      circuitHubRobots({
        sections: [{ id: "races" }, { id: "getting-there" }]
      })
    ).toBeUndefined()
  })

  it("lists the two cancelled F1 2026 slugs that were missing from live", () => {
    const entries = sitemapRaceDetailEntries([
      {
        slug: "bahrain-grand-prix-2026-f1-2026",
        status: "cancelled",
        updatedAt: new Date("2026-03-14T00:00:00.000Z")
      },
      {
        slug: "saudi-arabian-grand-prix-2026-f1-2026",
        status: "cancelled",
        updatedAt: new Date("2026-03-14T00:00:00.000Z")
      }
    ])
    expect(entries.map(entry => entry.url)).toEqual([
      `${SITE_ORIGIN}/races/bahrain-grand-prix-2026-f1-2026`,
      `${SITE_ORIGIN}/races/saudi-arabian-grand-prix-2026-f1-2026`
    ])
  })

  it("does not noindex a finished race page", () => {
    const page = readFileSync(
      path.join(process.cwd(), "app/races/[id]/page.tsx"),
      "utf8"
    )
    expect(page).not.toContain("index: false")
    expect(page).not.toMatch(/robots:\s*\{\s*index:\s*false/)
  })
})

describe("robots.txt", () => {
  it("points at the sitemap without a trailing space", () => {
    const robots = readFileSync(
      path.join(process.cwd(), "public/robots.txt"),
      "utf8"
    )
    const sitemapLine = robots
      .split("\n")
      .find(line => line.startsWith("Sitemap:"))

    expect(sitemapLine).toBe(
      "Sitemap: https://www.pitlanetravel.com/sitemap.xml"
    )
    expect(sitemapLine?.endsWith(" ")).toBe(false)
  })

  it("does not call out moved travel pages or the packages page", () => {
    const robots = readFileSync(
      path.join(process.cwd(), "public/robots.txt"),
      "utf8"
    )
    // Those paths stay crawlable via "Allow: /" so a noindex or 301 can be seen.
    expect(robots).not.toMatch(
      /^\s*(Allow|Disallow):\s*\/(flights|hotels|transport|packages)\s*$/m
    )
  })
})
