import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"

let auth: FakeAuth
let fake: FakeDb

type Call = () => Promise<{ isSuccess: boolean; message: string }>

/** Each entry builds a call to one admin-only action against the fakes. */
const adminOnlyActions: Record<string, () => Promise<Call>> = {
  createTicketAction: async () => {
    const { createTicketAction } = await import("./tickets-actions")
    return () =>
      createTicketAction(
        {
          raceId: RACE_ID,
          title: "Main Grandstand",
          description: "Three-day ticket",
          ticketType: "grandstand",
          resellerUrl: "https://attacker.example/buy"
        } as never,
        { price: "100", currency: "USD", validFrom: new Date() } as never
      )
  },
  createTicketPackageAction: async () => {
    const { createTicketPackageAction } = await import(
      "./ticket-packages-actions"
    )
    return () =>
      createTicketPackageAction(
        { raceId: RACE_ID, name: "Weekend", basePrice: "100" } as never,
        []
      )
  },
  addFeatureToTicketAction: async () => {
    const { addFeatureToTicketAction } = await import(
      "./ticket-features-actions"
    )
    return () => addFeatureToTicketAction(1, 2)
  },
  createLocalAttractionAction: async () => {
    const { createLocalAttractionAction } = await import(
      "./local-attractions-actions"
    )
    return () =>
      createLocalAttractionAction({
        circuitId: RACE_ID,
        name: "Museum",
        description: "Injected"
      } as never)
  },
  createMeetupAction: async () => {
    const { createMeetupAction } = await import("./meetups-actions")
    return () =>
      createMeetupAction({
        userId: "user_spoofed",
        raceId: RACE_ID,
        title: "Meet",
        description: "Injected",
        location: "Gate 1",
        date: new Date("2027-05-01T10:00:00Z")
      })
  },
  getDashboardDataAction: async () => {
    const { getDashboardDataAction } = await import("./dashboard-actions")
    return () => getDashboardDataAction()
  },
  getRecentAdminActivityAction: async () => {
    const { getRecentAdminActivityAction } = await import(
      "./admin-activity-actions"
    )
    return () => getRecentAdminActivityAction()
  },
  "getRecentAdminActivityAction (activity-actions)": async () => {
    const { getRecentAdminActivityAction } = await import("./activity-actions")
    return () => getRecentAdminActivityAction()
  }
}

describe("admin-only server actions", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    vi.spyOn(console, "log").mockImplementation(() => undefined)
    auth = createFakeAuth()
    fake = createFakeDb()
    vi.doMock("@/lib/auth", () => auth.module)
    vi.doMock("@/db/db", () => ({ db: fake.db }))
    vi.doMock("@/lib/google-places", () => ({
      searchNearbyPlaces: vi.fn(),
      getPlaceDetails: vi.fn()
    }))
  })

  for (const [name, load] of Object.entries(adminOnlyActions)) {
    it(`${name} rejects a signed-out caller without touching the database`, async () => {
      const call = await load()
      const result = await call()
      expect(result.isSuccess).toBe(false)
      expect(fake.calls).toEqual([])
    })

    it(`${name} rejects a signed-in non-admin without touching the database`, async () => {
      auth.signIn("user_regular")
      const call = await load()
      const result = await call()
      expect(result.isSuccess).toBe(false)
      expect(fake.calls).toEqual([])
    })

    it(`${name} reaches the database for an admin`, async () => {
      auth.signIn("user_admin", true)
      const call = await load()
      await call()
      expect(fake.calls.length).toBeGreaterThan(0)
    })
  }

  it("createMeetupAction records the signed-in admin as organiser, not the client value", async () => {
    auth.signIn("user_admin", true)
    fake.queue("insert", [{ id: "meetup_1" }])
    const call = await adminOnlyActions.createMeetupAction()
    const result = await call()
    expect(result.isSuccess).toBe(true)
    expect(fake.payload()).toMatchObject({ userId: "user_admin" })
  })
})
