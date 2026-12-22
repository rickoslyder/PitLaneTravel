import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("db lazy DATABASE_URL boundary", () => {
  const originalDatabaseUrl = process.env.DATABASE_URL
  const originalNextPhase = process.env.NEXT_PHASE

  beforeEach(() => {
    vi.resetModules()
    delete process.env.DATABASE_URL
    delete process.env.NEXT_PHASE
    delete (globalThis as { _db?: unknown })._db
    delete (globalThis as { _client?: unknown })._client
  })

  afterEach(() => {
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl
    }
    if (originalNextPhase === undefined) {
      delete process.env.NEXT_PHASE
    } else {
      process.env.NEXT_PHASE = originalNextPhase
    }
    delete (globalThis as { _db?: unknown })._db
    delete (globalThis as { _client?: unknown })._client
  })

  it("imports without throwing when DATABASE_URL is absent", async () => {
    await expect(import("./db")).resolves.toHaveProperty("db")
  })

  it("fails closed on first db API use when DATABASE_URL is absent, before network access", async () => {
    const postgres = vi.fn()
    vi.doMock("postgres", () => ({ default: postgres }))
    const { MissingServerEnvError } = await import("@/config/server-env")
    const { db } = await import("./db")
    try {
      db.select()
      throw new Error("expected MissingServerEnvError")
    } catch (error) {
      expect(error).toBeInstanceOf(MissingServerEnvError)
      expect((error as { key: string }).key).toBe("DATABASE_URL")
      expect((error as Error).message).toBe("DATABASE_URL is required")
    }
    expect(postgres).not.toHaveBeenCalled()
  })

  it("initializes the real postgres client on first db API use when DATABASE_URL is present", async () => {
    const url = "postgres://present.invalid/db"
    process.env.DATABASE_URL = url
    const client = { end: vi.fn() }
    const postgres = vi.fn((..._args: unknown[]) => client)
    const drizzleDb = { select: vi.fn(() => "select-builder") }
    const drizzle = vi.fn((..._args: unknown[]) => drizzleDb)
    vi.doMock("postgres", () => ({ default: postgres }))
    vi.doMock("drizzle-orm/postgres-js", () => ({ drizzle }))
    const { db } = await import("./db")
    expect(postgres).not.toHaveBeenCalled()
    expect(db.select()).toBe("select-builder")
    expect(postgres).toHaveBeenCalledTimes(1)
    expect(postgres.mock.calls[0]?.[0]).toBe(url)
    expect(drizzle).toHaveBeenCalledTimes(1)
    expect(drizzle.mock.calls[0]?.[0]).toBe(client)
  })

  it("uses the tight build pool during the Next.js production build phase", async () => {
    process.env.DATABASE_URL = "postgres://present.invalid/db"
    process.env.NEXT_PHASE = "phase-production-build"
    const client = { end: vi.fn() }
    const postgres = vi.fn((..._args: unknown[]) => client)
    const drizzleDb = { select: vi.fn(() => "select-builder") }
    const drizzle = vi.fn((..._args: unknown[]) => drizzleDb)
    vi.doMock("postgres", () => ({ default: postgres }))
    vi.doMock("drizzle-orm/postgres-js", () => ({ drizzle }))
    const { db } = await import("./db")
    expect(db.select()).toBe("select-builder")
    expect(postgres).toHaveBeenCalledTimes(1)
    expect(postgres.mock.calls[0]?.[1]).toEqual({
      max: 3,
      idle_timeout: 5,
      connect_timeout: 10,
      prepare: false
    })
  })

  it("keeps the runtime pool outside the build phase", async () => {
    const { getPoolOptions } = await import("./db")
    expect(getPoolOptions({ NEXT_PHASE: "phase-production-build" })).toEqual({
      max: 3,
      idle_timeout: 5,
      connect_timeout: 10,
      prepare: false
    })
    expect(getPoolOptions({ NEXT_PHASE: "phase-production-server" })).toEqual({
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false
    })
    expect(getPoolOptions({})).toEqual({
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false
    })
  })
  it("recycles the build pool on request and never touches the runtime pool", async () => {
    process.env.DATABASE_URL = "postgres://present.invalid/db"
    process.env.NEXT_PHASE = "phase-production-build"
    const clients: { end: ReturnType<typeof vi.fn> }[] = []
    const postgres = vi.fn((..._args: unknown[]) => {
      const client = { end: vi.fn(async () => {}) }
      clients.push(client)
      return client
    })
    vi.doMock("postgres", () => ({ default: postgres }))
    vi.doMock("drizzle-orm/postgres-js", () => ({
      drizzle: vi.fn(() => ({ select: vi.fn(() => "select-builder") }))
    }))
    const { db, resetBuildConnection } = await import("./db")
    db.select()
    expect(postgres).toHaveBeenCalledTimes(1)

    await resetBuildConnection({ NEXT_PHASE: "phase-production-server" })
    expect(clients[0].end).not.toHaveBeenCalled()
    db.select()
    expect(postgres).toHaveBeenCalledTimes(1)

    await resetBuildConnection()
    expect(clients[0].end).toHaveBeenCalledWith({ timeout: 5 })
    db.select()
    expect(postgres).toHaveBeenCalledTimes(2)
  })
})
