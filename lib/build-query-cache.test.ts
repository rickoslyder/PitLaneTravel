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

  it("shares one read between concurrent and later callers", async () => {
    const { buildOnce } = await load()
    const query = vi.fn(async () => ROWS)

    const [first, second] = await Promise.all([
      buildOnce("rows", query),
      buildOnce("rows", query)
    ])
    const third = await buildOnce("rows", query)

    expect(query).toHaveBeenCalledTimes(1)
    expect(second).toBe(first)
    expect(third).toBe(first)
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

    const [a, b, none] = await Promise.all(["a", "b", "z"].map(forParent))

    expect(a.map(row => row.id)).toEqual(["1", "3"])
    expect(b.map(row => row.id)).toEqual(["2"])
    expect(none).toEqual([])
    expect(loadAll).toHaveBeenCalledTimes(1)
    expect(loadOne).not.toHaveBeenCalled()
  })

  it("coalesces public reads by key and arguments, after Next's cache", async () => {
    const { cachedPublicRead } = await load()
    const query = vi.fn(async (id: string) => ({ id, at: new Date(0) }))
    const read = cachedPublicRead(query, ["public", "thing"], {
      tags: ["races"]
    })

    const [a, again, b] = await Promise.all([read("a"), read("a"), read("b")])

    expect(query.mock.calls).toEqual([["a"], ["b"]])
    // Every caller still goes through unstable_cache, which tags its page.
    expect(unstableCache.calls).toBe(3)
    expect(a).toEqual({ id: "a", at: new Date(0) })
    expect(b.id).toBe("b")
    // Each caller gets its own copy, so one page cannot change another's data.
    expect(again).not.toBe(a)
  })
})

describe("outside the build", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PHASE", "phase-production-server")
  })

  it("runs every read and queries one parent's rows", async () => {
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
    await Promise.all([read(), read()])
    expect(fresh).toHaveBeenCalledTimes(2)
  })
})
