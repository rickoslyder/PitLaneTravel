import { describe, expect, it, vi } from "vitest"
import {
  isTransientPoolError,
  retryTransientPoolError,
  TRANSIENT_RETRY_DELAYS_MS
} from "./transient-db-error"

const emaxconn = () =>
  Object.assign(
    new Error("(EMAXCONN) max client connections reached, limit: 200"),
    {
      code: "XX000"
    }
  )
const connectTimeout = () =>
  Object.assign(
    new Error("write CONNECT_TIMEOUT aws-0-eu-west-2.pooler.supabase.com:6543"),
    {
      code: "CONNECT_TIMEOUT"
    }
  )

const instant = () => vi.fn(async (_ms: number) => undefined)
const midJitter = () => 0.5

describe("isTransientPoolError", () => {
  it("recognises the pooler's client limit and a connect timeout", () => {
    expect(isTransientPoolError(emaxconn())).toBe(true)
    expect(isTransientPoolError(connectTimeout())).toBe(true)
  })

  it("looks through a wrapped cause", () => {
    expect(
      isTransientPoolError(new Error("Failed query", { cause: emaxconn() }))
    ).toBe(true)
  })

  it.each([
    ["a missing column", new Error('column "pros" does not exist')],
    [
      "an invalid uuid",
      Object.assign(new Error("invalid input syntax for type uuid"), {
        code: "22P02"
      })
    ],
    [
      "a missing table",
      Object.assign(new Error('relation "x" does not exist'), { code: "42P01" })
    ],
    ["a type error", new TypeError("b.map is not a function")],
    ["a string", "EMAXCONN"],
    ["nothing", undefined]
  ])("does not treat %s as transient", (_name, error) => {
    expect(isTransientPoolError(error)).toBe(false)
  })
})

describe("retryTransientPoolError", () => {
  it("returns the first answer without waiting", async () => {
    const run = vi.fn(async () => "rows")
    const sleep = instant()

    await expect(
      retryTransientPoolError(run, { sleep, isBuild: () => false })
    ).resolves.toBe("rows")
    expect(run).toHaveBeenCalledTimes(1)
    expect(sleep).not.toHaveBeenCalled()
  })

  it("retries a pooler error and returns the later answer", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined)
    const run = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(emaxconn())
      .mockRejectedValueOnce(connectTimeout())
      .mockResolvedValue("rows")
    const sleep = instant()

    await expect(
      retryTransientPoolError(run, {
        sleep,
        random: midJitter,
        isBuild: () => false
      })
    ).resolves.toBe("rows")
    expect(run).toHaveBeenCalledTimes(3)
    // Jitter 0.5 means 1x the base delay.
    expect(sleep.mock.calls.map(call => call[0])).toEqual(
      TRANSIENT_RETRY_DELAYS_MS.slice(0, 2)
    )
  })

  it("gives up after the bounded retries and throws the pooler error itself", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined)
    const error = emaxconn()
    const run = vi.fn(async () => {
      throw error
    })

    await expect(
      retryTransientPoolError(run, {
        sleep: instant(),
        isBuild: () => false
      })
    ).rejects.toBe(error)
    expect(run).toHaveBeenCalledTimes(1 + TRANSIENT_RETRY_DELAYS_MS.length)
  })

  it("never retries an error that is not a pooler error", async () => {
    const error = new Error('column "pros" does not exist')
    const run = vi.fn(async () => {
      throw error
    })
    const sleep = instant()

    await expect(
      retryTransientPoolError(run, { sleep, isBuild: () => false })
    ).rejects.toBe(error)
    expect(run).toHaveBeenCalledTimes(1)
    expect(sleep).not.toHaveBeenCalled()
  })

  it("runs once during next build, so a build still fails on a pooler error", async () => {
    const error = emaxconn()
    const run = vi.fn(async () => {
      throw error
    })
    const sleep = instant()

    await expect(
      retryTransientPoolError(run, { sleep, isBuild: () => true })
    ).rejects.toBe(error)
    expect(run).toHaveBeenCalledTimes(1)
    expect(sleep).not.toHaveBeenCalled()
  })

  it("treats NEXT_PHASE=phase-production-build as a build by default", async () => {
    const previous = process.env.NEXT_PHASE
    process.env.NEXT_PHASE = "phase-production-build"
    try {
      const run = vi.fn(async () => {
        throw emaxconn()
      })
      await expect(retryTransientPoolError(run)).rejects.toBeInstanceOf(Error)
      expect(run).toHaveBeenCalledTimes(1)
    } finally {
      if (previous === undefined) delete process.env.NEXT_PHASE
      else process.env.NEXT_PHASE = previous
    }
  })
})

describe("retry budget for a pooler that stays full for several seconds", () => {
  it("keeps retrying past the old two short retries and returns the later answer", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined)
    // Four refusals in a row: the earlier budget of two retries gave up here.
    const run = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(emaxconn())
      .mockRejectedValueOnce(emaxconn())
      .mockRejectedValueOnce(emaxconn())
      .mockRejectedValueOnce(emaxconn())
      .mockResolvedValue("rows")
    const sleep = instant()

    await expect(
      retryTransientPoolError(run, {
        sleep,
        random: midJitter,
        isBuild: () => false
      })
    ).resolves.toBe("rows")
    expect(run).toHaveBeenCalledTimes(5)
    expect(sleep.mock.calls.map(call => call[0])).toEqual([150, 400, 1000, 2000])
  })

  it("waits long enough to outlast a multi-second pooler saturation", () => {
    const total = TRANSIENT_RETRY_DELAYS_MS.reduce((sum, ms) => sum + ms, 0)
    // Middle jitter is 1x; the shortest jitter (0.5x) still spans over 3 s.
    expect(total).toBeGreaterThanOrEqual(7000)
    expect(total * 0.5).toBeGreaterThanOrEqual(3500)
  })

  it("still runs once during next build, however long the runtime budget is", async () => {
    const error = emaxconn()
    const run = vi.fn(async () => {
      throw error
    })
    const sleep = instant()

    await expect(
      retryTransientPoolError(run, { sleep, isBuild: () => true })
    ).rejects.toBe(error)
    expect(run).toHaveBeenCalledTimes(1)
    expect(sleep).not.toHaveBeenCalled()
  })
})
