import { spawnSync } from "node:child_process"
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type Row = { id: string; at: Date }
type Cache = typeof import("@/lib/build-query-cache")

const ROWS: Row[] = [
  { id: "1", at: new Date("2026-05-15T12:00:00.000Z") },
  { id: "2", at: new Date("2026-07-09T08:30:00.000Z") }
]

const resetBuildConnection = vi.fn(async () => {})

let dir: string

/** One simulated build worker: its own module instance, so its own memory. */
async function worker(): Promise<Cache> {
  vi.resetModules()
  vi.doMock("@/db/db", () => ({ resetBuildConnection }))
  const cache = await import("@/lib/build-query-cache")
  Object.assign(cache.buildReadTuning, {
    timeoutMs: 40,
    attempts: 2,
    lockStaleMs: 60_000,
    waitLimitMs: 2_000,
    pollMs: 5
  })
  return cache
}

const delayed = <T>(value: T, ms: number) =>
  new Promise<T>(resolve => setTimeout(() => resolve(value), ms))

function lockFiles() {
  return readdirSync(dir).filter(name => name.endsWith(".lock"))
}

/**
 * The lock file the cache uses for `key`, found by letting a worker cache it
 * once. Leaves the directory empty of data, so the next read has to query.
 */
async function lockPathFor(key: string) {
  const probe = await worker()
  await probe.buildOnce(key, async () => "probe")
  const [data] = readdirSync(dir).filter(name => name.endsWith(".json"))
  rmSync(path.join(dir, data))
  return path.join(dir, data.replace(".json", ".lock"))
}

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "plt-build-cache-"))
  resetBuildConnection.mockClear()
  vi.stubEnv("NEXT_PHASE", "phase-production-build")
  vi.stubEnv("PLT_BUILD_DB_CACHE_DIR", dir)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.doUnmock("@/db/db")
  rmSync(dir, { recursive: true, force: true })
})

describe("build reads shared across workers", () => {
  it("runs one query for a key however many workers ask at once", async () => {
    const query = vi.fn(() => delayed(ROWS, 20))
    const workers = await Promise.all([worker(), worker(), worker()])

    const results = await Promise.all(
      workers.map(cache => cache.buildOnce("rows", query))
    )

    expect(query).toHaveBeenCalledTimes(1)
    for (const result of results) expect(result).toEqual(ROWS)
    expect(lockFiles()).toEqual([])
  })

  it("keeps dates as dates when another worker reads the file", async () => {
    const first = await worker()
    await first.buildOnce("rows", async () => ROWS)

    const second = await worker()
    const query = vi.fn(async () => [] as Row[])
    const rows = await second.buildOnce<Row[]>("rows", query)

    expect(query).not.toHaveBeenCalled()
    expect(rows[0].at).toBeInstanceOf(Date)
    expect(rows[0].at.toISOString()).toBe("2026-05-15T12:00:00.000Z")
    expect(rows).toEqual(ROWS)
  })

  it("queries different keys separately", async () => {
    const cache = await worker()
    const other = await worker()
    const a = vi.fn(async () => "a")
    const b = vi.fn(async () => "b")

    await expect(
      Promise.all([cache.buildOnce("a", a), other.buildOnce("b", b)])
    ).resolves.toEqual(["a", "b"])
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
  })

  it("shares rowsForParent reads, so every page's parent comes from one query", async () => {
    const loadAll = vi.fn(() => delayed(ROWS, 30))
    const loadOne = vi.fn(async () => [] as Row[])
    const pick = async (cache: Cache, id: string) =>
      cache.rowsForParent<Row>({
        key: "children",
        parentId: id,
        parentIdOf: row => row.id,
        loadAll,
        loadOne
      })

    const [a, b] = await Promise.all([
      pick(await worker(), "1"),
      pick(await worker(), "2")
    ])

    expect(loadAll).toHaveBeenCalledTimes(1)
    expect(loadOne).not.toHaveBeenCalled()
    expect(a.map(row => row.id)).toEqual(["1"])
    expect(b.map(row => row.id)).toEqual(["2"])
  })

  it("does not keep a failed read or its lock", async () => {
    const cache = await worker()
    const query = vi
      .fn<() => Promise<Row[]>>()
      .mockRejectedValueOnce(new Error("pooler"))
      .mockResolvedValue(ROWS)

    await expect(cache.buildOnce("rows", query)).rejects.toThrow("pooler")
    expect(lockFiles()).toEqual([])
    await expect(cache.buildOnce("rows", query)).resolves.toEqual(ROWS)
    expect(query).toHaveBeenCalledTimes(2)
  })

  it("takes over the lock of a process that died", async () => {
    const dead = spawnSync(process.execPath, ["-e", "0"])
    writeFileSync(await lockPathFor("rows"), `${dead.pid}:abc`)

    const cache = await worker()
    const query = vi.fn(async () => "fresh")
    const started = Date.now()
    await expect(cache.buildOnce("rows", query)).resolves.toBe("fresh")
    expect(query).toHaveBeenCalledTimes(1)
    expect(Date.now() - started).toBeLessThan(1_000)
  })

  it("takes over a lock that has been held too long", async () => {
    const lock = await lockPathFor("rows")
    // Held by a live process (this one), but long ago.
    writeFileSync(lock, `${process.pid}:abc`)
    const old = new Date(Date.now() - 120_000)
    utimesSync(lock, old, old)

    const cache = await worker()
    const query = vi.fn(async () => "fresh")
    await expect(cache.buildOnce("rows", query)).resolves.toBe("fresh")
    expect(query).toHaveBeenCalledTimes(1)
  })

  it("stops waiting for an owner that holds the lock but never finishes", async () => {
    const lock = await lockPathFor("rows")
    writeFileSync(lock, `${process.pid}:abc`)

    const cache = await worker()
    cache.buildReadTuning.waitLimitMs = 80
    const query = vi.fn(async () => "own read")
    await expect(cache.buildOnce("rows", query)).resolves.toBe("own read")
    expect(query).toHaveBeenCalledTimes(1)
    // The other owner's lock is left alone.
    expect(readFileSync(lock, "utf8")).toBe(`${process.pid}:abc`)
  })
})

describe("a read that never answers", () => {
  it("recycles the pool and reads again instead of holding the page", async () => {
    const cache = await worker()
    const stalled = new Promise<Row[]>(() => {})
    const query = vi
      .fn<() => Promise<Row[]>>()
      .mockImplementationOnce(() => stalled)
      .mockResolvedValueOnce(ROWS)

    await expect(cache.buildOnce("rows", query)).resolves.toEqual(ROWS)

    expect(query).toHaveBeenCalledTimes(2)
    expect(resetBuildConnection).toHaveBeenCalledTimes(1)
    expect(lockFiles()).toEqual([])
    // The answer is now on disk for every other worker.
    const other = await worker()
    const again = vi.fn(async () => [] as Row[])
    await expect(other.buildOnce("rows", again)).resolves.toEqual(ROWS)
    expect(again).not.toHaveBeenCalled()
  })

  it("fails after the last attempt without caching or leaving a lock", async () => {
    const cache = await worker()
    const query = vi.fn(() => new Promise<Row[]>(() => {}))

    await expect(cache.buildOnce("rows", query)).rejects.toThrow(
      /did not answer within 40ms/
    )

    expect(query).toHaveBeenCalledTimes(2)
    expect(resetBuildConnection).toHaveBeenCalledTimes(2)
    expect(lockFiles()).toEqual([])
    const retry = vi.fn(async () => ROWS)
    await expect(cache.buildOnce("rows", retry)).resolves.toEqual(ROWS)
  })

  it("ignores a late failure from an abandoned read", async () => {
    const cache = await worker()
    let rejectLate: (error: Error) => void = () => {}
    const query = vi
      .fn<() => Promise<Row[]>>()
      .mockImplementationOnce(
        () => new Promise<Row[]>((_, reject) => (rejectLate = reject))
      )
      .mockResolvedValueOnce(ROWS)

    await expect(cache.buildOnce("rows", query)).resolves.toEqual(ROWS)
    expect(() => rejectLate(new Error("socket closed"))).not.toThrow()
    await delayed(undefined, 10)
  })
})

describe("without a shared directory", () => {
  it("falls back to this worker's memory", async () => {
    vi.stubEnv("PLT_BUILD_DB_CACHE_DIR", "")
    const cache = await worker()
    const other = await worker()
    const query = vi.fn(async () => ROWS)

    await cache.buildOnce("rows", query)
    await cache.buildOnce("rows", query)
    await other.buildOnce("rows", query)

    expect(query).toHaveBeenCalledTimes(2)
  })

  it("does nothing outside the build", async () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-server")
    const cache = await worker()
    const query = vi.fn(async () => ROWS)

    await Promise.all([
      cache.buildOnce("rows", query),
      cache.buildOnce("rows", query)
    ])

    expect(query).toHaveBeenCalledTimes(2)
    expect(readdirSync(dir)).toEqual([])
  })
})

describe("next.config.mjs", () => {
  it("gives every build worker the shared directory the cache reads", async () => {
    const { BUILD_CACHE_DIR_ENV } = await import("@/lib/build-query-cache")
    const config = readFileSync(
      path.join(process.cwd(), "next.config.mjs"),
      "utf8"
    )
    expect(config).toContain(`process.env.${BUILD_CACHE_DIR_ENV}`)
    expect(config).toContain(".next/cache/plt-build-db")
  })
})
