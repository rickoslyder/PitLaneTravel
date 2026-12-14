import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const clerkAuthMock = vi.fn()
const onConflictDoNothingMock = vi.fn()
const valuesMock = vi.fn(() => ({
  onConflictDoNothing: onConflictDoNothingMock
}))
const insertMock = vi.fn(() => ({ values: valuesMock }))
const selectLimitMock = vi.fn()
const selectWhereMock = vi.fn(() => ({ limit: selectLimitMock }))
const selectLeftJoinMock = vi.fn()
const selectFromMock = vi.fn(() => ({
  where: selectWhereMock,
  leftJoin: selectLeftJoinMock
}))
const selectMock = vi.fn(() => ({ from: selectFromMock }))

describe("POST /api/circuits/update-timezones", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    clerkAuthMock.mockReset()
    onConflictDoNothingMock.mockReset()
    valuesMock.mockClear()
    insertMock.mockClear()
    selectLimitMock.mockReset()
    selectWhereMock.mockClear()
    selectLeftJoinMock.mockReset()
    selectFromMock.mockClear()
    selectMock.mockClear()

    vi.doMock("@clerk/nextjs/server", () => ({
      auth: () => clerkAuthMock(),
      clerkClient: vi.fn()
    }))
    vi.doMock("@/db/db", () => ({
      db: {
        insert: insertMock,
        select: selectMock
      }
    }))
    vi.doMock("next/cache", () => ({
      unstable_cache: (fn: unknown) => fn,
      revalidateTag: vi.fn(),
      revalidatePath: vi.fn()
    }))
  })

  it("rejects anonymous callers with 401 without inserting a profile or reading circuits", async () => {
    clerkAuthMock.mockResolvedValue({ userId: null })
    const { POST } = await import("./route")

    const response = await POST()

    expect(response.status).toBe(401)
    expect(await response.text()).toBe("Unauthorized")
    expect(insertMock).not.toHaveBeenCalled()
    expect(selectLeftJoinMock).not.toHaveBeenCalled()
  })

  it("ensures a non-admin profile for signed-in non-admins and still blocks them via admin check", async () => {
    clerkAuthMock.mockResolvedValue({ userId: "user_regular_tz" })
    onConflictDoNothingMock.mockResolvedValue(undefined)
    selectLimitMock.mockResolvedValue([{ isAdmin: false }])

    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { POST } = await import("./route")

    const response = await POST()

    expect(response.status).toBe(500)
    expect(await response.text()).toBe("Failed to update all circuit timezones")
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledWith(profilesTable)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_regular_tz",
      isAdmin: false
    })
    expect(onConflictDoNothingMock).toHaveBeenCalledWith({
      target: profilesTable.userId
    })
    expect(selectLeftJoinMock).not.toHaveBeenCalled()
  })

  it("ensures a profile and runs the timezone update for signed-in admins", async () => {
    clerkAuthMock.mockResolvedValue({ userId: "user_admin_tz" })
    onConflictDoNothingMock.mockResolvedValue(undefined)
    selectLimitMock.mockResolvedValue([{ isAdmin: true }])
    selectLeftJoinMock.mockResolvedValue([])

    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { POST } = await import("./route")

    const response = await POST()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      message: "Successfully updated all circuit timezones"
    })
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledWith(profilesTable)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_admin_tz",
      isAdmin: false
    })
    expect(selectLeftJoinMock).toHaveBeenCalledTimes(1)
  })
})
