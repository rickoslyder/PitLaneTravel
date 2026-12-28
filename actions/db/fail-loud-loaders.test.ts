import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

/**
 * Server read loaders must fail loudly. A database error is thrown (naming
 * the loader), not returned as an empty value; a genuinely missing row and a
 * legitimately empty answer are still ordinary results; and a failure is never
 * kept by the data cache or the build-time sharing.
 */

const UUID = "550e8400-e29b-41d4-a716-446655440000"
const CI_DATABASE_URL = "postgresql://postgres@127.0.0.1:5432/pitlane_ci"
const BUILD = "phase-production-build"

class DatabaseDown extends Error {
  constructor() {
    super("connect ECONNREFUSED 127.0.0.1:5432")
  }
}

/** A database whose every query throws. */
function failingDb() {
  return new Proxy(
    {},
    {
      get: () => () => {
        throw new DatabaseDown()
      }
    }
  )
}

/** A chainable, awaitable query that resolves to `rows`. */
function query(rows: unknown[]): unknown {
  const q: unknown = new Proxy(function () {}, {
    get(_target, prop) {
      if (prop === "then") {
        return (
          resolve: (v: unknown) => unknown,
          reject: (e: unknown) => unknown
        ) => Promise.resolve(rows).then(resolve, reject)
      }
      return () => q
    },
    apply: () => q
  })
  return q
}

/** A database where every query answers `rows`. */
function dbReturning(rows: unknown[]) {
  return new Proxy({}, { get: () => () => query(rows) })
}

/** Stores resolved values by argument like the data cache; never a rejection. */
function fakeUnstableCache(fn: (...args: never[]) => Promise<unknown>) {
  const store = new Map<string, unknown>()
  return async (...args: never[]) => {
    const key = JSON.stringify(args)
    if (store.has(key)) return store.get(key)
    const value = await fn(...args)
    store.set(key, value)
    return value
  }
}

async function load<
  T = Record<string, (...args: unknown[]) => Promise<unknown>>
>(module: string, db: unknown, options: { cache?: boolean } = {}): Promise<T> {
  vi.resetModules()
  vi.doMock("@/db/db", () => ({ db }))
  vi.doMock("@/lib/auth", () => ({
    AuthError: class AuthError extends Error {},
    requireAdmin: vi.fn(),
    requireAuth: vi.fn(),
    assertOwnershipOrAdmin: vi.fn()
  }))
  vi.doMock("next/cache", () => ({
    unstable_cache:
      options.cache === false ? (fn: unknown) => fn : fakeUnstableCache,
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn()
  }))
  return (await import(module)) as T
}

type Call = (...args: unknown[]) => Promise<unknown>

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  vi.spyOn(console, "log").mockImplementation(() => undefined)
  vi.stubEnv("NEXT_PHASE", "phase-production-server")
  vi.stubEnv("CI", "")
  vi.stubEnv("VERCEL", "")
  vi.stubEnv("DATABASE_URL", "postgresql://postgres@db.internal:5432/app")
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

/** Loaders only server code calls: a database error is thrown at any time. */
const THROWING_LOADERS: Array<[string, string, unknown[]]> = [
  ["./circuit-locations-actions", "getCircuitLocationsAction", ["c1"]],
  ["./circuits-actions", "getHubCircuitsAction", []],
  ["./circuits-actions", "getCircuitWithDetailsAction", ["c1"]],
  ["./grandstands-actions", "getGrandstandsByCircuitAction", ["c1"]],
  ["./grandstands-actions", "getCircuitsWithGrandstandsAction", []],
  ["./race-history-actions", "getRaceHistoryAction", ["r1"]],
  ["./race-history-actions", "getRaceIdsWithHistoryAction", []],
  ["./races-actions", "getRaceByIdAction", [UUID]],
  ["./races-actions", "getRaceBySlugAction", ["monaco-2027"]],
  ["./races-actions", "getRacesAtCircuitAction", ["c1"]],
  ["./series-actions", "getSeriesBySlugAction", ["f1"]],
  ["./series-calendar-actions", "getSeriesCalendarAction", ["f1"]],
  ["./ticket-packages-actions", "getRacePackagesAction", ["r1"]],
  ["./public-coverage-actions", "getPublicCoverageSummariesAction", [[UUID]]]
]

/** Loaders a client component also calls, and renders its own error from. */
const ENVELOPE_LOADERS: Array<[string, string, unknown[]]> = [
  ["./races-actions", "getRacesAction", []],
  ["./circuits-actions", "getCircuitsAction", []],
  ["./circuits-actions", "getCircuitAction", ["c1"]],
  ["./tickets-actions", "getRaceTicketsAction", ["r1"]],
  ["./community-actions", "getReviewsAction", ["r1"]],
  ["./transport-info-actions", "getTransportInfoByCircuitAction", ["c1"]],
  ["./circuit-travel-actions", "getCircuitTravelAction", []],
  ["./series-actions", "getAllSeriesAction", []]
]

describe("a database error in a server-only read loader", () => {
  it.each(THROWING_LOADERS)(
    "%s %s throws an error that names the loader",
    async (module, name, args) => {
      const mod = await load(module, failingDb())

      const failure = await (mod[name] as Call)(...args).then(
        () => null,
        (error: unknown) => error as Error & { loader?: string }
      )

      expect(failure).toBeInstanceOf(Error)
      expect(failure?.name).toBe("DataLoaderError")
      expect(failure?.loader).toBeTruthy()
      expect(failure?.cause).toBeInstanceOf(DatabaseDown)
    }
  )

  it.each(THROWING_LOADERS)(
    "%s %s also throws during next build",
    async (module, name, args) => {
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, failingDb())

      await expect((mod[name] as Call)(...args)).rejects.toMatchObject({
        name: "DataLoaderError"
      })
    }
  )
})

describe("a database error in a read loader a client component also calls", () => {
  it.each(ENVELOPE_LOADERS)(
    "%s %s throws during next build",
    async (module, name, args) => {
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, failingDb())

      await expect((mod[name] as Call)(...args)).rejects.toMatchObject({
        name: "DataLoaderError",
        loader: name,
        cause: expect.any(DatabaseDown)
      })
    }
  )

  it.each(ENVELOPE_LOADERS)(
    "%s %s keeps its unsuccessful envelope at request time",
    async (module, name, args) => {
      const mod = await load(module, failingDb())

      const result = (await (mod[name] as Call)(...args)) as {
        isSuccess: boolean
      }
      expect(result.isSuccess).toBe(false)
    }
  )
})

describe("a legitimately empty answer is not a failure", () => {
  it.each([
    ["./circuit-locations-actions", "getCircuitLocationsAction", ["c1"]],
    ["./grandstands-actions", "getGrandstandsByCircuitAction", ["c1"]],
    ["./race-history-actions", "getRaceIdsWithHistoryAction", []],
    ["./races-actions", "getRacesAtCircuitAction", ["c1"]],
    ["./ticket-packages-actions", "getRacePackagesAction", ["r1"]],
    ["./tickets-actions", "getRaceTicketsAction", ["r1"]],
    ["./community-actions", "getReviewsAction", ["r1"]],
    ["./transport-info-actions", "getTransportInfoByCircuitAction", ["c1"]]
  ] as Array<[string, string, unknown[]]>)(
    "%s %s returns an empty list as a success",
    async (module, name, args) => {
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, dbReturning([]))

      await expect((mod[name] as Call)(...args)).resolves.toMatchObject({
        isSuccess: true,
        data: []
      })
    }
  )

  it("returns a series calendar with no races as a success", async () => {
    const mod = await load("./series-calendar-actions", dbReturning([]))

    await expect(
      (mod.getSeriesCalendarAction as Call)("f1")
    ).resolves.toMatchObject({ isSuccess: true, data: { races: [] } })
  })

  it("returns no coverage rows as summaries without evidence", async () => {
    const mod = await load("./public-coverage-actions", dbReturning([]))

    const result = (await (mod.getPublicCoverageSummariesAction as Call)([
      UUID
    ])) as { isSuccess: boolean }
    expect(result.isSuccess).toBe(true)
  })

  it("lets a race calendar filtered to one series be empty", async () => {
    vi.stubEnv("NEXT_PHASE", BUILD)
    const mod = await load("./races-actions", dbReturning([]))

    await expect(
      (mod.getRacesAction as Call)({ series: "wec" })
    ).resolves.toMatchObject({ isSuccess: true, data: [] })
    await expect(
      (mod.getRacesAction as Call)({ circuitId: "c-without-races" })
    ).rejects.toMatchObject({ name: "DataLoaderError" })
  })
})

describe("a record that is not there is not found, never a thrown failure", () => {
  it.each([
    ["./races-actions", "getRaceByIdAction", [UUID], "Race not found"],
    ["./races-actions", "getRaceBySlugAction", ["nope"], "Race not found"],
    ["./series-actions", "getSeriesBySlugAction", ["nope"], "Series not found"],
    [
      "./race-history-actions",
      "getRaceHistoryAction",
      ["r1"],
      "Race history not found"
    ],
    [
      "./circuits-actions",
      "getCircuitWithDetailsAction",
      ["c1"],
      "Circuit not found"
    ]
  ] as Array<[string, string, unknown[], string]>)(
    "%s %s reports a missing row as isSuccess false",
    async (module, name, args, message) => {
      const mod = await load(module, dbReturning([]))

      await expect((mod[name] as Call)(...args)).resolves.toEqual({
        isSuccess: false,
        message
      })
    }
  )

  it("does not turn the same read failing into a not-found result", async () => {
    const mod = await load("./races-actions", failingDb())

    await expect((mod.getRaceByIdAction as Call)(UUID)).rejects.toMatchObject({
      loader: "getRaceByIdAction"
    })
    await expect(
      (mod.getRaceBySlugAction as Call)("monaco-2027")
    ).rejects.toMatchObject({ loader: "getRaceBySlugAction" })
  })

  it("keeps a malformed race id as not found without touching the database", async () => {
    const mod = await load("./races-actions", failingDb())

    await expect(
      (mod.getRaceByIdAction as Call)("not-a-uuid")
    ).resolves.toEqual({
      isSuccess: false,
      message: "Invalid race id"
    })
  })
})

describe("lists that are never empty in production", () => {
  const ciEnv = () => {
    vi.stubEnv("CI", "true")
    vi.stubEnv("DATABASE_URL", CI_DATABASE_URL)
  }

  const emptyLists: Array<[string, string, unknown[]]> = [
    ["./circuits-actions", "getHubCircuitsAction", []],
    ["./circuits-actions", "getCircuitsAction", []],
    ["./races-actions", "getRacesAction", []],
    ["./races-actions", "getRacesAction", [{ excludeCancelled: true }]]
  ]

  it.each(emptyLists)(
    "%s %s succeeds with no rows on the unseeded CI database",
    async (module, name, args) => {
      ciEnv()
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, dbReturning([]))

      await expect((mod[name] as Call)(...args)).resolves.toMatchObject({
        isSuccess: true,
        data: []
      })
    }
  )

  it.each(emptyLists)(
    "%s %s fails the build on an empty read in production",
    async (module, name, args) => {
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, dbReturning([]))

      await expect((mod[name] as Call)(...args)).rejects.toMatchObject({
        name: "DataLoaderError",
        cause: expect.objectContaining({ name: "EmptyPublicReadError" })
      })
    }
  )

  it.each(emptyLists)(
    "%s %s fails the build on an empty read on Vercel, where CI is also set",
    async (module, name, args) => {
      ciEnv()
      vi.stubEnv("VERCEL", "1")
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, dbReturning([]))

      await expect((mod[name] as Call)(...args)).rejects.toMatchObject({
        name: "DataLoaderError",
        cause: expect.objectContaining({ name: "EmptyPublicReadError" })
      })
    }
  )

  it("does not relax a read that throws on the CI database", async () => {
    ciEnv()
    vi.stubEnv("NEXT_PHASE", BUILD)
    const mod = await load("./circuits-actions", failingDb())

    await expect((mod.getHubCircuitsAction as Call)()).rejects.toMatchObject({
      name: "DataLoaderError",
      cause: expect.any(DatabaseDown)
    })
    await expect((mod.getCircuitsAction as Call)()).rejects.toMatchObject({
      name: "DataLoaderError",
      cause: expect.any(DatabaseDown)
    })
  })

  it("serves empty reads on Vercel as unsuccessful, not as an empty list, at request time", async () => {
    ciEnv()
    vi.stubEnv("VERCEL", "1")
    const mod = await load("./races-actions", dbReturning([]))

    const result = (await (mod.getRacesAction as Call)()) as {
      isSuccess: boolean
    }
    expect(result.isSuccess).toBe(false)
  })
})

describe("race packages on the disposable CI database", () => {
  it("lists no packages there, because its migrations never create ticket_packages.valid_from", async () => {
    vi.stubEnv("CI", "true")
    vi.stubEnv("DATABASE_URL", CI_DATABASE_URL)
    const mod = await load("./ticket-packages-actions", failingDb())

    await expect(
      (mod.getRacePackagesAction as Call)("r1")
    ).resolves.toMatchObject({ isSuccess: true, data: [] })
  })

  it("still throws on Vercel, where CI is also set", async () => {
    vi.stubEnv("CI", "true")
    vi.stubEnv("VERCEL", "1")
    vi.stubEnv("DATABASE_URL", CI_DATABASE_URL)
    const mod = await load("./ticket-packages-actions", failingDb())

    await expect(
      (mod.getRacePackagesAction as Call)("r1")
    ).rejects.toMatchObject({ name: "DataLoaderError" })
  })
})

describe("deliberate request-time degradations", () => {
  const degraded: Array<[string, string, unknown[], unknown]> = [
    ["./ticket-listing-actions", "raceHasTicketListingsAction", ["r1"], true],
    [
      "./ticket-listing-actions",
      "listRaceIdsWithTicketListingsAction",
      [],
      null
    ],
    ["./ticket-listing-actions", "listTicketRowStatesByRaceAction", [], null],
    [
      "./series-calendar-actions",
      "listSeriesTicketedRaceIdsAction",
      [["r1"]],
      null
    ]
  ]

  it.each(degraded)(
    "%s %s keeps its documented fallback at request time",
    async (module, name, args, fallback) => {
      const mod = await load(module, failingDb())

      await expect((mod[name] as Call)(...args)).resolves.toBe(fallback)
    }
  )

  it.each(degraded)(
    "%s %s throws during next build",
    async (module, name, args) => {
      vi.stubEnv("NEXT_PHASE", BUILD)
      const mod = await load(module, failingDb())

      await expect((mod[name] as Call)(...args)).rejects.toMatchObject({
        name: "DataLoaderError",
        loader: name
      })
    }
  )

  it("answers a race with no ticket rows as false, not as a failure", async () => {
    vi.stubEnv("NEXT_PHASE", BUILD)
    const mod = await load("./ticket-listing-actions", dbReturning([]))

    await expect((mod.raceHasTicketListingsAction as Call)("r1")).resolves.toBe(
      false
    )
    await expect(
      (mod.listRaceIdsWithTicketListingsAction as Call)()
    ).resolves.toEqual([])
  })
})

describe("failures are never cached", () => {
  function switchingDb() {
    let failing = true
    let queries = 0
    const rows: unknown[] = [{ raceId: "r1", id: "h1" }]
    const db = new Proxy(
      {},
      {
        get: () => () => {
          queries++
          if (failing) throw new DatabaseDown()
          return query(rows)
        }
      }
    )
    return {
      db,
      recover: () => {
        failing = false
      },
      queries: () => queries
    }
  }

  it("retries a loader after a failure and then caches the success", async () => {
    const source = switchingDb()
    const mod = await load("./race-history-actions", source.db)
    const read = mod.getRaceIdsWithHistoryAction as Call

    await expect(read()).rejects.toMatchObject({ name: "DataLoaderError" })
    source.recover()
    await expect(read()).resolves.toMatchObject({
      isSuccess: true,
      data: ["r1"]
    })
    const afterSuccess = source.queries()
    await expect(read()).resolves.toMatchObject({ data: ["r1"] })
    expect(source.queries()).toBe(afterSuccess)
  })

  it("does not store a failed coverage read, even with the cache in front", async () => {
    const source = switchingDb()
    const mod = await load("./public-coverage-actions", source.db)
    const read = mod.getPublicCoverageSummariesAction as Call

    await expect(read([UUID])).rejects.toMatchObject({
      loader: "getPublicCoverageSummariesAction"
    })
    source.recover()
    const result = (await read([UUID])) as { isSuccess: boolean }
    expect(result.isSuccess).toBe(true)
  })

  it("does not share a failed read between build callers", async () => {
    vi.stubEnv("NEXT_PHASE", BUILD)
    const source = switchingDb()
    // No data cache: the shared build read is the only thing that could hold
    // on to the failure.
    const mod = await load("./races-actions", source.db, { cache: false })
    const read = mod.getRacesAction as Call

    await expect(read()).rejects.toMatchObject({ name: "DataLoaderError" })
    const failedQueries = source.queries()
    await expect(read()).rejects.toMatchObject({ name: "DataLoaderError" })
    // The second caller read again instead of being handed the first failure.
    expect(source.queries()).toBeGreaterThan(failedQueries)
  })

  it("does not keep an empty whole-calendar read in the build snapshot", async () => {
    vi.stubEnv("NEXT_PHASE", BUILD)
    const mod = await load("./races-actions", dbReturning([]), { cache: false })
    const read = mod.getRacesAction as Call

    // A circuit's races come from the same whole-calendar snapshot, so an
    // empty snapshot must fail them too instead of answering "no races".
    await expect(read()).rejects.toMatchObject({ name: "DataLoaderError" })
    await expect(read({ circuitId: "c1" })).rejects.toMatchObject({
      name: "DataLoaderError"
    })
  })
})
