import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TRANSIENT_RETRY_DELAYS_MS } from "@/lib/transient-db-error"

const unstableCacheMock = vi.fn()
const revalidateTagMock = vi.fn()
const revalidatePathMock = vi.fn()

vi.mock("next/cache", () => ({
  unstable_cache: (...args: unknown[]) => unstableCacheMock(...args),
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args)
}))

describe("lib/public-cache", () => {
  beforeEach(() => {
    vi.resetModules()
    unstableCacheMock.mockReset()
    revalidateTagMock.mockReset()
    revalidatePathMock.mockReset()
  })

  it("round-trips nested Date instances through JSON without altering ISO strings", async () => {
    const { encodeCachedDates, decodeCachedDates } = await import(
      "./public-cache"
    )
    const createdAt = new Date("2026-12-13T20:00:00.000Z")
    const input = {
      id: "race-1",
      isoString: "2026-12-13T20:00:00.000Z",
      createdAt,
      nested: [{ validFrom: createdAt, empty: null }]
    }

    const serialized = JSON.stringify(encodeCachedDates(input))
    const decoded = decodeCachedDates<typeof input>(JSON.parse(serialized))

    expect(decoded.createdAt).toBeInstanceOf(Date)
    expect(decoded.createdAt.toISOString()).toBe("2026-12-13T20:00:00.000Z")
    expect(decoded.nested[0].validFrom).toBeInstanceOf(Date)
    expect(decoded.nested[0].empty).toBeNull()
    expect(typeof decoded.isoString).toBe("string")
    expect(decoded.isoString).toBe("2026-12-13T20:00:00.000Z")
  })

  it("round-trips an Invalid Date instead of failing the whole read", async () => {
    const { encodeCachedDates, decodeCachedDates } = await import(
      "./public-cache"
    )
    const input = {
      id: "location-1",
      createdAt: new Date("infinity"),
      nested: [{ updatedAt: new Date(NaN), empty: null }]
    }

    const serialized = JSON.stringify(encodeCachedDates(input))
    const decoded = decodeCachedDates<typeof input>(JSON.parse(serialized))

    expect(decoded.id).toBe("location-1")
    expect(decoded.createdAt).toBeInstanceOf(Date)
    expect(Number.isNaN(decoded.createdAt.getTime())).toBe(true)
    expect(decoded.nested[0].updatedAt).toBeInstanceOf(Date)
    expect(Number.isNaN(decoded.nested[0].updatedAt.getTime())).toBe(true)
    expect(decoded.nested[0].empty).toBeNull()
  })

  it("keeps a cached read successful when one stored timestamp is invalid", async () => {
    unstableCacheMock.mockImplementation(
      (fn: (...args: unknown[]) => Promise<unknown>) =>
        async (...args: unknown[]) =>
          JSON.parse(JSON.stringify(await fn(...args)))
    )

    const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
      "./public-cache"
    )
    const load = cachedPublicRead(
      async () => [
        { id: "ok", createdAt: new Date("2026-12-13T20:00:00.000Z") },
        { id: "bad", createdAt: new Date("infinity") }
      ],
      ["public", "circuit-travel"],
      { tags: [PUBLIC_CACHE_TAGS.circuitTravel] }
    )

    const result = await load()

    expect(result[0].createdAt.toISOString()).toBe("2026-12-13T20:00:00.000Z")
    expect(result[1].id).toBe("bad")
    expect(result[1].createdAt).toBeInstanceOf(Date)
    expect(Number.isNaN(result[1].createdAt.getTime())).toBe(true)
  })

  it("passes keyParts, tags and default 3600s revalidate to unstable_cache and decodes cached JSON", async () => {
    unstableCacheMock.mockImplementation(
      (fn: (...args: unknown[]) => Promise<unknown>) =>
        async (...args: unknown[]) =>
          JSON.parse(JSON.stringify(await fn(...args)))
    )

    const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
      "./public-cache"
    )
    const now = new Date("2027-03-01T12:00:00.000Z")
    const load = cachedPublicRead(
      async (slug: string) => ({ slug, updatedAt: now }),
      ["public", "example"],
      { tags: [PUBLIC_CACHE_TAGS.circuits, PUBLIC_CACHE_TAGS.races] }
    )

    const result = await load("monza")

    expect(unstableCacheMock).toHaveBeenCalledWith(
      expect.any(Function),
      ["public", "example"],
      {
        revalidate: 3600,
        tags: ["circuits", "races"]
      }
    )
    expect(result.slug).toBe("monza")
    expect(result.updatedAt).toBeInstanceOf(Date)
    expect(result.updatedAt.toISOString()).toBe(now.toISOString())
  })

  it("reads the database when a stored value fails the shape check", async () => {
    // The data cache answers with a value an older build stored under this key.
    unstableCacheMock.mockImplementation(() => async () => ({
      isSuccess: true,
      data: [{ id: "old" }]
    }))
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined)

    const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
      "./public-cache"
    )
    const loader = vi.fn(async (id: string) => [{ id }])
    const load = cachedPublicRead(loader, ["public", "shape"], {
      tags: [PUBLIC_CACHE_TAGS.races],
      validate: (value): value is { id: string }[] => Array.isArray(value)
    })

    await expect(load("fresh")).resolves.toEqual([{ id: "fresh" }])
    expect(loader).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })

  it("passes a stored value that fits the shape check through without a database read", async () => {
    unstableCacheMock.mockImplementation(() => async () => [{ id: "stored" }])

    const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
      "./public-cache"
    )
    const loader = vi.fn(async (id: string) => [{ id }])
    const load = cachedPublicRead(loader, ["public", "shape"], {
      tags: [PUBLIC_CACHE_TAGS.races],
      validate: (value): value is { id: string }[] => Array.isArray(value)
    })

    await expect(load("fresh")).resolves.toEqual([{ id: "stored" }])
    expect(loader).not.toHaveBeenCalled()
  })

  it("still throws when the database read behind a stale value fails", async () => {
    unstableCacheMock.mockImplementation(() => async () => ({ stale: true }))
    vi.spyOn(console, "warn").mockImplementation(() => undefined)

    const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
      "./public-cache"
    )
    const load = cachedPublicRead(
      async (): Promise<string[]> => {
        throw new Error("database down")
      },
      ["public", "shape"],
      {
        tags: [PUBLIC_CACHE_TAGS.races],
        validate: (value): value is string[] => Array.isArray(value)
      }
    )

    await expect(load()).rejects.toThrow("database down")
  })

  describe("connection pressure", () => {
    function passThroughCache() {
      unstableCacheMock.mockImplementation(
        (fn: (...args: unknown[]) => Promise<unknown>) =>
          (...args: unknown[]) =>
            fn(...args)
      )
    }

    it("shares one running read between concurrent requests for the same key and arguments", async () => {
      passThroughCache()
      const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
        "./public-cache"
      )
      let release: (rows: string[]) => void = () => undefined
      const loader = vi.fn(
        () => new Promise<string[]>(resolve => (release = resolve))
      )
      const load = cachedPublicRead(loader, ["public", "burst"], {
        tags: [PUBLIC_CACHE_TAGS.races]
      })

      const callers = Array.from({ length: 40 }, () => load())
      release(["monza"])
      const results = await Promise.all(callers)

      expect(loader).toHaveBeenCalledTimes(1)
      expect(results.every(rows => rows[0] === "monza")).toBe(true)
    })

    it("does not share reads that differ in their arguments", async () => {
      passThroughCache()
      const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
        "./public-cache"
      )
      const loader = vi.fn(async (id: string) => id)
      const load = cachedPublicRead(loader, ["public", "args"], {
        tags: [PUBLIC_CACHE_TAGS.races]
      })

      await expect(Promise.all([load("a"), load("b")])).resolves.toEqual([
        "a",
        "b"
      ])
      expect(loader).toHaveBeenCalledTimes(2)
    })

    it("keeps nothing after a read settles: a later request reads again", async () => {
      passThroughCache()
      const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
        "./public-cache"
      )
      const loader = vi.fn(async () => "rows")
      const load = cachedPublicRead(loader, ["public", "settled"], {
        tags: [PUBLIC_CACHE_TAGS.races]
      })

      await load()
      await load()

      expect(loader).toHaveBeenCalledTimes(2)
    })

    it("hands every waiter the failure of a shared read, and does not keep it", async () => {
      passThroughCache()
      const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
        "./public-cache"
      )
      const loader = vi
        .fn<() => Promise<string>>()
        .mockRejectedValueOnce(new Error('column "x" does not exist'))
        .mockResolvedValue("rows")
      const load = cachedPublicRead(loader, ["public", "failing"], {
        tags: [PUBLIC_CACHE_TAGS.races]
      })

      const settled = await Promise.allSettled([load(), load(), load()])

      expect(settled.map(result => result.status)).toEqual([
        "rejected",
        "rejected",
        "rejected"
      ])
      expect(loader).toHaveBeenCalledTimes(1)
      await expect(load()).resolves.toBe("rows")
    })

    it("retries a read once the pooler is out of connections and returns the answer", async () => {
      passThroughCache()
      vi.spyOn(console, "warn").mockImplementation(() => undefined)
      vi.useFakeTimers()
      try {
        const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
          "./public-cache"
        )
        const loader = vi
          .fn<() => Promise<string[]>>()
          .mockRejectedValueOnce(
            new Error("(EMAXCONN) max client connections reached, limit: 200")
          )
          .mockResolvedValue(["coverage"])
        const load = cachedPublicRead(loader, ["public", "emaxconn"], {
          tags: [PUBLIC_CACHE_TAGS.coverage]
        })

        const pending = load()
        await vi.advanceTimersByTimeAsync(1000)

        await expect(pending).resolves.toEqual(["coverage"])
        expect(loader).toHaveBeenCalledTimes(2)
      } finally {
        vi.useRealTimers()
      }
    })

    it("throws when the pooler stays out of connections: an outage is not an empty section", async () => {
      passThroughCache()
      vi.spyOn(console, "warn").mockImplementation(() => undefined)
      vi.useFakeTimers()
      try {
        const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
          "./public-cache"
        )
        const loader = vi.fn(async (): Promise<string[]> => {
          throw new Error(
            "(EMAXCONN) max client connections reached, limit: 200"
          )
        })
        const load = cachedPublicRead(loader, ["public", "outage"], {
          tags: [PUBLIC_CACHE_TAGS.coverage]
        })

        const pending = load()
        const assertion = expect(pending).rejects.toThrow(/EMAXCONN/)
        await vi.advanceTimersByTimeAsync(20000)

        await assertion
        // The first try plus every bounded retry.
        expect(loader).toHaveBeenCalledTimes(
          1 + TRANSIENT_RETRY_DELAYS_MS.length
        )
      } finally {
        vi.useRealTimers()
      }
    })

    it("does not retry a read during next build", async () => {
      passThroughCache()
      const previous = process.env.NEXT_PHASE
      process.env.NEXT_PHASE = "phase-production-build"
      try {
        const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
          "./public-cache"
        )
        const loader = vi.fn(async (): Promise<string[]> => {
          throw new Error(
            "(EMAXCONN) max client connections reached, limit: 200"
          )
        })
        const load = cachedPublicRead(loader, ["public", "build"], {
          tags: [PUBLIC_CACHE_TAGS.races]
        })

        await expect(load()).rejects.toThrow(/EMAXCONN/)
        expect(loader).toHaveBeenCalledTimes(1)
      } finally {
        if (previous === undefined) delete process.env.NEXT_PHASE
        else process.env.NEXT_PHASE = previous
      }
    })
  })

  it("falls back to direct execution when Next incrementalCache is missing", async () => {
    unstableCacheMock.mockImplementation(() => async () => {
      throw new Error("Invariant: incrementalCache missing in test")
    })

    const { cachedPublicRead, PUBLIC_CACHE_TAGS } = await import(
      "./public-cache"
    )
    const loader = vi.fn(async (id: string) => ({ id }))
    const load = cachedPublicRead(loader, ["public", "fallback"], {
      tags: [PUBLIC_CACHE_TAGS.races]
    })

    await expect(load("abc")).resolves.toEqual({ id: "abc" })
    expect(loader).toHaveBeenCalledWith("abc")
  })

  it("deduplicates tags and paths during revalidation and ignores missing static store", async () => {
    const {
      revalidateAllPublicCaches,
      revalidatePublicPaths,
      revalidatePublicTags,
      PUBLIC_CACHE_TAGS,
      ALL_PUBLIC_CACHE_TAGS,
      PUBLIC_REVALIDATE_PATHS
    } = await import("./public-cache")

    revalidatePublicTags(
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.sitemap
    )
    expect(revalidateTagMock).toHaveBeenCalledTimes(2)
    expect(revalidateTagMock).toHaveBeenCalledWith("races")
    expect(revalidateTagMock).toHaveBeenCalledWith("sitemap")

    revalidatePublicPaths("/sitemap.xml", "/sitemap.xml")
    expect(revalidatePathMock).toHaveBeenCalledTimes(1)
    expect(revalidatePathMock).toHaveBeenCalledWith("/sitemap.xml")

    revalidateTagMock.mockClear()
    revalidatePathMock.mockClear()
    revalidateAllPublicCaches()
    expect(revalidateTagMock).toHaveBeenCalledTimes(
      ALL_PUBLIC_CACHE_TAGS.length
    )
    expect(revalidatePathMock).toHaveBeenCalledTimes(
      PUBLIC_REVALIDATE_PATHS.length
    )

    revalidateTagMock.mockImplementationOnce(() => {
      throw new Error("Invariant: static generation store missing")
    })
    expect(() => revalidatePublicTags(PUBLIC_CACHE_TAGS.circuits)).not.toThrow()
  })

  it("keeps root layout free of request headers/auth and sitemap on hourly ISR", () => {
    const root = process.cwd()
    const layout = readFileSync(path.join(root, "app/layout.tsx"), "utf8")
    const sitemap = readFileSync(path.join(root, "app/sitemap.ts"), "utf8")
    const raceDetails = readFileSync(
      path.join(root, "components/races/RaceDetailsPage.tsx"),
      "utf8"
    )
    const guidePage = readFileSync(
      path.join(root, "app/(marketing)/guides/[slug]/page.tsx"),
      "utf8"
    )
    const guideSubpage = readFileSync(
      path.join(root, "app/(marketing)/guides/[slug]/[subpage]/page.tsx"),
      "utf8"
    )
    const circuitsPage = readFileSync(
      path.join(root, "app/circuits/page.tsx"),
      "utf8"
    )

    expect(layout).not.toMatch(/from\s+["']next\/headers["']/)
    expect(layout).not.toMatch(/getAuthedUserId|getProfileByUserId/)
    expect(sitemap).toContain("export const revalidate = 3600")
    expect(sitemap).not.toContain('export const dynamic = "force-dynamic"')
    expect(circuitsPage).toContain("export const revalidate = 3600")
    expect(circuitsPage).not.toContain("searchParams")
    expect(raceDetails).not.toContain("useSearchParams")
    expect(guidePage).not.toContain("dynamicParams = false")
    expect(guideSubpage).not.toContain("dynamicParams = false")
  })
})
