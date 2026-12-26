import { beforeEach, describe, expect, it, vi } from "vitest"

/**
 * /sitemap.xml listed 47 grandstand URLs that 404 and, for an hour, race
 * history URLs with a circuit id in the slug position. The sitemap must list
 * exactly the grandstand guides the page resolves, and never a /races/<uuid>/history.
 */

const mocks = vi.hoisted(() => ({
  circuits: vi.fn(),
  withStands: vi.fn(),
  hubs: vi.fn(),
  travel: vi.fn(),
  dbAnswers: [] as unknown[][]
}))

vi.mock("server-only", () => ({}))
vi.mock("react", async importOriginal => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(callback: T) => callback
}))
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND")
  }
}))
vi.mock("next/cache", () => ({
  unstable_cache: (callback: unknown) => callback,
  revalidateTag: () => undefined,
  revalidatePath: () => undefined
}))
vi.mock("@/db/db", () => {
  // The sitemap's three reads start in this order: series, races, history.
  const query = (rows: unknown[]) => {
    const q: unknown = new Proxy(function () {}, {
      get(_t, prop) {
        if (prop === "then") {
          return (resolve: (v: unknown) => unknown) =>
            Promise.resolve(rows).then(resolve)
        }
        return () => q
      },
      apply: () => q
    })
    return q
  }
  return {
    db: { select: () => query(mocks.dbAnswers.shift() ?? []) }
  }
})
vi.mock("@/actions/db/circuits-actions", () => ({
  getCircuitsAction: () => mocks.circuits(),
  getHubCircuitsAction: () => mocks.hubs()
}))
vi.mock("@/actions/db/grandstands-actions", () => ({
  getCircuitsWithGrandstandsAction: () => mocks.withStands()
}))
vi.mock("@/actions/db/circuit-travel-actions", () => ({
  getCircuitTravelAction: () => mocks.travel()
}))
vi.mock("@/actions/db/races-actions", () => ({
  getRacesAtCircuitAction: async () => ({ isSuccess: true, data: [] })
}))

const CIRCUIT_ID = "550e8400-e29b-41d4-a716-446655440000"
const ok = <T>(data: T) => ({ isSuccess: true as const, message: "", data })

const circuit = (n: number, name: string) => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  name,
  location: "Somewhere",
  country: "Country",
  latitude: "1",
  longitude: "2",
  imageUrl: null,
  trackMapUrl: null,
  timezoneId: null,
  timezoneName: null,
  openf1Key: null,
  openf1ShortName: null,
  websiteUrl: null,
  createdAt: new Date(0),
  updatedAt: new Date(0)
})
const stand = (c: { id: string }, n: number) => ({
  id: `11111111-1111-4111-8111-${String(n).padStart(12, "0")}`,
  circuitId: c.id,
  name: `Stand ${n}`,
  slug: `stand-${n}`
})

// 72 stored circuits, 2 of which have stands; Chang is seed-backed.
const ALL = [
  ...Array.from({ length: 69 }, (_, i) => circuit(i + 1, `Circuit ${i + 1}`)),
  circuit(70, "Silverstone Circuit"),
  circuit(71, "Chang International Circuit"),
  circuit(72, "Brands Hatch")
]
const SILVERSTONE = ALL[69]
const WITH_STANDS = [
  {
    ...SILVERSTONE,
    grandstands: [stand(SILVERSTONE, 1), stand(SILVERSTONE, 2)]
  }
]

const historyRow = (over: Record<string, unknown> = {}) => ({
  slug: "monaco-grand-prix-2025-f1-2025",
  status: "completed",
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  ...over
})

function answerReads(history: unknown[] = [historyRow()]) {
  mocks.circuits.mockResolvedValue(ok(ALL))
  mocks.withStands.mockResolvedValue(ok(WITH_STANDS))
  mocks.hubs.mockResolvedValue(ok([]))
  mocks.travel.mockResolvedValue({ isSuccess: false, message: "none" })
  mocks.dbAnswers = [
    [{ slug: "f1", isActive: true }],
    [{ slug: "monaco-2025", status: "completed", updatedAt: new Date(0) }],
    history
  ]
}

const grandstandUrls = (urls: string[]) =>
  urls
    .filter(u => /\/circuits\/[^/]+\/grandstands$/.test(u))
    .map(u => u.split("/")[4])

beforeEach(() => {
  vi.resetModules()
  vi.spyOn(console, "warn").mockImplementation(() => undefined)
  vi.spyOn(console, "error").mockImplementation(() => undefined)
})

describe("sitemap grandstand URLs", () => {
  it("lists only circuits whose guide page resolves, not every stored circuit", async () => {
    answerReads()
    const sitemap = (await import("@/app/sitemap")).default
    const slugs = grandstandUrls((await sitemap()).map(e => e.url))

    expect(slugs.sort()).toEqual(
      ["chang-international-circuit", "silverstone-circuit"].sort()
    )
    expect(slugs).not.toContain("brands-hatch")
  })

  it("lists exactly the slugs /circuits/[slug]/grandstands resolves", async () => {
    answerReads()
    const sitemap = (await import("@/app/sitemap")).default
    const listed = grandstandUrls((await sitemap()).map(e => e.url))
    const page = await import("@/app/circuits/[slug]/grandstands/page")
    const resolves = async (slug: string) =>
      (await page.generateMetadata({ params: Promise.resolve({ slug }) })).title
        ?.toString()
        .startsWith("Best Grandstands at ") ?? false

    for (const slug of listed) expect(await resolves(slug)).toBe(true)
    // Every circuit that is not listed is a 404 on the page.
    for (const c of ALL) {
      const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      if (!listed.includes(slug)) expect(await resolves(slug)).toBe(false)
    }
  })
})

describe("sitemap race history URLs", () => {
  it("lists a slug-form history URL with its lastmod", async () => {
    answerReads()
    const sitemap = (await import("@/app/sitemap")).default
    const entry = (await sitemap()).find(e =>
      e.url.endsWith("/races/monaco-grand-prix-2025-f1-2025/history")
    )
    expect(entry?.lastModified).toEqual(new Date("2026-01-01T00:00:00Z"))
  })

  it("never lists /races/<uuid>/history, and fails rather than caching rows with a circuit id as slug", async () => {
    // The history read answered with rows keyed by circuit id and no timestamp.
    const bad = { slug: CIRCUIT_ID, status: "Silverstone Circuit" }
    answerReads()
    // The read is tried twice before it gives up.
    mocks.dbAnswers = [
      ...[0, 1].flatMap(() => [
        [{ slug: "f1", isActive: true }],
        [{ slug: "monaco-2025", status: "completed", updatedAt: new Date(0) }],
        [historyRow(), bad]
      ])
    ]
    const sitemap = (await import("@/app/sitemap")).default

    await expect(sitemap()).rejects.toMatchObject({
      name: "MisdeliveredReadError"
    })
  })

  it("drops a uuid slug from the history entries even if one reaches the builder", async () => {
    const { sitemapRaceHistoryEntries } = await import("@/lib/sitemap-routes")
    const urls = sitemapRaceHistoryEntries([
      historyRow(),
      historyRow({ slug: CIRCUIT_ID, updatedAt: undefined }),
      historyRow({ slug: null })
    ] as never).map(e => e.url)

    expect(urls).toEqual([
      "https://www.pitlanetravel.com/races/monaco-grand-prix-2025-f1-2025/history"
    ])
  })

  it("reads the sitemap rows under a key the older build never wrote", async () => {
    const keys: string[][] = []
    vi.doMock("next/cache", () => ({
      unstable_cache: (fn: unknown, keyParts: string[]) => {
        keys.push(keyParts)
        return fn
      },
      revalidateTag: () => undefined,
      revalidatePath: () => undefined
    }))
    await import("@/app/sitemap")
    expect(keys).toContainEqual(["public", "sitemap-db-entries", "v2"])
    expect(keys).not.toContainEqual(["public", "sitemap-db-entries"])
  })
})
