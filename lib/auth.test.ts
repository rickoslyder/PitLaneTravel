import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const authMock = vi.fn()
const onConflictDoNothingMock = vi.fn()
const valuesMock = vi.fn(() => ({
  onConflictDoNothing: onConflictDoNothingMock
}))
const insertMock = vi.fn(() => ({
  values: valuesMock
}))
const selectLimitMock = vi.fn()
const selectWhereMock = vi.fn(() => ({ limit: selectLimitMock }))
const selectFromMock = vi.fn(() => ({ where: selectWhereMock }))
const selectMock = vi.fn(() => ({ from: selectFromMock }))

describe("lazy profile creation in auth helpers", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    authMock.mockReset()
    onConflictDoNothingMock.mockReset()
    valuesMock.mockClear()
    insertMock.mockClear()
    selectLimitMock.mockReset()
    selectWhereMock.mockClear()
    selectFromMock.mockClear()
    selectMock.mockClear()

    vi.spyOn(console, "error").mockImplementation(() => undefined)
    vi.doMock("@clerk/nextjs/server", () => ({
      auth: () => authMock(),
      clerkClient: vi.fn()
    }))
    vi.doMock("@/db/db", () => ({
      db: {
        insert: insertMock,
        select: selectMock
      }
    }))
  })

  it("inserts a non-admin profile once per user with onConflictDoNothing", async () => {
    authMock.mockResolvedValue({ userId: "user_123" })
    onConflictDoNothingMock.mockResolvedValue(undefined)

    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { getAuthedUserId } = await import("./auth")

    await expect(getAuthedUserId()).resolves.toBe("user_123")
    await expect(getAuthedUserId()).resolves.toBe("user_123")

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledWith(profilesTable)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_123",
      isAdmin: false
    })
    expect(onConflictDoNothingMock).toHaveBeenCalledWith({
      target: profilesTable.userId
    })
  })

  it("deduplicates concurrent profile ensures for the same user", async () => {
    let resolveInsert: () => void = () => undefined
    onConflictDoNothingMock.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          resolveInsert = resolve
        })
    )

    const { ensureProfileForUser } = await import("@/db/queries/profiles")
    const first = ensureProfileForUser("user_concurrent")
    const second = ensureProfileForUser("user_concurrent")

    resolveInsert()
    await Promise.all([first, second])

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_concurrent",
      isAdmin: false
    })
  })

  it("never inserts or touches the DB for anonymous callers", async () => {
    authMock.mockResolvedValue({ userId: null })
    const { getAuthedUserId, requireAuth, AuthError } = await import("./auth")

    await expect(getAuthedUserId()).resolves.toBeNull()
    await expect(requireAuth()).rejects.toBeInstanceOf(AuthError)
    expect(insertMock).not.toHaveBeenCalled()

    authMock.mockRejectedValueOnce(new Error("clerkMiddleware was not run"))
    await expect(getAuthedUserId()).resolves.toBeNull()
    expect(insertMock).not.toHaveBeenCalled()
  })

  it("swallows and logs DB errors without blocking auth, and retries later", async () => {
    authMock.mockResolvedValue({ userId: "user_retry" })
    onConflictDoNothingMock.mockRejectedValueOnce(new Error("db offline"))
    onConflictDoNothingMock.mockResolvedValueOnce(undefined)

    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)
    const { requireAuth } = await import("./auth")

    await expect(requireAuth()).resolves.toBe("user_retry")
    expect(errorSpy).toHaveBeenCalledWith(
      "[Profiles] Failed to ensure profile for user:",
      expect.any(Error)
    )

    await expect(requireAuth()).resolves.toBe("user_retry")
    expect(insertMock).toHaveBeenCalledTimes(2)

    await expect(requireAuth()).resolves.toBe("user_retry")
    expect(insertMock).toHaveBeenCalledTimes(2)
  })

  it("never elevates admin when an existing row conflicts or when a new user is created", async () => {
    authMock.mockResolvedValue({ userId: "user_regular" })
    onConflictDoNothingMock.mockResolvedValue(undefined)
    selectLimitMock.mockResolvedValue([{ isAdmin: false }])

    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { requireAdmin, AuthError } = await import("./auth")

    await expect(requireAdmin()).rejects.toBeInstanceOf(AuthError)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_regular",
      isAdmin: false
    })
    expect(onConflictDoNothingMock).toHaveBeenCalledWith({
      target: profilesTable.userId
    })
  })
})
