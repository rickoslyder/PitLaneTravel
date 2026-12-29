import { Suspense, type ReactElement } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

/**
 * A public prerendered page must fail its render when a read fails, instead of
 * publishing an empty section, an empty calendar or a 404 for a real record.
 * Every loader is mocked: one of them answers with the unsuccessful envelope
 * (or throws, as the server-only loaders do) and the page must reject.
 */

const mocks = vi.hoisted(() => {
  class DataLoaderErrorStub extends Error {
    loader: string
    constructor(loader: string) {
      super(`Data loader ${loader} failed`)
      this.name = "DataLoaderError"
      this.loader = loader
    }
  }
  return {
    DataLoaderErrorStub,
    fns: {} as Record<string, ReturnType<typeof vi.fn>>
  }
})

const LOADERS = [
  "getRacesAction",
  "getRaceByIdAction",
  "getRaceBySlugAction",
  "getRacesAtCircuitAction",
  "getCircuitsAction",
  "getHubCircuitsAction",
  "getCircuitWithDetailsAction",
  "getCircuitsWithGrandstandsAction",
  "getGrandstandsByCircuitAction",
  "getCircuitTravelAction",
  "getCircuitLocationsAction",
  "getTransportInfoByCircuitAction",
  "getSeriesBySlugAction",
  "getSeriesCalendarAction",
  "listSeriesTicketedRaceIdsAction",
  "getPublicCoverageSummariesAction",
  "listRaceIdsWithTicketListingsAction",
  "listTicketRowStatesByRaceAction",
  "raceHasTicketListingsAction",
  "getRaceTicketsAction",
  "getRacePackagesAction",
  "getRaceHistoryAction",
  "getReviewsAction"
] as const

for (const name of LOADERS) mocks.fns[name] = vi.fn()
const fn = (name: (typeof LOADERS)[number]) => mocks.fns[name]

vi.mock("server-only", () => ({}))
vi.mock("react", async importOriginal => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(callback: T) => callback
}))
vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "", className: "", style: {} }),
  Bebas_Neue: () => ({ variable: "", className: "", style: {} }),
  Barlow_Condensed: () => ({ variable: "", className: "", style: {} })
}))
vi.mock("next/font/local", () => ({
  default: () => ({ variable: "", className: "", style: {} })
}))
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND")
  },
  redirect: () => {
    throw new Error("NEXT_REDIRECT")
  }
}))
vi.mock("next/cache", () => ({
  unstable_cache: (callback: unknown) => callback,
  revalidateTag: () => undefined,
  revalidatePath: () => undefined
}))
vi.mock("@/db/db", () => {
  const query: unknown = new Proxy(function () {}, {
    get(_target, prop) {
      if (prop === "then") {
        return (resolve: (v: unknown) => unknown) =>
          Promise.resolve([]).then(resolve)
      }
      return () => query
    },
    apply: () => query
  })
  return { db: new Proxy({}, { get: () => () => query }) }
})
vi.mock("@/lib/packages-availability", () => ({
  getPackagesAvailability: async () => ({
    siteWide: false,
    byRace: () => false
  }),
  NO_PACKAGES: { siteWide: false, byRace: () => false }
}))
vi.mock("@/app/global-styles", () => ({}))
vi.mock("@/app/races/map/_components/map-view", () => ({ MapView: () => null }))
vi.mock("@/actions/db/races-actions", () => ({
  getRacesAction: (...args: unknown[]) => mocks.fns.getRacesAction(...args),
  getRaceByIdAction: (...args: unknown[]) =>
    mocks.fns.getRaceByIdAction(...args),
  getRaceBySlugAction: (...args: unknown[]) =>
    mocks.fns.getRaceBySlugAction(...args),
  getRacesAtCircuitAction: (...args: unknown[]) =>
    mocks.fns.getRacesAtCircuitAction(...args)
}))
vi.mock("@/actions/db/circuits-actions", () => ({
  getCircuitsAction: (...args: unknown[]) =>
    mocks.fns.getCircuitsAction(...args),
  getHubCircuitsAction: (...args: unknown[]) =>
    mocks.fns.getHubCircuitsAction(...args),
  getCircuitWithDetailsAction: (...args: unknown[]) =>
    mocks.fns.getCircuitWithDetailsAction(...args)
}))
vi.mock("@/actions/db/grandstands-actions", () => ({
  getCircuitsWithGrandstandsAction: (...args: unknown[]) =>
    mocks.fns.getCircuitsWithGrandstandsAction(...args),
  getGrandstandsByCircuitAction: (...args: unknown[]) =>
    mocks.fns.getGrandstandsByCircuitAction(...args)
}))
vi.mock("@/actions/db/circuit-travel-actions", () => ({
  getCircuitTravelAction: (...args: unknown[]) =>
    mocks.fns.getCircuitTravelAction(...args)
}))
vi.mock("@/actions/db/circuit-locations-actions", () => ({
  getCircuitLocationsAction: (...args: unknown[]) =>
    mocks.fns.getCircuitLocationsAction(...args)
}))
vi.mock("@/actions/db/transport-info-actions", () => ({
  getTransportInfoByCircuitAction: (...args: unknown[]) =>
    mocks.fns.getTransportInfoByCircuitAction(...args)
}))
vi.mock("@/actions/db/series-actions", () => ({
  getSeriesBySlugAction: (...args: unknown[]) =>
    mocks.fns.getSeriesBySlugAction(...args)
}))
vi.mock("@/actions/db/series-calendar-actions", () => ({
  getSeriesCalendarAction: (...args: unknown[]) =>
    mocks.fns.getSeriesCalendarAction(...args),
  listSeriesTicketedRaceIdsAction: (...args: unknown[]) =>
    mocks.fns.listSeriesTicketedRaceIdsAction(...args)
}))
vi.mock("@/actions/db/public-coverage-actions", () => ({
  getPublicCoverageSummariesAction: (...args: unknown[]) =>
    mocks.fns.getPublicCoverageSummariesAction(...args)
}))
vi.mock("@/actions/db/ticket-listing-actions", () => ({
  listRaceIdsWithTicketListingsAction: (...args: unknown[]) =>
    mocks.fns.listRaceIdsWithTicketListingsAction(...args),
  listTicketRowStatesByRaceAction: (...args: unknown[]) =>
    mocks.fns.listTicketRowStatesByRaceAction(...args),
  raceHasTicketListingsAction: (...args: unknown[]) =>
    mocks.fns.raceHasTicketListingsAction(...args)
}))
vi.mock("@/actions/db/tickets-actions", () => ({
  getRaceTicketsAction: (...args: unknown[]) =>
    mocks.fns.getRaceTicketsAction(...args)
}))
vi.mock("@/actions/db/ticket-packages-actions", () => ({
  getRacePackagesAction: (...args: unknown[]) =>
    mocks.fns.getRacePackagesAction(...args)
}))
vi.mock("@/actions/db/race-history-actions", () => ({
  getRaceHistoryAction: (...args: unknown[]) =>
    mocks.fns.getRaceHistoryAction(...args)
}))
vi.mock("@/actions/db/community-actions", () => ({
  getReviewsAction: (...args: unknown[]) => mocks.fns.getReviewsAction(...args)
}))

const ok = <T>(data: T) => ({ isSuccess: true as const, message: "ok", data })
const failed = (message = "Failed") => ({ isSuccess: false as const, message })
const params = <T>(value: T) => Promise.resolve(value)

/** Every read answers with a successful, empty result. */
function resetLoaders() {
  for (const name of LOADERS) fn(name).mockReset()
  fn("getRacesAction").mockResolvedValue(ok([]))
  fn("getRacesAtCircuitAction").mockResolvedValue(ok([]))
  fn("getCircuitsAction").mockResolvedValue(ok([]))
  fn("getHubCircuitsAction").mockResolvedValue(ok([]))
  fn("getCircuitsWithGrandstandsAction").mockResolvedValue(ok([]))
  fn("getGrandstandsByCircuitAction").mockResolvedValue(ok([]))
  fn("getCircuitTravelAction").mockResolvedValue(
    ok({ locations: [], transport: [] })
  )
  fn("getCircuitLocationsAction").mockResolvedValue(ok([]))
  fn("getTransportInfoByCircuitAction").mockResolvedValue(ok([]))
  fn("getSeriesBySlugAction").mockResolvedValue(failed("Series not found"))
  fn("getSeriesCalendarAction").mockResolvedValue(ok({ races: [] }))
  fn("listSeriesTicketedRaceIdsAction").mockResolvedValue([])
  fn("getPublicCoverageSummariesAction").mockResolvedValue(ok([]))
  fn("listRaceIdsWithTicketListingsAction").mockResolvedValue([])
  fn("listTicketRowStatesByRaceAction").mockResolvedValue({})
  fn("raceHasTicketListingsAction").mockResolvedValue(false)
  fn("getRaceTicketsAction").mockResolvedValue(ok([]))
  fn("getRacePackagesAction").mockResolvedValue(ok([]))
  fn("getRaceHistoryAction").mockResolvedValue(failed("Race history not found"))
  fn("getReviewsAction").mockResolvedValue(ok([]))
  fn("getRaceByIdAction").mockResolvedValue(failed("Race not found"))
  fn("getRaceBySlugAction").mockResolvedValue(failed("Race not found"))
  fn("getCircuitWithDetailsAction").mockResolvedValue(
    failed("Circuit not found")
  )
}

const loaderError = (loader: string) =>
  expect.objectContaining({ name: "DataLoaderError", loader })

beforeEach(() => {
  resetLoaders()
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  vi.spyOn(console, "log").mockImplementation(() => undefined)
})

describe("a failed read fails the render of the public listing pages", () => {
  it("races index", async () => {
    const page = (await import("@/app/races/page")).default
    fn("getRacesAction").mockResolvedValue(failed("Failed to get races"))

    await expect(page()).rejects.toMatchObject(loaderError("getRacesAction"))
  })

  it("races index: a failed coverage read does not drop the coverage badges", async () => {
    const page = (await import("@/app/races/page")).default
    fn("getRacesAction").mockResolvedValue(ok([{ id: "r1" }]))
    fn("getPublicCoverageSummariesAction").mockResolvedValue(
      failed("Failed to load coverage")
    )

    await expect(page()).rejects.toMatchObject(
      loaderError("getPublicCoverageSummariesAction")
    )
  })

  it("race map", async () => {
    const page = (await import("@/app/races/map/page")).default
    fn("getRacesAction").mockResolvedValue(failed("Failed to get races"))

    await expect(page()).rejects.toMatchObject(loaderError("getRacesAction"))
  })

  it("race compare", async () => {
    const page = (await import("@/app/races/compare/page")).default
    fn("getRacesAction").mockResolvedValue(failed("Failed to get races"))

    await expect(page()).rejects.toMatchObject(loaderError("getRacesAction"))
  })

  it("circuits index fails on each of its reads", async () => {
    const page = (await import("@/app/circuits/page")).default
    for (const loader of [
      "getHubCircuitsAction",
      "getCircuitsWithGrandstandsAction",
      "getRacesAction"
    ] as const) {
      resetLoaders()
      fn(loader).mockResolvedValue(failed("Failed"))

      await expect(page()).rejects.toMatchObject(loaderError(loader))
    }
  })

  it("circuits index keeps listing every hub when only the travel read fails at request time", async () => {
    const page = (await import("@/app/circuits/page")).default
    fn("getCircuitTravelAction").mockResolvedValue(failed("Failed"))

    await expect(page()).resolves.toBeTruthy()
  })

  it("grandstand guides index", async () => {
    const page = (await import("@/app/circuits/grandstands/page")).default
    for (const loader of [
      "getCircuitsWithGrandstandsAction",
      "getCircuitsAction"
    ] as const) {
      resetLoaders()
      fn(loader).mockResolvedValue(failed("Failed"))

      await expect(page()).rejects.toMatchObject(loaderError(loader))
    }
  })

  it("grandstand guides index renders with an empty store", async () => {
    const page = (await import("@/app/circuits/grandstands/page")).default

    await expect(page()).resolves.toBeTruthy()
  })
})

describe("a failed read fails the render of the circuit pages", () => {
  const slugParams = params({ slug: "some-circuit" })

  it("circuit grandstand guide: a failed read is not a 404", async () => {
    const mod = await import("@/app/circuits/[slug]/grandstands/page")
    for (const loader of [
      "getCircuitsWithGrandstandsAction",
      "getCircuitsAction"
    ] as const) {
      resetLoaders()
      fn(loader).mockResolvedValue(failed("Failed"))

      await expect(mod.default({ params: slugParams })).rejects.toMatchObject(
        loaderError(loader)
      )
      await expect(
        mod.generateMetadata({ params: slugParams })
      ).rejects.toMatchObject(loaderError(loader))
    }
  })

  it("circuit grandstand guide: a circuit that is really missing is a 404", async () => {
    const mod = await import("@/app/circuits/[slug]/grandstands/page")

    await expect(mod.default({ params: slugParams })).rejects.toThrow(
      "NEXT_NOT_FOUND"
    )
  })

  it("circuit hub static params fail the build when the hub list fails", async () => {
    const mod = await import("@/app/circuits/[slug]/page")
    fn("getHubCircuitsAction").mockResolvedValue(failed("Failed"))

    await expect(mod.generateStaticParams()).rejects.toMatchObject(
      loaderError("getHubCircuitsAction")
    )
  })

  it("circuit hub static params still list the published travel files with an empty store", async () => {
    const mod = await import("@/app/circuits/[slug]/page")

    await expect(mod.generateStaticParams()).resolves.toBeInstanceOf(Array)
  })

  it("circuit hub: a failed section read is not an empty section", async () => {
    const mod = await import("@/app/circuits/[slug]/page")
    const circuit = { id: "c1", name: "Some Circuit" }
    for (const loader of [
      "getHubCircuitsAction",
      "getRacesAction",
      "getGrandstandsByCircuitAction",
      "getCircuitLocationsAction",
      "getTransportInfoByCircuitAction"
    ] as const) {
      resetLoaders()
      fn("getHubCircuitsAction").mockResolvedValue(ok([circuit]))
      fn(loader).mockResolvedValue(failed("Failed"))

      await expect(mod.default({ params: slugParams })).rejects.toMatchObject(
        loaderError(loader)
      )
    }
  })

  it("circuit hub: a circuit that is really missing is a 404", async () => {
    const mod = await import("@/app/circuits/[slug]/page")

    await expect(mod.default({ params: slugParams })).rejects.toThrow(
      "NEXT_NOT_FOUND"
    )
  })
})

describe("a failed read fails the render of the series and travel hub pages", () => {
  it("series page: a failed calendar read is not an empty calendar", async () => {
    const mod = await import("@/app/series/[slug]/page")
    fn("getSeriesBySlugAction").mockResolvedValue(
      ok({ id: "s1", slug: "f1", name: "Formula 1", isActive: true })
    )
    fn("getSeriesCalendarAction").mockResolvedValue(failed("Failed"))

    await expect(
      mod.default({ params: params({ slug: "f1" }) })
    ).rejects.toMatchObject(loaderError("getSeriesCalendarAction"))
  })

  it("series page: a failed series read is not a 404", async () => {
    const mod = await import("@/app/series/[slug]/page")
    fn("getSeriesBySlugAction").mockRejectedValue(
      new mocks.DataLoaderErrorStub("getSeriesBySlugAction")
    )

    await expect(
      mod.default({ params: params({ slug: "f1" }) })
    ).rejects.toMatchObject({ name: "DataLoaderError" })
  })

  it("series page: a series that is really missing is a 404", async () => {
    const mod = await import("@/app/series/[slug]/page")

    await expect(
      mod.default({ params: params({ slug: "no-such-series" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND")
  })

  it("travel hub", async () => {
    const { TravelHubPage } = await import(
      "@/components/travel-hubs/travel-hub-page"
    )
    for (const loader of ["getHubCircuitsAction", "getRacesAction"] as const) {
      resetLoaders()
      fn(loader).mockResolvedValue(failed("Failed"))

      await expect(TravelHubPage({ slug: "hotels" })).rejects.toMatchObject(
        loaderError(loader)
      )
    }
  })

  it("travel hub renders with an empty store", async () => {
    const { TravelHubPage } = await import(
      "@/components/travel-hubs/travel-hub-page"
    )

    await expect(TravelHubPage({ slug: "hotels" })).resolves.toBeTruthy()
  })
})

const RACE = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  circuit_id: "c1",
  series_id: "s1",
  series: {
    id: "s1",
    name: "Formula 1",
    short_name: "F1",
    slug: "f1",
    event_noun: "Grand Prix",
    accent_color: null
  },
  name: "Monaco Grand Prix",
  date: "2027-05-23T13:00:00.000Z",
  season: 2027,
  round: 8,
  planned_round: null,
  country: "Monaco",
  description: null,
  cancellation_reason: null,
  weekend_start: null,
  weekend_end: null,
  status: "upcoming",
  slug: "monaco-grand-prix-2027",
  is_sprint_weekend: false,
  openf1_meeting_key: null,
  openf1_session_key: null,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  circuit: {
    id: "c1",
    name: "Circuit de Monaco",
    country: "Monaco",
    location: "Monte Carlo",
    latitude: 43.7347,
    longitude: 7.4206,
    image_url: null,
    track_map_url: null,
    openf1_key: null,
    openf1_short_name: null,
    timezone_id: "Europe/Monaco",
    timezone_name: null,
    website_url: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z"
  },
  supporting_series: []
}

describe("a failed read fails the render of the race page", () => {
  const raceParams = params({ id: "monaco-grand-prix-2027" })

  it("is not a 404 when the race read fails", async () => {
    const mod = await import("@/app/races/[id]/page")
    fn("getRaceBySlugAction").mockRejectedValue(
      new mocks.DataLoaderErrorStub("getRaceBySlugAction")
    )

    await expect(mod.default({ params: raceParams })).rejects.toMatchObject({
      name: "DataLoaderError"
    })
    await expect(
      mod.generateMetadata({ params: raceParams })
    ).rejects.toMatchObject({ name: "DataLoaderError" })
  })

  it("fails the hero when the ticket read fails instead of showing no tickets", async () => {
    const mod = await import("@/app/races/[id]/page")
    fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))
    fn("getRaceTicketsAction").mockResolvedValue(failed("Failed"))

    await expect(mod.default({ params: raceParams })).rejects.toMatchObject(
      loaderError("getRaceTicketsAction")
    )
  })

  it("renders the hero for a race with no tickets", async () => {
    const mod = await import("@/app/races/[id]/page")
    fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))

    await expect(mod.default({ params: raceParams })).resolves.toBeTruthy()
  })

  const CIRCUIT = {
    id: "c1",
    name: "Circuit de Monaco",
    country: "Monaco",
    location: "Monte Carlo",
    latitude: "43.7347",
    longitude: "7.4206",
    imageUrl: null,
    trackMapUrl: null,
    openf1Key: null,
    openf1ShortName: null,
    timezoneId: "Europe/Monaco",
    timezoneName: null,
    websiteUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    details: undefined,
    airports: [],
    locations: [],
    local_attractions: [],
    transport_info: []
  }

  /** Renders the section below the hero, which sits in a Suspense boundary. */
  async function renderDetails() {
    const mod = await import("@/app/races/[id]/page")
    const tree = await mod.default({ params: raceParams })
    const children = ([] as ReactElement<{ children?: unknown }>[]).concat(
      tree.props.children
    )
    const boundary = children.find(child => child?.type === Suspense)!
    const details = boundary.props.children as ReactElement<unknown> & {
      type: (props: unknown) => Promise<ReactElement<{ coverage: unknown }>>
    }
    return details.type(details.props)
  }

  it.each([
    ["getCircuitWithDetailsAction", "throws"],
    ["getPublicCoverageSummariesAction", "throws"],
    ["getGrandstandsByCircuitAction", "throws"],
    ["getHubCircuitsAction", "throws"],
    ["getRacePackagesAction", "throws"],
    ["getRaceHistoryAction", "throws"],
    ["getRacesAction", "envelope"],
    ["getReviewsAction", "envelope"]
  ] as const)(
    "fails the details section when %s fails (%s)",
    async (loader, how) => {
      fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))
      fn("getCircuitWithDetailsAction").mockResolvedValue(ok(CIRCUIT))
      if (how === "throws") {
        fn(loader).mockRejectedValue(new mocks.DataLoaderErrorStub(loader))
      } else {
        fn(loader).mockResolvedValue(failed("Failed"))
      }

      await expect(renderDetails()).rejects.toMatchObject(loaderError(loader))
    }
  )

  it("is a 404 when the circuit is really missing", async () => {
    fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))

    await expect(renderDetails()).rejects.toThrow("NEXT_NOT_FOUND")
  })

  it("starts every read before the first one answers", async () => {
    const mod = await import("@/app/races/[id]/page")
    fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))
    let answerTickets: (value: unknown) => void = () => undefined
    fn("getRaceTicketsAction").mockReturnValue(
      new Promise(resolve => {
        answerTickets = resolve
      })
    )
    const page = mod.default({ params: raceParams })
    await vi.waitFor(() =>
      expect(fn("getRaceTicketsAction")).toHaveBeenCalled()
    )
    for (const loader of [
      "getCircuitWithDetailsAction",
      "getRaceHistoryAction",
      "getPublicCoverageSummariesAction",
      "getGrandstandsByCircuitAction",
      "getHubCircuitsAction",
      "getReviewsAction",
      "getRacePackagesAction",
      "getRacesAction"
    ] as const) {
      expect(fn(loader), loader).toHaveBeenCalled()
    }
    answerTickets(ok([]))
    await page
  })

  it("asks about ticket listings only when there is no ticket row", async () => {
    const mod = await import("@/app/races/[id]/page")
    fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))
    await mod.default({ params: raceParams })
    expect(fn("raceHasTicketListingsAction")).toHaveBeenCalledTimes(1)

    fn("raceHasTicketListingsAction").mockClear()
    fn("getRaceTicketsAction").mockResolvedValue(
      ok([
        {
          id: 1,
          raceId: RACE.id,
          title: "Grandstand K",
          description: "",
          ticketType: "three_day",
          availability: "available",
          resellerUrl: "https://example.com",
          currentPrice: null,
          features: []
        }
      ])
    )
    await mod.default({ params: raceParams })
    expect(fn("raceHasTicketListingsAction")).not.toHaveBeenCalled()
  })

  it("renders the same page again when only the read time moved", async () => {
    fn("getRaceBySlugAction").mockResolvedValue(ok(RACE))
    fn("getCircuitWithDetailsAction").mockResolvedValue(ok(CIRCUIT))
    const coverageAt = (derivedAt: string) =>
      ok([
        {
          raceId: RACE.id,
          tier: 2,
          liveOfferState: "missing",
          freshUntil: "2099-01-01T00:00:00.000Z",
          derivedAt
        }
      ])
    fn("getPublicCoverageSummariesAction").mockResolvedValue(
      coverageAt("2026-12-29T10:00:00.000Z")
    )
    const first = await renderDetails()
    fn("getPublicCoverageSummariesAction").mockResolvedValue(
      coverageAt("2026-12-29T10:10:00.000Z")
    )
    const second = await renderDetails()

    expect(first.props.coverage).toMatchObject({ tier: 2 })
    expect(second.props.coverage).toEqual(first.props.coverage)
  })

  it("is a 404 when the race is really missing", async () => {
    const mod = await import("@/app/races/[id]/page")

    await expect(mod.default({ params: raceParams })).rejects.toThrow(
      "NEXT_NOT_FOUND"
    )
  })
})

describe("the sitemap", () => {
  it("fails instead of dropping every dynamic route when a read fails", async () => {
    const sitemap = (await import("@/app/sitemap")).default
    for (const loader of [
      "getHubCircuitsAction",
      "getCircuitsAction",
      "getCircuitsWithGrandstandsAction"
    ] as const) {
      resetLoaders()
      fn(loader).mockResolvedValue(failed("Failed"))

      await expect(sitemap()).rejects.toMatchObject(loaderError(loader))
    }
  })

  it("lists the static routes for an empty store", async () => {
    const sitemap = (await import("@/app/sitemap")).default

    const entries = await sitemap()
    expect(entries.length).toBeGreaterThan(0)
  })
})

describe("the home page", () => {
  it("fails its metadata when the race read fails", async () => {
    const mod = await import("@/app/(marketing)/page")
    fn("getRacesAction").mockResolvedValue(failed("Failed to get races"))

    await expect(mod.generateMetadata()).rejects.toMatchObject(
      loaderError("getRacesAction")
    )
  })

  it("builds its metadata from an empty calendar on the unseeded store", async () => {
    const mod = await import("@/app/(marketing)/page")

    await expect(mod.generateMetadata()).resolves.toBeTruthy()
  })
})
