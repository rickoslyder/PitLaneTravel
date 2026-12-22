import { describe, expect, it } from "vitest"
import { afterEach, vi } from "vitest"
import { buildHomeCircuits, getHomeCircuits } from "@/lib/home-circuits"

const now = new Date("2026-12-20T12:00:00Z")

describe("home circuits", () => {
  it("lists a circuit only when its guide route has a stored circuit", () => {
    expect(buildHomeCircuits([], now, [])).toEqual([])
    const entries = buildHomeCircuits([], now, [{ name: "Circuit de Monaco" }])
    expect(entries.map(entry => entry.slug)).toEqual(["circuit-de-monaco"])
  })

  it("falls back to dated facts when no race record is listed", () => {
    const [monaco] = buildHomeCircuits([], now, [{ name: "Circuit de Monaco" }])
    expect(monaco!.race).toBeNull()
    expect(monaco!.facts.map(fact => fact.label)).toEqual([
      "Next F1 race",
      "Tickets",
      "Nearest airport"
    ])
    expect(monaco!.facts[0]!.value).toBe(
      "June 6, 2027 (checked December 17, 2026)"
    )
    expect(monaco!.facts[2]!.value).toContain("19 miles (30 km)")
  })

  describe("getHomeCircuits", () => {
    const stored = [
      "Circuit de Monaco",
      "Silverstone Circuit",
      "Autodromo Nazionale Monza",
      "Some Other Circuit"
    ].map(name => ({ name }))

    afterEach(() => vi.restoreAllMocks())

    it("returns Monaco, Silverstone and Monza from the stored circuits", () => {
      const entries = getHomeCircuits([], now, {
        isSuccess: true,
        data: stored
      })
      expect(entries.map(entry => entry.slug)).toEqual([
        "circuit-de-monaco",
        "silverstone-circuit",
        "autodromo-nazionale-monza"
      ])
    })

    it("fails the page instead of dropping the section when the read failed", () => {
      expect(() => getHomeCircuits([], now, { isSuccess: false })).toThrow(
        /unavailable or empty/
      )
    })

    it("fails the page when the stored list is empty", () => {
      expect(() =>
        getHomeCircuits([], now, { isSuccess: true, data: [] })
      ).toThrow(/unavailable or empty/)
    })

    it("fails the page when no stored circuit matches any of them", () => {
      expect(() =>
        getHomeCircuits([], now, {
          isSuccess: true,
          data: [{ name: "Some Other Circuit" }]
        })
      ).toThrow(/matches a stored circuit/)
    })

    it("keeps the circuits that are stored and says which are missing", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const entries = getHomeCircuits([], now, {
        isSuccess: true,
        data: [{ name: "Circuit de Monaco" }]
      })
      expect(entries.map(entry => entry.slug)).toEqual(["circuit-de-monaco"])
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("silverstone-circuit")
      )
    })
  })
})
