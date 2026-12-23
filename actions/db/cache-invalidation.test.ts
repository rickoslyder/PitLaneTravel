import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const UUID_A = "550e8400-e29b-41d4-a716-446655440000"
const UUID_B = "660e8400-e29b-41d4-a716-446655440000"

let auth: FakeAuth
let fake: FakeDb
let revalidateTagMock: ReturnType<typeof vi.fn>
let revalidatePathMock: ReturnType<typeof vi.fn>
let unstableCacheMock: ReturnType<typeof vi.fn>

describe("admin mutation cache invalidation", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    vi.spyOn(console, "log").mockImplementation(() => undefined)

    auth = createFakeAuth()
    fake = createFakeDb()
    revalidateTagMock = vi.fn()
    revalidatePathMock = vi.fn()
    unstableCacheMock = vi.fn((fn: (...args: unknown[]) => unknown) => fn)

    vi.doMock("@/lib/auth", () => auth.module)
    vi.doMock("@/db/db", () => ({ db: fake.db }))
    vi.doMock("next/cache", () => ({
      revalidateTag: revalidateTagMock,
      revalidatePath: revalidatePathMock,
      unstable_cache: unstableCacheMock
    }))
    vi.doMock("@/lib/google-places", () => ({
      searchNearbyPlaces: vi.fn(),
      getPlaceDetails: vi.fn()
    }))
  })

  it("invalidates race, hub, calendar, package and sitemap tags on race create/update/delete", async () => {
    auth.signIn("user_admin", true)
    const { createRaceAction, updateRaceAction, deleteRaceAction } =
      await import("./races-actions")

    fake.queue("insert", [{ id: UUID_A }])
    const created = await createRaceAction({
      name: "Test GP",
      date: new Date("2027-06-01T12:00:00Z"),
      season: 2027,
      round: 5,
      country: "Italy",
      circuitId: UUID_B,
      seriesId: UUID_A,
      status: "upcoming",
      isSprintWeekend: false
    })
    expect(created.isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        "races",
        "hub-circuits",
        "series-calendar",
        "packages-availability",
        "sitemap"
      ])
    )
    expect(revalidatePathMock).toHaveBeenCalledWith("/sitemap.xml")

    revalidateTagMock.mockClear()
    revalidatePathMock.mockClear()
    fake.queue("update", [{ id: UUID_A }])
    const updated = await updateRaceAction(UUID_A, { name: "Updated GP" })
    expect(updated.isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("races")

    revalidateTagMock.mockClear()
    const deleted = await deleteRaceAction(UUID_A)
    expect(deleted.isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("races")
  })

  it("does not invalidate tags when a non-admin mutation is rejected", async () => {
    auth.signIn("user_regular", false)
    const { updateRaceAction } = await import("./races-actions")
    const result = await updateRaceAction(UUID_A, { name: "Nope" })
    expect(result.isSuccess).toBe(false)
    expect(revalidateTagMock).not.toHaveBeenCalled()
    expect(revalidatePathMock).not.toHaveBeenCalled()
  })

  it("invalidates circuit, hub, race, grandstand, calendar and sitemap tags on circuit mutations", async () => {
    auth.signIn("user_admin", true)
    const { createCircuitAction, updateCircuitAction } = await import(
      "./circuits-actions"
    )

    fake.queue("insert", [{ id: UUID_A }])
    const created = await createCircuitAction({
      name: "Monza",
      location: "Monza",
      country: "Italy",
      latitude: "45.6156",
      longitude: "9.2811"
    } as never)
    expect(created.isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        "circuits",
        "hub-circuits",
        "races",
        "grandstands",
        "series-calendar",
        "sitemap"
      ])
    )

    revalidateTagMock.mockClear()
    fake.queue("update", [{ id: UUID_A }])
    const updated = await updateCircuitAction(UUID_A, { location: "Lombardy" })
    expect(updated.isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("circuits")
  })

  it("invalidates grandstand and sitemap tags on grandstand mutations", async () => {
    auth.signIn("user_admin", true)
    const {
      createGrandstandAction,
      updateGrandstandAction,
      deleteGrandstandAction
    } = await import("./grandstands-actions")

    fake.queue("insert", [{ id: UUID_A }])
    expect(
      (await createGrandstandAction({ circuitId: UUID_B, name: "Main" } as never))
        .isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining(["grandstands", "sitemap"])
    )

    revalidateTagMock.mockClear()
    fake.queue("update", [{ id: UUID_A }])
    expect((await updateGrandstandAction(UUID_A, { name: "North" })).isSuccess).toBe(
      true
    )
    expect(revalidateTagMock.mock.calls.flat()).toContain("grandstands")

    revalidateTagMock.mockClear()
    expect((await deleteGrandstandAction(UUID_A)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("grandstands")
  })

  it("invalidates attraction and circuit tags on local attraction mutations", async () => {
    auth.signIn("user_admin", true)
    const {
      createLocalAttractionAction,
      updateLocalAttractionAction,
      deleteLocalAttractionAction
    } = await import("./local-attractions-actions")

    fake.queue("insert", [{ id: UUID_A }])
    expect(
      (
        await createLocalAttractionAction({
          circuitId: UUID_B,
          name: "Museum",
          description: "Track museum"
        } as never)
      ).isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining(["attractions", "circuits"])
    )

    revalidateTagMock.mockClear()
    fake.queue("update", [{ id: UUID_A }])
    expect(
      (await updateLocalAttractionAction(UUID_A, { name: "Updated" })).isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("attractions")

    revalidateTagMock.mockClear()
    expect((await deleteLocalAttractionAction(UUID_A)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("attractions")
  })

  it("invalidates transport, travel, circuit and sitemap tags on transport mutations", async () => {
    auth.signIn("user_admin", true)
    const {
      createTransportInfoAction,
      updateTransportInfoAction,
      deleteTransportInfoAction
    } = await import("./transport-info-actions")

    fake.queue("insert", [{ id: UUID_A }])
    expect(
      (
        await createTransportInfoAction({
          circuitId: UUID_B,
          type: "rail",
          name: "Train",
          description: "Direct train"
        } as never)
      ).isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        "transport",
        "circuit-travel",
        "circuits",
        "sitemap"
      ])
    )

    revalidateTagMock.mockClear()
    fake.queue("update", [{ id: UUID_A }])
    expect(
      (await updateTransportInfoAction(UUID_A, { name: "Express" })).isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("transport")

    revalidateTagMock.mockClear()
    expect((await deleteTransportInfoAction(UUID_A)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("transport")
  })

  it("invalidates circuit-travel, circuit, race and sitemap tags on circuit locations API and actions", async () => {
    auth.signIn("user_admin", true)
    const { POST } = await import("@/app/api/circuits/locations/route")

    fake.queue("insert", [{ id: UUID_A }])
    const response = await POST(
      new Request("https://example.com/api/circuits/locations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          circuitId: UUID_B,
          type: "airport",
          name: "Example Airport",
          latitude: "51.47",
          longitude: "-0.45",
          airportCode: "LHR"
        })
      })
    )
    expect(response.status).toBe(200)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        "circuit-travel",
        "circuits",
        "races",
        "sitemap"
      ])
    )

    revalidateTagMock.mockClear()
    const { deleteCircuitLocationAction } = await import(
      "./circuit-locations-actions"
    )
    expect((await deleteCircuitLocationAction(UUID_A)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("circuit-travel")
  })

  it("invalidates series and dependent tags on series mutations", async () => {
    auth.signIn("user_admin", true)
    const { createSeriesAction, updateSeriesAction, deleteSeriesAction } =
      await import("./series-actions")

    fake.queue("insert", [{ id: UUID_A }])
    expect(
      (
        await createSeriesAction({
          name: "Test Series",
          shortName: "TS",
          slug: "test-series",
          eventNoun: "race"
        } as never)
      ).isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        "series",
        "series-calendar",
        "races",
        "hub-circuits",
        "packages-availability",
        "sitemap"
      ])
    )

    revalidateTagMock.mockClear()
    fake.queue("update", [{ id: UUID_A }])
    expect((await updateSeriesAction(UUID_A, { name: "Updated" })).isSuccess).toBe(
      true
    )
    expect(revalidateTagMock.mock.calls.flat()).toContain("series")

    revalidateTagMock.mockClear()
    expect((await deleteSeriesAction(UUID_A)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("series")
  })

  it("invalidates ticket and package tags on ticket, feature and package mutations", async () => {
    auth.signIn("user_admin", true)
    const { updateTicketAction, deleteTicketAction } = await import(
      "./tickets-actions"
    )
    const { updateTicketPackageAction, deleteTicketPackageAction } =
      await import("./ticket-packages-actions")
    const { addFeatureToTicketAction } = await import(
      "./ticket-features-actions"
    )

    fake.queue("update", [{ id: 1 }])
    expect((await updateTicketAction(1, { title: "Updated" })).isSuccess).toBe(
      true
    )
    expect(revalidateTagMock.mock.calls.flat()).toContain("tickets")

    revalidateTagMock.mockClear()
    expect((await deleteTicketAction(1)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("tickets")

    revalidateTagMock.mockClear()
    fake.queue("update", [{ id: 1 }])
    expect(
      (await updateTicketPackageAction(1, { name: "VIP" })).isSuccess
    ).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining(["tickets", "packages-availability"])
    )

    revalidateTagMock.mockClear()
    expect((await deleteTicketPackageAction(1)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining(["tickets", "packages-availability"])
    )

    revalidateTagMock.mockClear()
    expect((await addFeatureToTicketAction(1, 2)).isSuccess).toBe(true)
    expect(revalidateTagMock.mock.calls.flat()).toContain("tickets")
  })

  it("guards POST /api/admin/revalidate with requireAdmin and flushes all public caches for admins", async () => {
    const { POST } = await import("@/app/api/admin/revalidate/route")

    const unauth = await POST(
      new Request("https://example.com/api/admin/revalidate", {
        method: "POST"
      })
    )
    expect(unauth.status).toBe(401)
    expect(revalidateTagMock).not.toHaveBeenCalled()

    auth.signIn("user_regular", false)
    const forbidden = await POST(
      new Request("https://example.com/api/admin/revalidate", {
        method: "POST"
      })
    )
    expect(forbidden.status).toBe(403)
    expect(revalidateTagMock).not.toHaveBeenCalled()

    auth.signIn("user_admin", true)
    const ok = await POST(
      new Request("https://example.com/api/admin/revalidate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paths: ["/circuits/albert-park-circuit"] })
      })
    )
    expect(ok.status).toBe(200)
    expect(revalidateTagMock.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        "races",
        "circuits",
        "hub-circuits",
        "grandstands",
        "tickets",
        "coverage",
        "sitemap"
      ])
    )
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/circuits/albert-park-circuit"
    )
  })
})

describe("public coverage missing-table caching", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-13T22:00:00.000Z"))
    vi.spyOn(console, "error").mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("throws for a missing coverage_evidence table and queries it once per 10 minutes across different race id sets", async () => {
    const missingTableError = Object.assign(
      new Error('relation "coverage_evidence" does not exist'),
      { code: "42P01" }
    )
    const select = vi.fn(() => {
      throw missingTableError
    })
    const cacheSpy = vi.fn((fn: (...args: unknown[]) => unknown) => fn)

    vi.doMock("@/db/db", () => ({ db: { select } }))
    vi.doMock("next/cache", () => ({
      unstable_cache: cacheSpy,
      revalidateTag: vi.fn(),
      revalidatePath: vi.fn()
    }))

    const { getPublicCoverageSummariesAction } = await import(
      "./public-coverage-actions"
    )

    expect(cacheSpy).toHaveBeenCalledWith(
      expect.any(Function),
      ["public", "coverage-summaries", "v2"],
      { tags: ["coverage"], revalidate: 600 }
    )

    // A failure is thrown, never returned as a value the data cache could keep.
    await expect(getPublicCoverageSummariesAction([UUID_A])).rejects.toMatchObject(
      { name: "DataLoaderError", loader: "getPublicCoverageSummariesAction" }
    )
    await expect(getPublicCoverageSummariesAction([UUID_B])).rejects.toMatchObject(
      { name: "DataLoaderError", loader: "getPublicCoverageSummariesAction" }
    )
    // The cooldown still spares the database a failing query per race id set.
    expect(select).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(10 * 60 * 1000 + 1)
    await expect(getPublicCoverageSummariesAction([UUID_B])).rejects.toThrow()
    expect(select).toHaveBeenCalledTimes(2)
  })
})
