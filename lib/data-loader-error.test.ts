import { afterEach, describe, expect, it, vi } from "vitest"
import {
  DataLoaderError,
  loaderFailure,
  loaderFailureInBuild,
  requireLoaded
} from "@/lib/data-loader-error"

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("loaderFailure", () => {
  it("names the loader and keeps the database error as the cause", () => {
    const dbError = new Error("connect ECONNREFUSED 127.0.0.1:5432")
    const error = loaderFailure("getRacesAction", dbError)

    expect(error).toBeInstanceOf(DataLoaderError)
    expect(error.name).toBe("DataLoaderError")
    expect(error.loader).toBe("getRacesAction")
    expect(error.message).toBe("Data loader getRacesAction failed")
    expect(error.message).not.toContain("ECONNREFUSED")
    expect(error.cause).toBe(dbError)
  })

  it("keeps the first loader's name when an error is wrapped again", () => {
    const inner = loaderFailure("getCircuitLocationsAction", new Error("down"))
    expect(loaderFailure("getCircuitWithDetailsAction", inner)).toBe(inner)
  })
})

describe("loaderFailureInBuild", () => {
  it("throws a named error during next build", () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build")
    const dbError = new Error("down")

    expect(() =>
      loaderFailureInBuild("getRacesAction", dbError, "Failed to get races")
    ).toThrow(DataLoaderError)
    try {
      loaderFailureInBuild("getRacesAction", dbError, "Failed to get races")
    } catch (error) {
      expect((error as DataLoaderError).loader).toBe("getRacesAction")
      expect((error as DataLoaderError).cause).toBe(dbError)
    }
  })

  it("returns the envelope a client component renders at request time", () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-server")

    expect(
      loaderFailureInBuild(
        "getRacesAction",
        new Error("down"),
        "Failed to get races"
      )
    ).toEqual({ isSuccess: false, message: "Failed to get races" })
  })
})

describe("requireLoaded", () => {
  it("returns the data of a successful read, empty or not", () => {
    expect(
      requireLoaded("getRacesAction", {
        isSuccess: true,
        message: "ok",
        data: []
      })
    ).toEqual([])
    expect(
      requireLoaded("getRacesAction", {
        isSuccess: true,
        message: "ok",
        data: [1, 2]
      })
    ).toEqual([1, 2])
  })

  it("throws a named error for an unsuccessful read instead of returning an empty fallback", () => {
    let thrown: unknown
    try {
      requireLoaded("getRacesAction", {
        isSuccess: false,
        message: "Failed to get races"
      })
    } catch (error) {
      thrown = error
    }
    expect(thrown).toBeInstanceOf(DataLoaderError)
    expect((thrown as DataLoaderError).loader).toBe("getRacesAction")
  })
})
