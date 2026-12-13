import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const ITINERARY = "550e8400-e29b-41d4-a716-446655440000"
const OTHER_ITINERARY = "660e8400-e29b-41d4-a716-446655440000"
const ACTIVITY = "770e8400-e29b-41d4-a716-446655440000"

let auth: FakeAuth
let fake: FakeDb

/** Queue the two ownership lookups: activity -> itinerary -> owner. */
function activityOwnedBy(ownerId: string, activityIds = [ACTIVITY]) {
  fake.queue(
    "select",
    activityIds.map(id => ({ id, itineraryId: ITINERARY }))
  )
  fake.queue("select", [{ id: ITINERARY, userId: ownerId }])
}

beforeEach(() => {
  vi.resetModules()
  vi.restoreAllMocks()
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  auth = createFakeAuth()
  fake = createFakeDb()
  vi.doMock("@/lib/auth", () => auth.module)
  vi.doMock("@/db/db", () => ({ db: fake.db }))
})

describe("activity actions check the parent itinerary's owner", () => {
  it("rejects every action for a signed-out caller with no writes", async () => {
    const actions = await import("./activities-actions")
    activityOwnedBy("user_owner")
    const results = [
      await actions.updateActivityAction(ACTIVITY, { name: "x" }),
      await actions.deleteActivityAction(ACTIVITY),
      await actions.bulkDeleteActivitiesAction([ACTIVITY]),
      await actions.createActivityAction({
        itineraryId: ITINERARY,
        name: "x",
        type: "food"
      })
    ]
    expect(results.every(result => !result.isSuccess)).toBe(true)
    expect(fake.writes()).toEqual([])
  })

  it("rejects update by a signed-in user who does not own the itinerary", async () => {
    auth.signIn("user_other")
    activityOwnedBy("user_owner")
    const { updateActivityAction } = await import("./activities-actions")
    const result = await updateActivityAction(ACTIVITY, { name: "Defaced" })
    expect(result.isSuccess).toBe(false)
    expect(fake.writes()).toEqual([])
  })

  it("rejects delete by a signed-in user who does not own the itinerary", async () => {
    auth.signIn("user_other")
    activityOwnedBy("user_owner")
    const { deleteActivityAction } = await import("./activities-actions")
    const result = await deleteActivityAction(ACTIVITY)
    expect(result.isSuccess).toBe(false)
    expect(fake.writes()).toEqual([])
  })

  it("rejects bulk update and bulk delete by a non-owner", async () => {
    auth.signIn("user_other")
    const actions = await import("./activities-actions")
    activityOwnedBy("user_owner")
    const updated = await actions.bulkUpdateActivitiesAction([
      { id: ACTIVITY, data: { name: "Defaced" } }
    ])
    activityOwnedBy("user_owner")
    const deleted = await actions.bulkDeleteActivitiesAction([ACTIVITY])
    expect(updated.isSuccess).toBe(false)
    expect(deleted.isSuccess).toBe(false)
    expect(fake.writes()).toEqual([])
  })

  it("rejects creating an activity in someone else's itinerary", async () => {
    auth.signIn("user_other")
    fake.queue("select", [{ id: ITINERARY, userId: "user_owner" }])
    const { createActivityAction } = await import("./activities-actions")
    const result = await createActivityAction({
      itineraryId: ITINERARY,
      name: "Injected",
      type: "food"
    })
    expect(result.isSuccess).toBe(false)
    expect(fake.writes()).toEqual([])
  })

  it("rejects an activity id that does not exist", async () => {
    auth.signIn("user_owner")
    fake.queue("select", [])
    const { deleteActivityAction } = await import("./activities-actions")
    const result = await deleteActivityAction(ACTIVITY)
    expect(result.isSuccess).toBe(false)
    expect(fake.writes()).toEqual([])
  })

  it("lets the owner update, but never move the activity to another itinerary", async () => {
    auth.signIn("user_owner")
    activityOwnedBy("user_owner")
    fake.queue("update", [{ id: ACTIVITY }])
    const { updateActivityAction } = await import("./activities-actions")
    const result = await updateActivityAction(ACTIVITY, {
      name: "Dinner",
      itineraryId: OTHER_ITINERARY,
      id: "880e8400-e29b-41d4-a716-446655440000"
    })
    expect(result.isSuccess).toBe(true)
    expect(fake.payload()).toEqual({ name: "Dinner" })
  })

  it("rejects reading another user's itinerary activities", async () => {
    auth.signIn("user_other")
    fake.queue("select", [{ id: ITINERARY, userId: "user_owner" }])
    const { getItineraryActivitiesAction } = await import(
      "./activities-actions"
    )
    const result = await getItineraryActivitiesAction(ITINERARY)
    expect(result.isSuccess).toBe(false)
    expect(fake.calls).toHaveLength(1)
  })
})
