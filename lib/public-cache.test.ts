import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"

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
