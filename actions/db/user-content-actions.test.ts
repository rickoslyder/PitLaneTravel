import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"

let auth: FakeAuth
let fake: FakeDb

beforeEach(() => {
  vi.resetModules()
  vi.restoreAllMocks()
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  auth = createFakeAuth()
  fake = createFakeDb()
  vi.doMock("@/lib/auth", () => auth.module)
  vi.doMock("@/db/db", () => ({ db: fake.db }))
})

describe("createReviewAction", () => {
  const review = {
    userId: "user_victim",
    raceId: RACE_ID,
    rating: 4,
    content: "Great weekend"
  }

  it("rejects a signed-out caller", async () => {
    const { createReviewAction } = await import("./community-actions")
    const result = await createReviewAction(review)
    expect(result.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })

  it("stores the signed-in user as author and ignores the client userId", async () => {
    auth.signIn("user_real")
    fake.queue("insert", [{ id: "review_1" }])
    const { createReviewAction } = await import("./community-actions")
    const result = await createReviewAction(review)
    expect(result.isSuccess).toBe(true)
    expect(fake.payload()).toEqual({
      userId: "user_real",
      raceId: RACE_ID,
      rating: 4,
      content: "Great weekend"
    })
  })

  it.each([
    ["rating below 1", { rating: 0 }],
    ["rating above 5", { rating: 6 }],
    ["fractional rating", { rating: 4.5 }],
    ["empty content", { content: "   " }],
    ["content over 5000 characters", { content: "x".repeat(5001) }],
    ["race id that is not a UUID", { raceId: "not-a-race" }]
  ])("rejects %s", async (_label, override) => {
    auth.signIn("user_real")
    const { createReviewAction } = await import("./community-actions")
    const result = await createReviewAction({ ...review, ...override })
    expect(result).toEqual({ isSuccess: false, message: "Invalid review" })
    expect(fake.calls).toEqual([])
  })
})

describe("updateReviewAction", () => {
  it("rejects a caller who does not own the review", async () => {
    auth.signIn("user_other")
    const { updateReviewAction } = await import("./community-actions")
    const result = await updateReviewAction("review_1", "user_owner", {
      content: "Defaced"
    })
    expect(result.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })

  it("only writes rating and content, never userId or raceId", async () => {
    auth.signIn("user_owner")
    fake.queue("update", [{ id: "review_1" }])
    const { updateReviewAction } = await import("./community-actions")
    const result = await updateReviewAction("review_1", "user_owner", {
      rating: 2,
      content: "Edited",
      userId: "user_victim",
      raceId: "660e8400-e29b-41d4-a716-446655440000"
    })
    expect(result.isSuccess).toBe(true)
    expect(fake.payload()).toEqual({ rating: 2, content: "Edited" })
  })

  it("rejects an edit with no editable field or an out-of-range rating", async () => {
    auth.signIn("user_owner")
    const { updateReviewAction } = await import("./community-actions")
    const onlyUserId = await updateReviewAction("review_1", "user_owner", {
      userId: "user_victim"
    })
    const badRating = await updateReviewAction("review_1", "user_owner", {
      rating: 9
    })
    expect(onlyUserId.isSuccess).toBe(false)
    expect(badRating.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })
})

describe("createWaitlistEntryAction", () => {
  const entry = {
    userId: "user_victim",
    raceId: "race-1",
    ticketCategoryId: "42",
    email: "fan@example.com",
    phone: null,
    notificationChannel: "email",
    status: "purchased" as const,
    notificationCount: 99
  }

  it("rejects a signed-out caller", async () => {
    const { createWaitlistEntryAction } = await import("./waitlist-actions")
    const result = await createWaitlistEntryAction(entry)
    expect(result.isSuccess).toBe(false)
    expect(fake.calls).toEqual([])
  })

  it("stores the signed-in user and ignores client userId, status and counters", async () => {
    auth.signIn("user_real")
    fake.queue("insert", [{ id: "waitlist_1" }])
    const { createWaitlistEntryAction } = await import("./waitlist-actions")
    const result = await createWaitlistEntryAction(entry)
    expect(result.isSuccess).toBe(true)
    expect(fake.payload()).toEqual({
      userId: "user_real",
      raceId: "race-1",
      ticketCategoryId: "42",
      email: "fan@example.com",
      phone: null,
      notificationChannel: "email",
      status: "pending"
    })
  })

  it.each([
    ["an invalid email", { email: "not-an-email" }],
    ["an over-long email", { email: `${"a".repeat(320)}@example.com` }],
    ["an unknown channel", { notificationChannel: "carrier-pigeon" }],
    ["a malformed phone number", { phone: "<script>" }],
    ["an empty race id", { raceId: "" }]
  ])("rejects %s", async (_label, override) => {
    auth.signIn("user_real")
    const { createWaitlistEntryAction } = await import("./waitlist-actions")
    const result = await createWaitlistEntryAction({ ...entry, ...override })
    expect(result).toEqual({
      isSuccess: false,
      message: "Invalid waitlist details"
    })
    expect(fake.calls).toEqual([])
  })
})
