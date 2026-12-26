import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const unstableCache = vi.hoisted(() => ({ calls: 0 }))

// Next's cache always misses here, and counts each page's call into it.
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  unstable_cache:
    (fn: (...args: unknown[]) => Promise<unknown>) =>
    (...args: unknown[]) => {
      unstableCache.calls += 1
      return fn(...args)
    }
}))

type Row = { id: string; parent: string }

const ROWS: Row[] = [
  { id: "1", parent: "a" },
  { id: "2", parent: "b" },
  { id: "3", parent: "a" }
]

async function load() {
  return {
    ...(await import("@/lib/build-query-cache")),
    ...(await import("@/lib/public-cache"))
  }
}

beforeEach(() => {
  vi.resetModules()
  unstableCache.calls = 0
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("during next build", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build")
  })

  it("reuses a finished read for later callers", async () => {
    const { buildOnce } = await load()
    const query = vi.fn(async () => ROWS)

    const first = await buildOnce("rows", query)
    const second = await buildOnce("rows", query)

    expect(query).toHaveBeenCalledTimes(1)
    expect(second).toBe(first)
  })

  it("does not share an unsettled read with a retried render", async () => {
    const { buildOnce } = await load()
    const stalled = new Promise<Row[]>(() => {})
    const query = vi
      .fn<() => Promise<Row[]>>()
      .mockImplementationOnce(() => stalled)
      .mockResolvedValueOnce(ROWS)

    const firstAttempt = buildOnce("rows", query)
    const retry = await Promise.race([
      buildOnce("rows", query),
      new Promise<"timeout">(resolve =>
        setTimeout(() => resolve("timeout"), 20)
      )
    ])

    expect(retry).toEqual(ROWS)
    expect(query).toHaveBeenCalledTimes(2)
    expect(firstAttempt).toBeInstanceOf(Promise)
  })

  it("forgets a failed read so the next caller retries", async () => {
    const { buildOnce } = await load()
    const query = vi
      .fn<() => Promise<Row[]>>()
      .mockRejectedValueOnce(new Error("pooler"))
      .mockResolvedValue(ROWS)

    await expect(buildOnce("rows", query)).rejects.toThrow("pooler")
    await expect(buildOnce("rows", query)).resolves.toEqual(ROWS)
    expect(query).toHaveBeenCalledTimes(2)
  })

  it("runs a lazy query builder once even though the read is raced and guarded", async () => {
    const { buildOnce } = await load()
    // Like a Drizzle query builder: nothing runs until `.then()` is called,
    // and every `.then()` (so every `.catch()`) runs the query again.
    let executions = 0
    const lazyQuery = () => {
      const builder = {
        then(
          onFulfilled?: ((value: Row[]) => unknown) | null,
          onRejected?: ((reason: unknown) => unknown) | null
        ) {
          executions += 1
          return Promise.resolve(ROWS).then(onFulfilled, onRejected)
        },
        catch(onRejected?: ((reason: unknown) => unknown) | null) {
          return builder.then(undefined, onRejected)
        }
      }
      return builder as unknown as Promise<Row[]>
    }

    await expect(buildOnce("lazy-rows", lazyQuery)).resolves.toEqual(ROWS)
    expect(executions).toBe(1)
  })

  it("reads a child table once for every parent", async () => {
    const { rowsForParent } = await load()
    const loadAll = vi.fn(async () => ROWS)
    const loadOne = vi.fn(async () => [] as Row[])
    const forParent = (parentId: string) =>
      rowsForParent<Row>({
        key: "children",
        parentId,
        parentIdOf: row => row.parent,
        loadAll,
        loadOne
      })

    const a = await forParent("a")
    const b = await forParent("b")
    const none = await forParent("z")

    expect(a.map(row => row.id)).toEqual(["1", "3"])
    expect(b.map(row => row.id)).toEqual(["2"])
    expect(none).toEqual([])
    expect(loadAll).toHaveBeenCalledTimes(1)
    expect(loadOne).not.toHaveBeenCalled()
  })

  it("reuses public reads by key and arguments after they settle", async () => {
    const { cachedPublicRead } = await load()
    const query = vi.fn(async (id: string) => ({ id, at: new Date(0) }))
    const read = cachedPublicRead(query, ["public", "thing"], {
      tags: ["races"]
    })

    const a = await read("a")
    const again = await read("a")
    const b = await read("b")

    expect(query.mock.calls).toEqual([["a"], ["b"]])
    // Every caller still goes through unstable_cache, which tags its page.
    expect(unstableCache.calls).toBe(3)
    expect(a).toEqual({ id: "a", at: new Date(0) })
    expect(b.id).toBe("b")
    // Each caller gets its own copy, so one page cannot change another's data.
    expect(again).not.toBe(a)
  })

  it("lets a retried public read start fresh after a stalled attempt", async () => {
    const { cachedPublicRead } = await load()
    const stalled = new Promise<Row[]>(() => {})
    const query = vi
      .fn<() => Promise<Row[]>>()
      .mockImplementationOnce(() => stalled)
      .mockResolvedValueOnce(ROWS)
    const read = cachedPublicRead(query, ["public", "stalled"], {
      tags: ["races"]
    })

    const firstAttempt = read()
    const retry = await Promise.race([
      read(),
      new Promise<"timeout">(resolve =>
        setTimeout(() => resolve("timeout"), 20)
      )
    ])

    expect(retry).toEqual(ROWS)
    expect(query).toHaveBeenCalledTimes(2)
    expect(firstAttempt).toBeInstanceOf(Promise)
  })
})

describe("outside the build", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PHASE", "phase-production-server")
  })

  it("passes build sharing through, queries one parent's rows, and shares only running public reads", async () => {
    const { buildOnce, rowsForParent, cachedPublicRead } = await load()
    const query = vi.fn(async () => ROWS)
    await Promise.all([buildOnce("rows", query), buildOnce("rows", query)])
    expect(query).toHaveBeenCalledTimes(2)

    const loadAll = vi.fn(async () => ROWS)
    const loadOne = vi.fn(async () => ROWS.slice(1, 2))
    await expect(
      rowsForParent<Row>({
        key: "children",
        parentId: "b",
        parentIdOf: row => row.parent,
        loadAll,
        loadOne
      })
    ).resolves.toEqual([ROWS[1]])
    expect(loadAll).not.toHaveBeenCalled()

    const fresh = vi.fn(async () => "value")
    const read = cachedPublicRead(fresh, ["public", "fresh"], {
      tags: ["races"]
    })
    // Concurrent request-time reads of one key share the running query (so a
    // burst of requests does not multiply it); a read that has settled is not
    // kept, so the next request reads again.
    await Promise.all([read(), read()])
    expect(fresh).toHaveBeenCalledTimes(1)
    await read()
    expect(fresh).toHaveBeenCalledTimes(2)
  })
})
